'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { SearchParams, SearchResult, SuggestionResult } from '@/lib/search'

// ── Search Hook ────────────────────────────────

interface UseSearchOptions {
  /** Initial filters to apply */
  initialFilters?: Omit<SearchParams, 'q'>
  /** Debounce delay in ms (default: 300) */
  debounce?: number
}

interface UseSearchReturn {
  query: string
  setQuery: (q: string) => void
  filters: Omit<SearchParams, 'q'>
  setFilters: (filters: Omit<SearchParams, 'q'>) => void
  results: Record<string, unknown>[]
  total: number
  page: number
  hasMore: boolean
  isLoading: boolean
  error: string | null
  loadMore: () => void
}

export function useSearch(options: UseSearchOptions = {}): UseSearchReturn {
  const { initialFilters = {}, debounce = 300 } = options

  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Omit<SearchParams, 'q'>>(initialFilters)
  const [results, setResults] = useState<Record<string, unknown>[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [offset, setOffset] = useState(0)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchResults = useCallback(
    async (searchQuery: string, searchFilters: Omit<SearchParams, 'q'>, currentOffset: number, append: boolean) => {
      // Cancel any in-flight request
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()
        if (searchQuery) params.set('q', searchQuery)
        if (searchFilters.category) params.set('category', searchFilters.category)
        if (searchFilters.city) params.set('city', searchFilters.city)
        if (searchFilters.rating !== undefined) params.set('rating', String(searchFilters.rating))
        if (searchFilters.isPremium !== undefined) params.set('isPremium', String(searchFilters.isPremium))
        if (searchFilters.sort) params.set('sort', searchFilters.sort)
        params.set('limit', String(searchFilters.limit ?? 20))
        params.set('offset', String(currentOffset))

        const response = await fetch(`/api/search?${params.toString()}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Search request failed')
        }

        const data: SearchResult = await response.json()

        if (append) {
          setResults((prev) => [...prev, ...data.results])
        } else {
          setResults(data.results)
        }
        setTotal(data.total)
        setPage(data.page)
        setHasMore(data.hasMore)
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Search failed')
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  // Debounced search when query or filters change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    debounceRef.current = setTimeout(() => {
      setOffset(0)
      fetchResults(query, filters, 0, false)
    }, debounce)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, filters, debounce, fetchResults])

  // Load next page
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return
    const nextOffset = offset + (filters.limit ?? 20)
    setOffset(nextOffset)
    fetchResults(query, filters, nextOffset, true)
  }, [isLoading, hasMore, offset, filters, query, fetchResults])

  return {
    query,
    setQuery,
    filters,
    setFilters,
    results,
    total,
    page,
    hasMore,
    isLoading,
    error,
    loadMore,
  }
}

// ── Suggestions Hook ───────────────────────────

interface UseSuggestionsReturn {
  query: string
  setQuery: (q: string) => void
  suggestions: SuggestionResult[]
  isLoading: boolean
}

export function useSuggestions(debounce = 300): UseSuggestionsReturn {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<SuggestionResult[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query || query.length < 2) {
      setSuggestions([])
      return
    }

    debounceRef.current = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setIsLoading(true)
      try {
        const response = await fetch(
          `/api/search/suggest?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        )
        if (!response.ok) throw new Error('Suggestions failed')
        const data = await response.json()
        setSuggestions(data.suggestions)
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return
        setSuggestions([])
      } finally {
        setIsLoading(false)
      }
    }, debounce)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, debounce])

  return { query, setQuery, suggestions, isLoading }
}
