'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  SlidersHorizontal,
  X,
  Loader2,
  SearchX,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SearchBar } from '@/components/SearchBar'
import { BusinessCard } from '@/components/BusinessCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

// ── Types ──────────────────────────────────────

interface FilterOption {
  id: string
  name: string
  slug: string
}

interface SearchPageClientProps {
  categories: FilterOption[]
  cities: FilterOption[]
}

interface BusinessResult {
  id: string
  name: string
  slug: string
  description?: string | null
  category: { name: string; slug: string } | string
  city: { name: string; slug: string } | string
  gbp?: {
    googleRating?: number | null
    googleReviewCount?: number | null
    googlePhotos?: Array<{ url: string; attribution?: string | null }> | null
  } | null
  featuredImage?: { url: string; alt?: string } | null
  seoScore?: number | null
  isPremium?: boolean | null
}

interface SearchResponse {
  results: BusinessResult[]
  total: number
  page: number
  hasMore: boolean
}

const ITEMS_PER_PAGE = 20

const sortOptions = [
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name (A-Z)' },
]

const ratingOptions = [
  { value: '', label: 'Any Rating' },
  { value: '4', label: '4+ Stars' },
  { value: '3', label: '3+ Stars' },
  { value: '2', label: '2+ Stars' },
]

// ── Component ───────────────────────────────────

export function SearchPageClient({
  categories,
  cities,
}: SearchPageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Parse URL params
  const initialQuery = searchParams.get('q') ?? ''
  const initialCategory = searchParams.get('category') ?? ''
  const initialCity = searchParams.get('city') ?? ''
  const initialSort = searchParams.get('sort') ?? 'rating'
  const initialRating = searchParams.get('rating') ?? ''
  const initialPremium = searchParams.get('isPremium') ?? ''
  const initialPage = parseInt(searchParams.get('page') ?? '1', 10)

  // State
  const [results, setResults] = useState<BusinessResult[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(initialPage)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Filter state
  const [query, setQuery] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategory)
  const [city, setCity] = useState(initialCity)
  const [sort, setSort] = useState(initialSort)
  const [rating, setRating] = useState(initialRating)
  const [isPremium, setIsPremium] = useState(initialPremium)

  // Active filters count
  const activeFilterCount = [category, city, rating, isPremium].filter(Boolean).length

  // Build URL params and push
  const updateURL = useCallback(
    (overrides: Record<string, string> = {}) => {
      const params = new URLSearchParams()
      const values = {
        q: query,
        category,
        city,
        sort,
        rating,
        isPremium,
        page: '1',
        ...overrides,
      }
      Object.entries(values).forEach(([key, val]) => {
        if (val && val !== '' && !(key === 'sort' && val === 'rating') && !(key === 'page' && val === '1')) {
          params.set(key, val)
        }
      })
      router.push(`/search?${params.toString()}`, { scroll: false })
    },
    [query, category, city, sort, rating, isPremium, router],
  )

  // Fetch results from API
  const fetchResults = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (query) params.set('q', query)
      if (category) params.set('category', category)
      if (city) params.set('city', city)
      if (sort) params.set('sort', sort)
      if (rating) params.set('rating', rating)
      if (isPremium) params.set('isPremium', isPremium)
      params.set('limit', String(ITEMS_PER_PAGE))
      params.set('offset', String((page - 1) * ITEMS_PER_PAGE))

      const response = await fetch(`/api/search?${params.toString()}`)
      if (!response.ok) throw new Error('Search failed')

      const data: SearchResponse = await response.json()
      setResults(data.results)
      setTotal(data.total)
      setHasMore(data.hasMore)
    } catch {
      setError('Failed to load search results. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [query, category, city, sort, rating, isPremium, page])

  // Fetch on mount and when filters/page change
  useEffect(() => {
    fetchResults()
  }, [fetchResults])

  // Sync URL params back to state when browser navigates
  useEffect(() => {
    setQuery(searchParams.get('q') ?? '')
    setCategory(searchParams.get('category') ?? '')
    setCity(searchParams.get('city') ?? '')
    setSort(searchParams.get('sort') ?? 'rating')
    setRating(searchParams.get('rating') ?? '')
    setIsPremium(searchParams.get('isPremium') ?? '')
    setPage(parseInt(searchParams.get('page') ?? '1', 10))
  }, [searchParams])

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE)

  const handleSearch = useCallback(
    (q: string) => {
      setQuery(q)
      setPage(1)
      updateURL({ q, page: '1' })
    },
    [updateURL],
  )

  const handleFilterChange = useCallback(
    (key: string, value: string) => {
      setPage(1)
      const setter = {
        category: setCategory,
        city: setCity,
        sort: setSort,
        rating: setRating,
        isPremium: setIsPremium,
      }[key]
      setter?.(value)
      updateURL({ [key]: value, page: '1' })
    },
    [updateURL],
  )

  const clearFilters = useCallback(() => {
    setCategory('')
    setCity('')
    setRating('')
    setIsPremium('')
    setSort('rating')
    setPage(1)
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    router.push(`/search?${params.toString()}`, { scroll: false })
  }, [query, router])

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPage(newPage)
      updateURL({ page: String(newPage) })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [updateURL],
  )

  // Active filter badges
  const activeFilters = useMemo(() => {
    const filters: Array<{ key: string; label: string; value: string }> = []
    if (category) {
      const cat = categories.find((c) => c.slug === category)
      filters.push({ key: 'category', label: cat?.name ?? category, value: category })
    }
    if (city) {
      const c = cities.find((ci) => ci.slug === city)
      filters.push({ key: 'city', label: c?.name ?? city, value: city })
    }
    if (rating) {
      filters.push({ key: 'rating', label: `${rating}+ Stars`, value: rating })
    }
    if (isPremium === 'true') {
      filters.push({ key: 'isPremium', label: 'Premium Only', value: 'true' })
    }
    return filters
  }, [category, city, rating, isPremium, categories, cities])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="mb-4 text-3xl font-bold tracking-tight">
          Search Businesses
        </h1>
        <SearchBar
          size="lg"
          defaultValue={query}
          navigateOnSubmit={false}
          onSearch={handleSearch}
          placeholder="Search businesses, categories, services..."
        />
      </div>

      {/* Filter/Sort Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="gap-2"
          >
            <SlidersHorizontal className="size-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1 size-5 rounded-full p-0 text-xs">
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="size-4 text-muted-foreground" />
            <Select value={sort} onValueChange={(v) => handleFilterChange('sort', v)}>
              <SelectTrigger className="h-8 w-[140px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          {isLoading ? (
            'Searching...'
          ) : (
            <>
              {total} result{total !== 1 ? 's' : ''} found
              {query && (
                <span>
                  {' '}for &ldquo;{query}&rdquo;
                </span>
              )}
            </>
          )}
        </p>
      </div>

      {/* Active Filter Badges */}
      {activeFilters.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {activeFilters.map((f) => (
            <Badge
              key={f.key}
              variant="secondary"
              className="gap-1 pr-1"
            >
              {f.label}
              <button
                onClick={() => handleFilterChange(f.key, '')}
                className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-xs text-muted-foreground"
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="relative flex gap-8">
        {/* Mobile filter overlay backdrop */}
        {filtersOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setFiltersOpen(false)}
          />
        )}

        {/* Filter Sidebar */}
        <aside
          className={cn(
            'shrink-0 transition-all duration-200',
            filtersOpen
              ? 'fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r bg-background p-6 lg:static lg:z-auto lg:w-56 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0'
              : 'hidden lg:block lg:w-56',
          )}
        >
          <div className="sticky top-20 space-y-6">
            {/* Category Filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Category</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handleFilterChange('category', '')}
                  className={cn(
                    'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                    !category
                      ? 'bg-accent font-medium'
                      : 'hover:bg-accent/50 text-muted-foreground',
                  )}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleFilterChange('category', cat.slug)}
                    className={cn(
                      'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                      category === cat.slug
                        ? 'bg-accent font-medium'
                        : 'hover:bg-accent/50 text-muted-foreground',
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* City Filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold">City</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handleFilterChange('city', '')}
                  className={cn(
                    'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                    !city
                      ? 'bg-accent font-medium'
                      : 'hover:bg-accent/50 text-muted-foreground',
                  )}
                >
                  All Cities
                </button>
                {cities.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleFilterChange('city', c.slug)}
                    className={cn(
                      'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                      city === c.slug
                        ? 'bg-accent font-medium'
                        : 'hover:bg-accent/50 text-muted-foreground',
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Rating Filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Minimum Rating</h3>
              <div className="space-y-1">
                {ratingOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleFilterChange('rating', opt.value)}
                    className={cn(
                      'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                      rating === opt.value
                        ? 'bg-accent font-medium'
                        : 'hover:bg-accent/50 text-muted-foreground',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Premium Filter */}
            <div>
              <h3 className="mb-3 text-sm font-semibold">Listing Type</h3>
              <div className="space-y-1">
                <button
                  onClick={() => handleFilterChange('isPremium', '')}
                  className={cn(
                    'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                    !isPremium
                      ? 'bg-accent font-medium'
                      : 'hover:bg-accent/50 text-muted-foreground',
                  )}
                >
                  All Listings
                </button>
                <button
                  onClick={() => handleFilterChange('isPremium', 'true')}
                  className={cn(
                    'block w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors',
                    isPremium === 'true'
                      ? 'bg-accent font-medium'
                      : 'hover:bg-accent/50 text-muted-foreground',
                  )}
                >
                  Premium Only
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="py-20 text-center">
              <p className="text-destructive">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={fetchResults}
              >
                Try Again
              </Button>
            </div>
          ) : results.length === 0 ? (
            <div className="py-20 text-center">
              <SearchX className="mx-auto size-12 text-muted-foreground" />
              <h2 className="mt-4 text-lg font-semibold">No results found</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {query
                  ? `We couldn't find any businesses matching "${query}".`
                  : 'No businesses match your current filters.'}
              </p>
              <div className="mt-6 space-y-2">
                <p className="text-sm text-muted-foreground">Suggestions:</p>
                <ul className="text-sm text-muted-foreground">
                  <li>Check your spelling or try different keywords</li>
                  <li>Try broader search terms</li>
                  <li>Remove some filters</li>
                </ul>
              </div>
              {activeFilterCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={clearFilters}
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((biz) => (
                  <BusinessCard
                    key={biz.id}
                    business={{
                      id: String(biz.id),
                      name: biz.name,
                      slug: biz.slug,
                      category:
                        typeof biz.category === 'object' && biz.category
                          ? { name: biz.category.name, slug: biz.category.slug }
                          : String(biz.category),
                      city:
                        typeof biz.city === 'object' && biz.city
                          ? { name: biz.city.name, slug: biz.city.slug }
                          : String(biz.city),
                      gbp: biz.gbp ?? null,
                      featuredImage: biz.featuredImage ?? null,
                      seoScore: biz.seoScore ?? null,
                      isPremium: biz.isPremium ?? false,
                      description: biz.description ?? null,
                    }}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
                      let pageNum: number
                      if (totalPages <= 7) {
                        pageNum = i + 1
                      } else if (page <= 4) {
                        pageNum = i + 1
                      } else if (page >= totalPages - 3) {
                        pageNum = totalPages - 6 + i
                      } else {
                        pageNum = page - 3 + i
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={pageNum === page ? 'default' : 'outline'}
                          size="sm"
                          className="size-8 p-0"
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!hasMore}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
