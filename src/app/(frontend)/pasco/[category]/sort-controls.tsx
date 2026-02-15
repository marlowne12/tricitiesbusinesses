'use client'

import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function SortControls() {
  const [sortBy, setSortBy] = useState('relevance')

  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium">Sort by:</label>
      <Select value={sortBy} onValueChange={setSortBy}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="relevance">Relevance & Rating</SelectItem>
          <SelectItem value="rating">Highest Rated</SelectItem>
          <SelectItem value="reviews">Most Reviews</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
