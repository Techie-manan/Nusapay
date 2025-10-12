'use client'

import { useEffect, useState } from 'react'

interface SimpleBackgroundProps {
  color?: [number, number, number]
  amplitude?: number
  distance?: number
  enableMouseInteraction?: boolean
}

export default function SimpleBackground({
  color = [0.04, 0.33, 0.39],
  amplitude = 1,
  distance = 0,
  enableMouseInteraction = false,
  ...rest
}: SimpleBackgroundProps) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return (
      <div 
        className="threads-container" 
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
        }}
        {...rest} 
      />
    )
  }

  return (
    <div 
      className="threads-container" 
      style={{
        width: '100%',
        height: '100%',
        background: `linear-gradient(135deg, 
          rgba(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)}, 0.1) 0%, 
          rgba(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)}, 0.05) 50%,
          rgba(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)}, 0.1) 100%
        )`,
        position: 'relative',
        overflow: 'hidden'
      }}
      {...rest}
    >
      {/* Simple animated background without WebGL */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at 20% 80%, rgba(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)}, 0.1) 0%, transparent 50%)`,
          animation: 'pulse 4s ease-in-out infinite'
        }}
      />
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at 80% 20%, rgba(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)}, 0.1) 0%, transparent 50%)`,
          animation: 'pulse 6s ease-in-out infinite reverse'
        }}
      />
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}
