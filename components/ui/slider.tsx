"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const Slider = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    value?: number[]
    onValueChange?: (value: number[]) => void
    max?: number
    min?: number
    step?: number
  }
>(({ className, value = [0], onValueChange, max = 100, min = 0, step = 1, ...props }, ref) => {
  const [isDragging, setIsDragging] = React.useState(false)

  const handlePointerDown = (e: React.PointerEvent) => {
    const rect = (e.target as HTMLElement).parentElement?.getBoundingClientRect()
    if (!rect) return
    const percent = (e.clientX - rect.left) / rect.width
    const newValue = min + percent * (max - min)
    const steppedValue = Math.round(newValue / step) * step
    onValueChange?.([steppedValue])
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return
    const rect = (e.target as HTMLElement).parentElement?.getBoundingClientRect()
    if (!rect) return
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const newValue = min + percent * (max - min)
    const steppedValue = Math.round(newValue / step) * step
    onValueChange?.([steppedValue])
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove as any)
      window.addEventListener('pointerup', handlePointerUp)
      return () => {
        window.removeEventListener('pointermove', handlePointerMove as any)
        window.removeEventListener('pointerup', handlePointerUp)
      }
    }
  }, [isDragging])

  const percentage = ((value[0] - min) / (max - min)) * 100

  return (
    <div
      ref={ref}
      className={cn("relative w-full h-1 bg-gray-600 rounded cursor-pointer", className)}
      onPointerDown={handlePointerDown}
      {...props}
    >
      <div
        className="absolute h-full bg-white rounded"
        style={{ width: `${percentage}%` }}
      />
      <div
        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border border-gray-300"
        style={{ left: `calc(${percentage}% - 6px)` }}
      />
    </div>
  )
})
Slider.displayName = "Slider"

export { Slider }
