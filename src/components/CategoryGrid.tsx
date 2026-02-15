import Link from "next/link"
import { cn } from "@/lib/utils"
import * as LucideIcons from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface Category {
  id: string
  name: string
  slug: string
  icon?: string | null
  description?: string | null
}

interface CategoryGridProps {
  categories: Category[]
  className?: string
}

/**
 * Resolves a lucide icon name string (e.g. "wrench") to the actual component.
 * Falls back to a generic grid icon if not found.
 */
function getIconComponent(iconName?: string | null): LucideIcon {
  if (!iconName) return LucideIcons.LayoutGrid

  // Convert kebab-case or snake_case to PascalCase for the lucide export
  const pascalName = iconName
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

  const Icon = (LucideIcons as Record<string, unknown>)[pascalName] as
    | LucideIcon
    | undefined

  return Icon ?? LucideIcons.LayoutGrid
}

export function CategoryGrid({ categories, className }: CategoryGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {categories.map((category) => {
        const Icon = getIconComponent(category.icon)
        return (
          <Link
            key={category.id}
            href={`/search?category=${category.slug}`}
            className={cn(
              "group flex flex-col items-center gap-3 rounded-xl border bg-card p-6",
              "text-card-foreground shadow-sm transition-all duration-200",
              "hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          >
            <div
              className={cn(
                "flex size-12 items-center justify-center rounded-lg bg-primary/10",
                "transition-colors duration-200 group-hover:bg-primary/20"
              )}
            >
              <Icon className="size-6 text-primary" />
            </div>
            <span className="text-sm font-medium text-center line-clamp-2">
              {category.name}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
