"use client"

import { useCallback } from "react"
import { AdvancedMarker, Pin } from "@vis.gl/react-google-maps"
import type { MapBusiness } from "./types"

interface BusinessMapPinProps {
  business: MapBusiness
  isSelected?: boolean
  onClick?: (business: MapBusiness) => void
}

/**
 * A single map marker representing a business.
 *
 * Uses AdvancedMarker from the Google Maps library which supports
 * custom HTML content, accessibility, and collision management.
 *
 * Premium businesses get a gold pin; the selected pin is scaled up.
 */
export function BusinessMapPin({
  business,
  isSelected = false,
  onClick,
}: BusinessMapPinProps) {
  const lat = business.location?.latitude
  const lng = business.location?.longitude

  const handleClick = useCallback(() => {
    onClick?.(business)
  }, [business, onClick])

  // Skip businesses without coordinates
  if (lat == null || lng == null) return null

  return (
    <AdvancedMarker
      position={{ lat, lng }}
      title={business.name}
      onClick={handleClick}
      zIndex={isSelected ? 100 : business.isPremium ? 50 : 0}
    >
      <Pin
        background={
          isSelected
            ? "#2563eb"
            : business.isPremium
              ? "#eab308"
              : "#dc2626"
        }
        borderColor={
          isSelected
            ? "#1d4ed8"
            : business.isPremium
              ? "#ca8a04"
              : "#991b1b"
        }
        glyphColor="#ffffff"
        scale={isSelected ? 1.3 : 1}
      />
    </AdvancedMarker>
  )
}
