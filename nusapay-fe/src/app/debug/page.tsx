'use client'

import { FreighterDebug } from '@/components/FreighterDebug'
import { ConnectWallet } from '@/components/ConnectWallet'
import { useWallet } from '@/contexts/WalletContext'

export default function DebugPage() {
  const { isConnected, publicKey } = useWallet()

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Freighter Wallet Debug Page</h1>
        
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Wallet Status</h2>
          <div className="bg-gray-800 p-4 rounded-lg">
            <p><strong>Connected:</strong> {isConnected ? 'Yes' : 'No'}</p>
            <p><strong>Public Key:</strong> {publicKey || 'Not connected'}</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Connect Wallet</h2>
          <ConnectWallet />
        </div>

        <FreighterDebug />
      </div>
    </div>
  )
}
