"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface SearchBarProps {
  placeholder?: string
  defaultValue?: string
  /** Debounce delay in ms */
  debounceMs?: number
  /** If true, navigates to /search?q= on submit */
  navigateOnSubmit?: boolean
  /** Callback for live search value changes (debounced) */
  onSearch?: (query: string) => void
  /** External loading state */
  isLoading?: boolean
  size?: "default" | "lg"
  className?: string
}

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debouncedValue
}

export function SearchBar({
  placeholder = "Search businesses...",
  defaultValue = "",
  debounceMs = 300,
  navigateOnSubmit = true,
  onSearch,
  isLoading = false,
  size = "default",
  className,
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const debouncedQuery = useDebounce(query, debounceMs)

  useEffect(() => {
    if (debouncedQuery && onSearch) {
      onSearch(debouncedQuery)
    }
  }, [debouncedQuery, onSearch])

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (!query.trim()) return
      if (navigateOnSubmit) {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      }
      onSearch?.(query.trim())
    },
    [query, navigateOnSubmit, router, onSearch]
  )

  const handleClear = useCallback(() => {
    setQuery("")
    inputRef.current?.focus()
    onSearch?.("")
  }, [onSearch])

  const isLarge = size === "lg"

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("relative flex w-full items-center", className)}
    >
      <div className="relative w-full">
        <Search
          className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground",
            isLarge ? "size-5" : "size-4"
          )}
        />
        <Input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "pl-10 pr-20",
            isLarge && "h-12 text-base rounded-lg"
          )}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {isLoading && (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          )}
          {query && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={handleClear}
              className="text-muted-foreground"
            >
              <X className="size-3.5" />
              <span className="sr-only">Clear search</span>
            </Button>
          )}
          <Button
            type="submit"
            size={isLarge ? "default" : "sm"}
            disabled={!query.trim()}
          >
            Search
          </Button>
        </div>
      </div>
    </form>
  )
}
