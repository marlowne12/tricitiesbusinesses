import Link from "next/link"
import { cn } from "@/lib/utils"
import { SearchBar } from "@/components/SearchBar"
import { Badge } from "@/components/ui/badge"

interface QuickLink {
  label: string
  href: string
}

interface HeroBannerProps {
  title?: string
  subtitle?: string
  quickLinks?: QuickLink[]
  className?: string
}

const defaultQuickLinks: QuickLink[] = [
  { label: "Plumbing", href: "/search?category=plumbing" },
  { label: "Electrical", href: "/search?category=electrical" },
  { label: "Auto Repair", href: "/search?category=auto-repair" },
  { label: "Dental", href: "/search?category=dental" },
  { label: "Real Estate", href: "/search?category=real-estate" },
]

export function HeroBanner({
  title = "Find Local Businesses in the Tri-Cities",
  subtitle = "Discover trusted businesses in Richland, Kennewick, and Pasco, Washington.",
  quickLinks = defaultQuickLinks,
  className,
}: HeroBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10",
        "py-16 sm:py-24 lg:py-32",
        className
      )}
    >
      {/* Decorative background elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 size-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 size-96 rounded-full bg-primary/3 blur-3xl" />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {subtitle}
        </p>

        {/* Search bar */}
        <div className="mx-auto mt-8 max-w-xl">
          <SearchBar
            size="lg"
            placeholder="Search for businesses, services, or categories..."
          />
        </div>

        {/* Quick category links */}
        {quickLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm text-muted-foreground">Popular:</span>
            {quickLinks.map((link) => (
              <Badge key={link.href} variant="secondary" asChild>
                <Link href={link.href}>{link.label}</Link>
              </Badge>
            ))}
          </div>
        )}

        {/* CTA messaging */}
        <p className="mt-8 text-sm text-muted-foreground">
          Are you a business owner?{" "}
          <Link
            href="/claim"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Claim your free listing
          </Link>{" "}
          and reach more customers today.
        </p>
      </div>
    </section>
  )
}
