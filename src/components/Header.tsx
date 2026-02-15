"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, MapPin, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { SearchBar } from "@/components/SearchBar"

interface City {
  id: string
  name: string
  slug: string
}

interface HeaderProps {
  cities?: City[]
  className?: string
}

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

const defaultCities: City[] = [
  { id: "1", name: "Richland", slug: "richland" },
  { id: "2", name: "Kennewick", slug: "kennewick" },
  { id: "3", name: "Pasco", slug: "pasco" },
]

export function Header({ cities = defaultCities, className }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <MapPin className="size-6 text-primary" />
          <span className="hidden text-lg font-bold sm:inline">
            Tri-Cities Biz
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                pathname === link.href
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* City selector (desktop) */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
            onBlur={() => setTimeout(() => setCityDropdownOpen(false), 150)}
            className={cn(
              "flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium",
              "text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <MapPin className="size-3.5" />
            Cities
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform",
                cityDropdownOpen && "rotate-180"
              )}
            />
          </button>
          {cityDropdownOpen && (
            <div className="absolute left-0 top-full mt-1 w-40 rounded-md border bg-popover p-1 shadow-md">
              {cities.map((city) => (
                <Link
                  key={city.id}
                  href={`/${city.slug}`}
                  className="block rounded-sm px-3 py-2 text-sm hover:bg-accent"
                  onClick={() => setCityDropdownOpen(false)}
                >
                  {city.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Search (desktop) */}
        <div className="hidden flex-1 justify-end md:flex">
          <div className="w-full max-w-xs">
            <SearchBar placeholder="Search..." />
          </div>
        </div>

        {/* Mobile hamburger */}
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
          <span className="sr-only">Toggle menu</span>
        </Button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t md:hidden">
          <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6">
            {/* Mobile search */}
            <SearchBar placeholder="Search businesses..." />

            {/* Mobile nav links */}
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Mobile city links */}
            <div className="border-t pt-3">
              <p className="mb-2 px-3 text-xs font-medium uppercase text-muted-foreground">
                Cities
              </p>
              <div className="flex flex-col gap-1">
                {cities.map((city) => (
                  <Link
                    key={city.id}
                    href={`/${city.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                  >
                    {city.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
