import { useEffect, useRef } from 'react'
import { SVG } from '@svgdotjs/svg.js'

interface OGAnimatedCheckmarkProps {
  size?: number
  color?: string
  checkColor?: string
  duration?: number
}

const OGSuccessSVG = ({
  size = 24,
  color = '#4CAF50', // Green background
  checkColor = 'white', // Red checkmark as requested
  duration = 600
}: OGAnimatedCheckmarkProps) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Initialize SVG with viewBox for automatic scaling
    const draw = SVG()
      .addTo(containerRef.current)
      .size(size, size)
      .viewbox(0, 0, 100, 100)

    // 1. Circle setup
    // Diameter 96 + 4px stroke (2px outside) = 100px total size
    const circle = draw.circle(96)
      .center(50, 50)
      .fill('none')
      .stroke({ width: 4, color: color })
    
    const circumference = Math.PI * 96
    circle.stroke({ dasharray: String(circumference), dashoffset: circumference })

    // 2. Checkmark path setup
    // Coordinates in 100x100 box
    const p1 = { x: 28, y: 52 }
    const p2 = { x: 43, y: 68 }
    const p3 = { x: 72, y: 35 }
    
    const pathString = `M${p1.x} ${p1.y} L${p2.x} ${p2.y} L${p3.x} ${p3.y}`

    const checkmark = draw.path(pathString)
      .fill('none')
      .stroke({ 
        color: checkColor, 
        width: 8, 
        linecap: 'round', 
        linejoin: 'round' 
      })

    // 3. Animation Sequence
    const length = checkmark.length()
    
    // Set initial state for checkmark: hidden
    checkmark.stroke({ dasharray: String(length), dashoffset: length })
    
    // Step 1: Draw circle border
    circle.animate(duration, 0, 'now')
      .stroke({ dashoffset: 0 })
      .after(() => {
        // Step 2: Fill circle
        circle.animate(duration / 2)
          .fill(color)
          .after(() => {
             // Step 3: Draw checkmark
             checkmark.animate(duration).stroke({ dashoffset: 0 })
          })
      })

    // Cleanup
    return () => {
      draw.remove()
    }
  }, [size, color, checkColor, duration])

  return <div ref={containerRef} style={{ width: size, height: size, flexShrink:0 }} />
}

export default OGSuccessSVG
