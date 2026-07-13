import { useEffect, useRef } from 'react'
import { SVG } from '@svgdotjs/svg.js'

interface OGErrorSVGProps {
  size?: number
  color?: string
  iconColor?: string
  duration?: number
}

const OGWarningSVG = ({
  size = 24,
  color = '#fac20a', // Red background
  iconColor = 'white', // White exclamation mark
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

    // 2. Exclamation mark parts - Separate paths for individual control
    
    // Tapered Line Shape (Filled Path) to create "upper wide lower narrow" effect
    // Top center: (50, 28), Radius 4 (Width 8)
    // Bottom center: (50, 58), Radius 2 (Width 4)
    const taperedPath = `
      M 46 28 
      A 4 4 0 0 1 54 28 
      L 52 58 
      A 2 2 0 0 1 48 58 
      Z
    `
    const lineShape = draw.path(taperedPath).fill(iconColor)

    // Mask to animate the drawing of the filled shape
    // We draw a thick invisible line that reveals the shape underneath
    const mask = draw.mask()
    const maskLine = mask.path("M50 28 L50 58")
      .stroke({ color: '#fff', width: 12, linecap: 'round' })
      .fill('none')
    
    lineShape.maskWith(mask)

    // Bottom dot: x=50, y=72 
    const dotString = "M50 72 L50 72.1"
    const dot = draw.path(dotString)
      .fill('none')
      .stroke({ 
        color: iconColor, 
        width: 8, 
        linecap: 'round', 
        linejoin: 'round' 
      })

    // 3. Animation Sequence
    const lineLength = maskLine.length()
    const dotLength = dot.length()
    
    // Set initial state: hidden
    maskLine.stroke({ dasharray: String(lineLength), dashoffset: lineLength })
    dot.stroke({ dasharray: String(dotLength), dashoffset: dotLength })
    
    // Step 1: Draw circle border
    circle.animate(duration, 0, 'now')
      .stroke({ dashoffset: 0 })
      .after(() => {
        // Step 2: Fill circle
        circle.animate(duration / 2)
          .fill(color)
          .after(() => {
             // Step 3: Draw exclamation line (via mask)
             maskLine.animate(duration * 0.7).stroke({ dashoffset: 0 })
             .after(() => {
                // Step 4: Draw dot
                dot.animate(duration * 0.3).stroke({ dashoffset: 0 })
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

export default OGWarningSVG
