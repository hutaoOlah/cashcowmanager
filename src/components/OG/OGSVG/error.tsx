import { useEffect, useRef } from 'react'
import { SVG } from '@svgdotjs/svg.js'

interface OGErrorSVGProps {
  size?: number
  color?: string
  iconColor?: string
  duration?: number
}

const OGErrorSVG = ({
  size = 24,
  color = '#E94A40', // Red background
  iconColor = 'white', // White X icon
  duration = 600
}: OGErrorSVGProps) => {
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

    // 2. X mark path setup
    // Coordinates in 100x100 box
    // Center is 50,50
    // We want an X roughly centered. 
    // Top-left to Bottom-right: 32,32 to 68,68
    // Top-right to Bottom-left: 68,32 to 32,68
    const line1String = "M32 32 L68 68"
    const line2String = "M68 32 L32 68"

    const line1 = draw.path(line1String)
      .fill('none')
      .stroke({ 
        color: iconColor, 
        width: 8, 
        linecap: 'round', 
        linejoin: 'round' 
      })

    const line2 = draw.path(line2String)
      .fill('none')
      .stroke({ 
        color: iconColor, 
        width: 8, 
        linecap: 'round', 
        linejoin: 'round' 
      })

    // 3. Animation Sequence
    const len1 = line1.length()
    const len2 = line2.length()
    
    // Set initial state: hidden
    line1.stroke({ dasharray: String(len1), dashoffset: len1 })
    line2.stroke({ dasharray: String(len2), dashoffset: len2 })
    
    // Step 1: Draw circle border
    circle.animate(duration, 0, 'now')
      .stroke({ dashoffset: 0 })
      .after(() => {
        // Step 2: Fill circle
        circle.animate(duration / 2)
          .fill(color)
          .after(() => {
             // Step 3: Draw X - first line then second line
             line1.animate(duration * 0.5).stroke({ dashoffset: 0 })
             .after(() => {
                line2.animate(duration * 0.5).stroke({ dashoffset: 0 })
             })
          })
      })

    // Cleanup
    return () => {
      draw.remove()
    }
  }, [size, color, iconColor, duration])

  return <div ref={containerRef} style={{ width: size, height: size, flexShrink:0 }} />
}

export default OGErrorSVG
