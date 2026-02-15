"use client"

import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface SEOScoreBadgeProps {
  score: number
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  className?: string
}

function getScoreColor(score: number) {
  if (score < 40) return { bg: "text-red-500", track: "stroke-red-200", ring: "stroke-red-500" }
  if (score < 70) return { bg: "text-yellow-500", track: "stroke-yellow-200", ring: "stroke-yellow-500" }
  return { bg: "text-green-500", track: "stroke-green-200", ring: "stroke-green-500" }
}

function getScoreLabel(score: number) {
  if (score < 40) return "Poor"
  if (score < 70) return "Needs Work"
  return "Good"
}

const sizeMap = {
  sm: { container: "size-10", text: "text-[10px]", strokeWidth: 3, radius: 16 },
  md: { container: "size-14", text: "text-xs", strokeWidth: 3.5, radius: 23 },
  lg: { container: "size-20", text: "text-sm", strokeWidth: 4, radius: 34 },
}

export function SEOScoreBadge({
  score,
  size = "md",
  showLabel = false,
  className,
}: SEOScoreBadgeProps) {
  const colors = getScoreColor(score)
  const label = getScoreLabel(score)
  const config = sizeMap[size]
  const circumference = 2 * Math.PI * config.radius
  const offset = circumference - (score / 100) * circumference

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              "inline-flex flex-col items-center gap-1",
              className
            )}
          >
            <div className={cn("relative", config.container)}>
              <svg className="size-full -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={config.radius}
                  fill="none"
                  className={colors.track}
                  strokeWidth={config.strokeWidth}
                />
                <circle
                  cx="40"
                  cy="40"
                  r={config.radius}
                  fill="none"
                  className={cn(colors.ring, "transition-all duration-500")}
                  strokeWidth={config.strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <span
                className={cn(
                  "absolute inset-0 flex items-center justify-center font-semibold",
                  config.text,
                  colors.bg
                )}
              >
                {score}
              </span>
            </div>
            {showLabel && (
              <span className={cn("text-xs font-medium", colors.bg)}>
                {label}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>SEO Score: {score}/100 - {label}</p>
          <p className="text-muted-foreground mt-1">
            {score < 70
              ? "This listing needs optimization to rank better in search."
              : "This listing is well-optimized for search engines."}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
