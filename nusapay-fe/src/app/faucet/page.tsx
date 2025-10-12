'use client'

import { useState } from 'react'
import { useWallet } from '@/contexts/WalletContext'
import { useUSDC } from '@/hooks/useUSDC'
import ThreadsWrapper from '@/components/ThreadsWrapper'

export default function FaucetPage() {
  const { publicKey: address, isConnected } = useWallet()
  const { balance } = useUSDC()
  const [amount, setAmount] = useState('1000')

  const handleMintUSDC = async () => {
    // Mint functionality not implemented yet
    alert('USDC minting is not implemented yet. Please follow the instructions below to get XLM and acquire USDC.')
  }

  if (!isConnected) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        {/* Threads Background */}
        <div className="fixed inset-0 z-0">
          <Threads
            color={[0.04, 0.33, 0.39]} // Cyan color matching the theme
            amplitude={1}
            distance={0}
            enableMouseInteraction={true}
          />
        </div>
        
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center bg-gray-800/20 border-y-1 border-cyan-300 backdrop-blur-sm p-8 rounded-lg">
            <h2 className="text-2xl font-semibold text-white mb-4">
              Please connect your wallet first
            </h2>
            <p className="text-cyan-400">
              You need to connect your wallet to access the USDC faucet
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Threads Background */}
      <div className="fixed inset-0 z-0">
        <ThreadsWrapper
          color={[0.04, 0.33, 0.39]} // Cyan color matching the theme
          amplitude={1}
          distance={0}
          enableMouseInteraction={true}
        />
      </div>
      
      <div className="relative z-10 min-h-screen">
        <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8 pt-32">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Test Token Guide</h1>
            <p className="text-cyan-400">
              Get XLM and USDC tokens for testing the payroll system on Stellar Testnet
            </p>
          </div>
          
          <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Current Balance</h3>
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-cyan-300 text-sm">USDC Balance</p>
                <p className="text-2xl font-bold text-white">
                  {balance ? (Number(balance) / 1e6).toFixed(2) : '0'} USDC
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Get Test Tokens</h3>
              <div className="space-y-6">
                {/* XLM Faucet Section */}
                <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4">
                  <h4 className="text-blue-300 font-semibold mb-3 flex items-center">
                    <span className="mr-2">1️⃣</span>
                    Get XLM from Stellar Testnet Faucet
                  </h4>
                  <div className="space-y-3">
                    <p className="text-blue-200 text-sm">
                      First, you need XLM (Stellar Lumens) to pay for transaction fees and acquire USDC.
                    </p>
                    <a
                      href="https://laboratory.stellar.org/#account-creator?network=testnet"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Open Stellar Testnet Faucet
                    </a>
                    <div className="text-blue-200/80 text-xs">
                      <p>• Enter your wallet address: <code className="bg-blue-800/50 px-1 rounded">{address}</code></p>
                      <p>• Click "Fund Account" to receive 10,000 XLM</p>
                      <p>• Wait for the transaction to confirm</p>
                    </div>
                  </div>
                </div>

                {/* USDC Acquisition Section */}
                <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                  <h4 className="text-green-300 font-semibold mb-3 flex items-center">
                    <span className="mr-2">2️⃣</span>
                    Acquire USDC on Stellar Testnet
                  </h4>
                  <div className="space-y-3">
                    <p className="text-green-200 text-sm">
                      After getting XLM, you can acquire USDC through several methods:
                    </p>
                    <div className="space-y-2">
                      <div className="bg-green-800/30 rounded p-3">
                        <h5 className="text-green-300 font-medium text-sm mb-1">Method 1: Stellar Testnet DEX</h5>
                        <a
                          href="https://testnet.stellarterm.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-400 hover:text-green-300 text-sm underline"
                        >
                          Visit Stellar Testnet DEX →
                        </a>
                        <p className="text-green-200/80 text-xs mt-1">
                          Trade XLM for USDC using the decentralized exchange
                        </p>
                      </div>
                      <div className="bg-green-800/30 rounded p-3">
                        <h5 className="text-green-300 font-medium text-sm mb-1">Method 2: Direct Transfer</h5>
                        <p className="text-green-200/80 text-xs">
                          Ask other testnet users to send you USDC tokens
                        </p>
                      </div>
                      <div className="bg-green-800/30 rounded p-3">
                        <h5 className="text-green-300 font-medium text-sm mb-1">Method 3: Create Trustline</h5>
                        <p className="text-green-200/80 text-xs">
                          Set up a trustline for USDC asset: <code className="bg-green-800/50 px-1 rounded">GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN</code>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* USDC Trustline Setup */}
                <div className="bg-yellow-900/30 border border-yellow-500/30 rounded-lg p-4">
                  <h4 className="text-yellow-300 font-semibold mb-3 flex items-center">
                    <span className="mr-2">3️⃣</span>
                    Setup USDC Trustline (Required)
                  </h4>
                  <div className="space-y-3">
                    <p className="text-yellow-200 text-sm">
                      Before receiving USDC, you must establish a trustline with the USDC issuer.
                    </p>
                    <div className="bg-yellow-800/30 rounded p-3">
                      <p className="text-yellow-200/80 text-xs">
                        <strong>USDC Issuer:</strong> <code className="bg-yellow-800/50 px-1 rounded">GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN</code>
                      </p>
                      <p className="text-yellow-200/80 text-xs mt-1">
                        <strong>Asset Code:</strong> USDC
                      </p>
                    </div>
                    <p className="text-yellow-200/80 text-xs">
                      Use Freighter wallet or Stellar Laboratory to create the trustline.
                    </p>
                  </div>
                </div>

                {/* Current Status */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <h4 className="text-gray-300 font-semibold mb-2">Current Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">USDC Balance:</span>
                      <span className="text-white font-medium">
                        {balance ? (Number(balance) / 1e6).toFixed(2) : '0'} USDC
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Wallet Address:</span>
                      <span className="text-cyan-300 text-xs font-mono">
                        {address?.slice(0, 8)}...{address?.slice(-8)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-red-900/30 border border-red-500/30 rounded-lg p-4">
              <h4 className="text-red-300 font-semibold mb-2">⚠️ Important Notes:</h4>
              <ul className="text-red-200 text-sm space-y-1">
                <li>• USDC minting functionality is not yet implemented</li>
                <li>• All tokens are for testing purposes only</li>
                <li>• Testnet tokens have no real value</li>
                <li>• Make sure you're connected to Stellar Testnet</li>
                <li>• You need XLM to pay for transaction fees</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 