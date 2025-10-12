import { useState, useEffect, useCallback } from 'react'
import { Asset } from '@stellar/stellar-sdk'
import { STELLAR_CONFIG } from '@/lib/wagmi'

export function useUSDC(publicKey?: string) {
  const [balance, setBalance] = useState<string>('0')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!publicKey) return

    const fetchBalance = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`${STELLAR_CONFIG.serverUrl}/accounts/${publicKey}`)
        if (!response.ok) throw new Error('Account not found')
        const account = await response.json()
        const usdcBalance = account.balances.find(
          (b: any) => b.asset_code === 'USDC' && b.asset_issuer === 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'
        )
        setBalance(usdcBalance ? usdcBalance.balance : '0')
      } catch (error) {
        console.error('Error fetching USDC balance:', error)
        setBalance('0')
      } finally {
        setIsLoading(false)
      }
    }

    fetchBalance()
  }, [publicKey])

  // Check if account has USDC trustline
  const hasTrustline = useCallback(async (publicKey?: string): Promise<boolean> => {
    if (!publicKey) return false
    try {
      const response = await fetch(`${STELLAR_CONFIG.serverUrl}/accounts/${publicKey}`)
      if (!response.ok) return false
      const account = await response.json()
      return account.balances.some(
        (b: any) => b.asset_code === 'USDC' && b.asset_issuer === 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'
      )
    } catch (error) {
      console.error('Error checking trustline:', error)
      return false
    }
  }, [])

  return {
    balance,
    hasTrustline,
    isLoading,
  }
}
