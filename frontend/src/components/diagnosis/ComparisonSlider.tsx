import React, { useState, useRef } from 'react'

interface ComparisonSliderProps {
  beforeImage: string
  afterImage: string
  beforeLabel?: string
  afterLabel?: string
}

export default function ComparisonSlider({
  beforeImage,
  afterImage,
  beforeLabel = "Before (Damaged)",
  afterLabel = "After (Repaired)"
}: Readonly<ComparisonSliderProps>) {
  const [sliderPosition, setSliderPosition] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    let position = (x / rect.width) * 100
    if (position < 0) position = 0
    if (position > 100) position = 100
    setSliderPosition(position)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (e.buttons === 1) { // Left click held down
      handleMove(e.clientX)
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX)
    }
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video rounded-3xl overflow-hidden select-none border border-border cursor-ew-resize"
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      {/* After (Repaired) - Base layer */}
      <img 
        src={afterImage} 
        alt="After repair" 
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      <span className="absolute right-4 bottom-4 bg-black/60 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
        {afterLabel}
      </span>

      {/* Before (Damaged) - Clipped top layer */}
      <div 
        className="absolute inset-0 w-full h-full object-cover overflow-hidden"
        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
      >
        <img 
          src={beforeImage} 
          alt="Before repair" 
          className="absolute inset-0 w-full h-full object-cover"
          style={{ width: containerRef.current?.getBoundingClientRect().width }}
          draggable={false}
        />
        <span className="absolute left-4 bottom-4 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
          {beforeLabel}
        </span>
      </div>

      {/* Slider Handle Line */}
      <div 
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Slider Handle Bubble */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white text-gray-900 rounded-full border-2 border-primary shadow-xl flex items-center justify-center font-bold text-xs select-none">
          ↔
        </div>
      </div>
    </div>
  )
}
