'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Keypair } from '@stellar/stellar-sdk'
import * as FreighterApi from '@stellar/freighter-api'
import { isFreighterAvailable as checkFreighterAvailable } from '@/lib/wagmi'

interface WalletContextType {
  isConnected: boolean
  publicKey: string | null
  keypair: Keypair | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  isFreighterAvailable: boolean
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false)
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const [keypair, setKeypair] = useState<Keypair | null>(null)
  const [isFreighterAvailable, setIsFreighterAvailable] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // Handle client-side hydration
  useEffect(() => {
    setIsClient(true)
    
    // Restore wallet state from localStorage
    try {
      const savedPublicKey = localStorage.getItem('freighter_public_key')
      const savedConnection = localStorage.getItem('freighter_connected')
      
      if (savedPublicKey && savedConnection === 'true') {
        setPublicKey(savedPublicKey)
        setIsConnected(true)
        console.log('Restored wallet connection:', savedPublicKey)
      }
    } catch (error) {
      console.error('Error restoring wallet state:', error)
    }
  }, [])

  useEffect(() => {
    if (!isClient) return
    
    // Check if Freighter is available
    const checkFreighter = async () => {
      try {
        const available = await checkFreighterAvailable()
        console.log('Freighter available:', available)
        setIsFreighterAvailable(available)
      } catch (error) {
        console.error('Error checking Freighter availability:', error)
        setIsFreighterAvailable(false)
      }
    }
    
    checkFreighter()
    
    // Check again after a short delay in case Freighter loads later
    const timeoutId = setTimeout(checkFreighter, 1000)
    
    return () => {
      clearTimeout(timeoutId)
    }
  }, [isClient])

  // Separate useEffect for connection verification
  useEffect(() => {
    if (!isClient || !isConnected || !publicKey) return
    
    const verifyConnection = async () => {
      try {
        const connected = await FreighterApi.isConnected()
        if (!connected) {
          // Connection lost, clear saved state
          console.log('Freighter connection lost, clearing saved state')
          localStorage.removeItem('freighter_public_key')
          localStorage.removeItem('freighter_connected')
          setIsConnected(false)
          setPublicKey(null)
        }
      } catch (error) {
        console.error('Error verifying connection:', error)
        // Clear saved state on error
        localStorage.removeItem('freighter_public_key')
        localStorage.removeItem('freighter_connected')
        setIsConnected(false)
        setPublicKey(null)
      }
    }
    
    // Set up periodic connection verification
    const intervalId = setInterval(verifyConnection, 30000) // Check every 30 seconds
    
    return () => {
      clearInterval(intervalId)
    }
  }, [isClient, isConnected, publicKey])

  const connectWallet = async () => {
    try {
      // First check if Freighter is available
      const available = await checkFreighterAvailable()
      if (!available) {
        throw new Error('Freighter wallet extension not found. Please install Freighter.')
      }

      // Check if already connected
      const connected = await FreighterApi.isConnected()
      if (!connected) {
        // Request access to Freighter
        console.log('Requesting access to Freighter...')
        await FreighterApi.requestAccess()
        console.log('Access granted to Freighter')
      }

      // Get the public key
      console.log('Getting public key from Freighter...')
      console.log('FreighterApi methods:', Object.keys(FreighterApi))
      
      // Try different possible method names
      let pubKey: string
      if (typeof FreighterApi.getPublicKey === 'function') {
        pubKey = await FreighterApi.getPublicKey()
      } else if (typeof FreighterApi.getAddress === 'function') {
        const result = await FreighterApi.getAddress()
        pubKey = result.address || result
      } else if (typeof FreighterApi.getAccount === 'function') {
        const result = await FreighterApi.getAccount()
        pubKey = result.publicKey || result.address || result
      } else {
        throw new Error('No valid method found to get public key. Available methods: ' + Object.keys(FreighterApi).join(', '))
      }
      
      console.log('Public key received:', pubKey)
      setPublicKey(pubKey)
      setIsConnected(true)
      
      // Save connection state to localStorage
      try {
        localStorage.setItem('freighter_public_key', pubKey)
        localStorage.setItem('freighter_connected', 'true')
        console.log('Wallet connection saved to localStorage')
      } catch (error) {
        console.error('Error saving wallet state:', error)
      }
      
      // Note: We don't store the secret key; Freighter handles signing
      setKeypair(null) // Keypair not needed for Freighter signing
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      throw error
    }
  }

  const disconnectWallet = () => {
    setIsConnected(false)
    setPublicKey(null)
    setKeypair(null)
    
    // Clear saved connection state from localStorage
    try {
      localStorage.removeItem('freighter_public_key')
      localStorage.removeItem('freighter_connected')
      console.log('Wallet connection cleared from localStorage')
    } catch (error) {
      console.error('Error clearing wallet state:', error)
    }
  }

  return (
    <WalletContext.Provider value={{
      isConnected,
      publicKey,
      keypair,
      connectWallet,
      disconnectWallet,
      isFreighterAvailable
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
