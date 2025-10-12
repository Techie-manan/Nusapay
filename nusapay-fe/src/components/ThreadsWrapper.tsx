'use client'

import { useState, useEffect } from 'react'

interface ThreadsWrapperProps {
  color?: [number, number, number]
  amplitude?: number
  distance?: number
  enableMouseInteraction?: boolean
}

export default function ThreadsWrapper(props: ThreadsWrapperProps) {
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
      />
    )
  }

  // Use simple CSS background for now to avoid chunk loading issues
  return (
    <div 
      className="threads-container" 
      style={{
        width: '100%',
        height: '100%',
        background: `linear-gradient(135deg, 
          rgba(${Math.round((props.color?.[0] || 0.04) * 255)}, ${Math.round((props.color?.[1] || 0.33) * 255)}, ${Math.round((props.color?.[2] || 0.39) * 255)}, 0.1) 0%, 
          rgba(${Math.round((props.color?.[0] || 0.04) * 255)}, ${Math.round((props.color?.[1] || 0.33) * 255)}, ${Math.round((props.color?.[2] || 0.39) * 255)}, 0.05) 50%,
          rgba(${Math.round((props.color?.[0] || 0.04) * 255)}, ${Math.round((props.color?.[1] || 0.33) * 255)}, ${Math.round((props.color?.[2] || 0.39) * 255)}, 0.1) 100%
        )`,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Simple animated background */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at 20% 80%, rgba(${Math.round((props.color?.[0] || 0.04) * 255)}, ${Math.round((props.color?.[1] || 0.33) * 255)}, ${Math.round((props.color?.[2] || 0.39) * 255)}, 0.1) 0%, transparent 50%)`,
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
          background: `radial-gradient(circle at 80% 20%, rgba(${Math.round((props.color?.[0] || 0.04) * 255)}, ${Math.round((props.color?.[1] || 0.33) * 255)}, ${Math.round((props.color?.[2] || 0.39) * 255)}, 0.1) 0%, transparent 50%)`,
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
