"use client"

import { useCallback, useState, useMemo, useId } from "react"
import { Map, InfoWindow, useMap } from "@vis.gl/react-google-maps"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { BusinessMapPin } from "./BusinessMapPin"
import { BusinessInfoWindow } from "./BusinessInfoWindow"
import { GoogleMapsProvider } from "./GoogleMapsProvider"
import type { MapBusiness, MapCenter } from "./types"
import { TRI_CITIES_CENTER } from "./types"

interface MapViewProps {
  /** Array of businesses to display as pins */
  businesses: MapBusiness[]
  /** Map center. Defaults to Tri-Cities center. */
  center?: MapCenter
  /** Initial zoom level. Default 12. */
  zoom?: number
  /** Height of the map container. Default "400px". */
  height?: string
  /** Optional class for the outer wrapper */
  className?: string
  /** Called when the map viewport changes (for area filtering) */
  onBoundsChange?: (bounds: {
    north: number
    south: number
    east: number
    west: number
  }) => void
}

function MapViewInner({
  businesses,
  center = TRI_CITIES_CENTER,
  zoom = 12,
  height = "400px",
  className,
  onBoundsChange,
}: MapViewProps) {
  const [selectedBusiness, setSelectedBusiness] = useState<MapBusiness | null>(
    null
  )
  const mapId = useId()

  const handlePinClick = useCallback((business: MapBusiness) => {
    setSelectedBusiness(business)
  }, [])

  const handleInfoClose = useCallback(() => {
    setSelectedBusiness(null)
  }, [])

  const handleBoundsChanged = useCallback(() => {
    if (!onBoundsChange) return
    // The map ref will be used by consumers who need bounds filtering
    // We'll get the map instance via useMap in a child effect if needed
  }, [onBoundsChange])

  // Filter businesses that have valid coordinates
  const locatedBusinesses = useMemo(
    () =>
      businesses.filter(
        (b) => b.location?.latitude != null && b.location?.longitude != null
      ),
    [businesses]
  )

  return (
    <div className={cn("relative overflow-hidden rounded-lg border", className)} style={{ height }}>
      <Map
        defaultCenter={center}
        defaultZoom={zoom}
        mapId={mapId}
        gestureHandling="cooperative"
        disableDefaultUI={false}
        zoomControl
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl
        onBoundsChanged={handleBoundsChanged}
        style={{ width: "100%", height: "100%" }}
      >
        {locatedBusinesses.map((business) => (
          <BusinessMapPin
            key={business.id}
            business={business}
            isSelected={selectedBusiness?.id === business.id}
            onClick={handlePinClick}
          />
        ))}

        {selectedBusiness &&
          selectedBusiness.location?.latitude != null &&
          selectedBusiness.location?.longitude != null && (
            <InfoWindow
              position={{
                lat: selectedBusiness.location.latitude,
                lng: selectedBusiness.location.longitude,
              }}
              onCloseClick={handleInfoClose}
              pixelOffset={[0, -40]}
              headerDisabled
            >
              <BusinessInfoWindow
                business={selectedBusiness}
                onClose={handleInfoClose}
              />
            </InfoWindow>
          )}
      </Map>

      {/* Business count badge */}
      {locatedBusinesses.length > 0 && (
        <div className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow backdrop-blur-sm">
          {locatedBusinesses.length} business{locatedBusinesses.length !== 1 ? "es" : ""}
        </div>
      )}
    </div>
  )
}

/**
 * BoundsWatcher: a child component that uses the useMap hook to report
 * bounds changes back to the parent. This is separated because useMap
 * must be called inside the Map component tree.
 * @deprecated Not currently used, kept for future location-based search features
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function BoundsWatcher({
  onBoundsChange,
}: {
  onBoundsChange: (bounds: {
    north: number
    south: number
    east: number
    west: number
  }) => void
}) {
  const map = useMap()

  // Listen to idle event which fires when the map finishes panning/zooming
  if (map) {
    map.addListener("idle", () => {
      const bounds = map.getBounds()
      if (bounds) {
        const ne = bounds.getNorthEast()
        const sw = bounds.getSouthWest()
        onBoundsChange({
          north: ne.lat(),
          south: sw.lat(),
          east: ne.lng(),
          west: sw.lng(),
        })
      }
    })
  }

  return null
}

/**
 * Fallback UI when Google Maps API key is not configured.
 */
function MapPlaceholder({ height, className }: { height: string; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-lg border bg-muted",
        className
      )}
      style={{ height }}
    >
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <MapPin className="size-8" />
        <p className="text-sm">Map unavailable</p>
        <p className="text-xs">Configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable maps</p>
      </div>
    </div>
  )
}

/**
 * MapView: Displays an interactive Google Map with business location pins.
 *
 * Wraps itself in the GoogleMapsProvider, so it can be dropped into any
 * page without requiring the provider higher up the tree. If the API key
 * is missing, it renders a placeholder instead of crashing.
 *
 * Usage:
 *   <MapView businesses={businesses} center={{ lat: 46.21, lng: -119.14 }} />
 */
export function MapView(props: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return <MapPlaceholder height={props.height || "400px"} className={props.className} />
  }

  return (
    <GoogleMapsProvider>
      <MapViewInner {...props} />
    </GoogleMapsProvider>
  )
}
