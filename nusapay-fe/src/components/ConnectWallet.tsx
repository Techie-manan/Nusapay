'use client'

import { useState, useEffect } from 'react'
import { useWallet } from '@/contexts/WalletContext'

export function ConnectWallet() {
  const { isConnected, publicKey, connectWallet, disconnectWallet, isFreighterAvailable } = useWallet()
  const [isConnecting, setIsConnecting] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // Handle client-side hydration
  useEffect(() => {
    setIsClient(true)
  }, [])

  const handleConnect = async () => {
    setIsConnecting(true)
    try {
      await connectWallet()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      alert(`Failed to connect wallet: ${message}`)
    } finally {
      setIsConnecting(false)
    }
  }

  // Show loading state during hydration to prevent mismatch
  if (!isClient) {
    return (
      <div className="flex flex-col items-center space-y-2" suppressHydrationWarning={true}>
        <div className="text-center" suppressHydrationWarning={true}>
          <p className="text-sm text-gray-400 mb-2">Loading...</p>
        </div>
        <button
          disabled
          className="px-4 py-2 bg-gray-600 text-white rounded opacity-50 cursor-not-allowed transition-colors"
          suppressHydrationWarning={true}
        >
          Loading...
        </button>
      </div>
    )
  }

  if (isConnected && publicKey) {
    return (
      <div className="flex items-center space-x-2" suppressHydrationWarning={true}>
        <div className="flex items-center space-x-2" suppressHydrationWarning={true}>
          <div className="w-2 h-2 bg-green-500 rounded-full" suppressHydrationWarning={true}></div>
          <span className="text-sm text-white" suppressHydrationWarning={true}>Connected: {publicKey.slice(0, 8)}...</span>
        </div>
        <button
          onClick={disconnectWallet}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          suppressHydrationWarning={true}
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-2" suppressHydrationWarning={true}>
      {!isFreighterAvailable && (
        <div className="text-center" suppressHydrationWarning={true}>
          <p className="text-sm text-yellow-400 mb-2" suppressHydrationWarning={true}>
            Freighter wallet extension not detected.
          </p>
          <p className="text-xs text-gray-400 mb-2" suppressHydrationWarning={true}>
            Please install Freighter from the Chrome/Firefox extension store.
          </p>
          <a 
            href="https://www.freighter.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-cyan-400 hover:text-cyan-300 underline"
            suppressHydrationWarning={true}
          >
            Install Freighter Wallet
          </a>
        </div>
      )}
      <button
        onClick={handleConnect}
        disabled={!isFreighterAvailable || isConnecting}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        suppressHydrationWarning={true}
      >
        {isConnecting ? 'Connecting...' : (isFreighterAvailable ? 'Connect Stellar Wallet' : 'Install Freighter First')}
      </button>
    </div>
  )
}
