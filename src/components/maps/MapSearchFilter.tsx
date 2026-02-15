"use client"

import { useCallback, useState, useMemo } from "react"
import { MapView } from "./MapView"
import { BusinessCard } from "@/components/BusinessCard"
import { Button } from "@/components/ui/button"
import { Map, List, SlidersHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import type { MapBusiness, MapCenter } from "./types"
import { TRI_CITIES_CENTER } from "./types"

interface MapSearchFilterProps {
  businesses: MapBusiness[]
  center?: MapCenter
  className?: string
}

/**
 * Combined map + list view with area-based filtering.
 *
 * Shows a toggleable map/list view. When the map is visible, users can
 * pan and zoom to filter which businesses appear in the list below.
 * A "Search this area" button appears after panning to re-filter.
 */
export function MapSearchFilter({
  businesses,
  center = TRI_CITIES_CENTER,
  className,
}: MapSearchFilterProps) {
  const [viewMode, setViewMode] = useState<"map" | "list">("map")
  const [bounds, setBounds] = useState<{
    north: number
    south: number
    east: number
    west: number
  } | null>(null)
  const [filterByBounds, setFilterByBounds] = useState(false)
  const [hasPanned, setHasPanned] = useState(false)

  const handleBoundsChange = useCallback(
    (newBounds: { north: number; south: number; east: number; west: number }) => {
      setBounds(newBounds)
      if (filterByBounds) {
        // User already opted in, but panning again shows the button
        setHasPanned(true)
      } else {
        setHasPanned(true)
      }
    },
    [filterByBounds]
  )

  const handleSearchArea = useCallback(() => {
    setFilterByBounds(true)
    setHasPanned(false)
  }, [])

  // Filter businesses based on map bounds
  const filteredBusinesses = useMemo(() => {
    if (!filterByBounds || !bounds) return businesses

    return businesses.filter((b) => {
      const lat = b.location?.latitude
      const lng = b.location?.longitude
      if (lat == null || lng == null) return false
      return (
        lat >= bounds.south &&
        lat <= bounds.north &&
        lng >= bounds.west &&
        lng <= bounds.east
      )
    })
  }, [businesses, bounds, filterByBounds])

  // For the BusinessCard we need the full shape expected by that component
  const businessCards = filteredBusinesses as Array<
    MapBusiness & {
      featuredImage?: { url: string; alt?: string } | null
      description?: string | null
    }
  >

  return (
    <div className={cn("space-y-4", className)}>
      {/* View toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredBusinesses.length} business{filteredBusinesses.length !== 1 ? "es" : ""}
          {filterByBounds ? " in this area" : ""}
        </p>
        <div className="flex items-center gap-1 rounded-lg border p-1">
          <Button
            variant={viewMode === "map" ? "default" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2 text-xs"
            onClick={() => setViewMode("map")}
          >
            <Map className="size-3.5" />
            Map
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            className="h-7 gap-1.5 px-2 text-xs"
            onClick={() => setViewMode("list")}
          >
            <List className="size-3.5" />
            List
          </Button>
        </div>
      </div>

      {/* Map view */}
      {viewMode === "map" && (
        <div className="relative">
          <MapView
            businesses={businesses}
            center={center}
            height="450px"
            onBoundsChange={handleBoundsChange}
          />

          {/* "Search this area" button */}
          {hasPanned && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
              <Button
                size="sm"
                variant="default"
                className="gap-1.5 shadow-lg"
                onClick={handleSearchArea}
              >
                <SlidersHorizontal className="size-3.5" />
                Search this area
              </Button>
            </div>
          )}

          {filterByBounds && (
            <div className="mt-1 text-center">
              <button
                onClick={() => {
                  setFilterByBounds(false)
                  setHasPanned(false)
                }}
                className="text-xs text-muted-foreground hover:text-primary hover:underline"
              >
                Clear area filter
              </button>
            </div>
          )}
        </div>
      )}

      {/* Business list */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {businessCards.map((business) => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>

      {filteredBusinesses.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          <p>No businesses found in this area.</p>
          {filterByBounds && (
            <button
              onClick={() => {
                setFilterByBounds(false)
                setHasPanned(false)
              }}
              className="mt-2 text-sm text-primary hover:underline"
            >
              Show all businesses
            </button>
          )}
        </div>
      )}
    </div>
  )
}
