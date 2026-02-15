"use client"

import { useId } from "react"
import { Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps"
import { MapPin, Navigation } from "lucide-react"
import { cn } from "@/lib/utils"
import { GoogleMapsProvider } from "./GoogleMapsProvider"

interface BusinessDetailMapProps {
  name: string
  latitude: number
  longitude: number
  address?: string
  /** Height of the map. Default "300px". */
  height?: string
  className?: string
}

function BusinessDetailMapInner({
  name,
  latitude,
  longitude,
  height = "300px",
  className,
}: BusinessDetailMapProps) {
  const mapId = useId()

  // Build a Google Maps directions URL
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`

  return (
    <div className={cn("space-y-2", className)}>
      <div
        className="relative overflow-hidden rounded-lg border"
        style={{ height }}
      >
        <Map
          defaultCenter={{ lat: latitude, lng: longitude }}
          defaultZoom={15}
          mapId={mapId}
          gestureHandling="cooperative"
          disableDefaultUI
          zoomControl
          streetViewControl={false}
          mapTypeControl={false}
          style={{ width: "100%", height: "100%" }}
        >
          <AdvancedMarker
            position={{ lat: latitude, lng: longitude }}
            title={name}
          >
            <Pin
              background="#dc2626"
              borderColor="#991b1b"
              glyphColor="#ffffff"
              scale={1.2}
            />
          </AdvancedMarker>
        </Map>
      </div>

      {/* Directions link below the map */}
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <Navigation className="size-3.5" />
        Get Directions
      </a>
    </div>
  )
}

/**
 * BusinessDetailMap: A focused map showing a single business location.
 * Intended for business detail pages.
 *
 * Includes a "Get Directions" link that opens Google Maps.
 * Gracefully degrades to a static placeholder when the API key is missing.
 *
 * Usage:
 *   <BusinessDetailMap
 *     name="Joe's Plumbing"
 *     latitude={46.2112}
 *     longitude={-119.1372}
 *     address="123 Main St, Kennewick, WA"
 *   />
 */
export function BusinessDetailMap(props: BusinessDetailMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return (
      <div className={cn("space-y-2", props.className)}>
        <div
          className="relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border bg-muted text-muted-foreground"
          style={{ height: props.height || "300px" }}
        >
          <MapPin className="size-8" />
          <p className="text-sm font-medium">{props.name}</p>
          {props.address && (
            <p className="text-xs">{props.address}</p>
          )}
        </div>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${props.latitude},${props.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Navigation className="size-3.5" />
          Get Directions
        </a>
      </div>
    )
  }

  return (
    <GoogleMapsProvider>
      <BusinessDetailMapInner {...props} />
    </GoogleMapsProvider>
  )
}
