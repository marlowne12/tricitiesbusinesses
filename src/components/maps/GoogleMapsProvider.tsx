"use client"

import { APIProvider } from "@vis.gl/react-google-maps"

interface GoogleMapsProviderProps {
  children: React.ReactNode
}

/**
 * Wraps children with the Google Maps JavaScript API loader.
 *
 * Reads the API key from NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.
 * If the key is missing, renders children without the map API
 * (map components will show a placeholder instead of crashing).
 */
export function GoogleMapsProvider({ children }: GoogleMapsProviderProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return <>{children}</>
  }

  return (
    <APIProvider apiKey={apiKey}>
      {children}
    </APIProvider>
  )
}
