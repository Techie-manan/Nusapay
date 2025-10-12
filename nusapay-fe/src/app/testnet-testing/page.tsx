'use client'

import { useState, useEffect } from 'react'
import { useWallet } from '@/contexts/WalletContext'
import { useUSDC } from '@/hooks/useUSDC'
import { transactionService, TransactionHistory } from '@/api/transactionService'
import { getExplorerUrl } from '@/config/config'
import { TransactionMonitor } from '@/components/TransactionMonitor'
import { BankSimulation } from '@/components/BankSimulation'
import ThreadsWrapper from '@/components/ThreadsWrapper'

interface TestTransaction {
  id: string
  type: 'payroll' | 'bank_simulation'
  status: 'pending' | 'success' | 'failed'
  timestamp: Date
  amount: string
  recipient: string
  bankDetails?: {
    bankName: string
    accountNumber: string
    simulatedReceipt: boolean
  }
  txHash?: string
}

export default function TestnetTestingPage() {
  const { publicKey, isConnected } = useWallet()
  const { balance } = useUSDC()
  const [transactions, setTransactions] = useState<TransactionHistory[]>([])
  const [testTransactions, setTestTransactions] = useState<TestTransaction[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Load transaction history
  useEffect(() => {
    if (publicKey) {
      loadTransactionHistory()
    }
  }, [publicKey])

  const loadTransactionHistory = async () => {
    if (!publicKey) return
    setIsLoading(true)
    try {
      const history = await transactionService.getTransactionHistory(publicKey)
      setTransactions(history)
    } catch (error) {
      console.error('Error loading transaction history:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Simulate bank receiving money
  const simulateBankReceipt = (bankName: string, accountNumber: string, amount: string) => {
    const testTx: TestTransaction = {
      id: `bank_${Date.now()}`,
      type: 'bank_simulation',
      status: 'success',
      timestamp: new Date(),
      amount,
      recipient: `${bankName}:${accountNumber}`,
      bankDetails: {
        bankName,
        accountNumber,
        simulatedReceipt: true
      }
    }
    setTestTransactions(prev => [testTx, ...prev])
  }

  // Simulate payroll transaction
  const simulatePayrollTransaction = (txHash: string) => {
    const testTx: TestTransaction = {
      id: `payroll_${Date.now()}`,
      type: 'payroll',
      status: 'success',
      timestamp: new Date(),
      amount: '1000 USDC',
      recipient: 'Multiple Employees',
      txHash
    }
    setTestTransactions(prev => [testTx, ...prev])
  }

  if (!isConnected) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <div className="fixed inset-0 z-0">
          <ThreadsWrapper color={[0.04, 0.33, 0.39]} amplitude={1} distance={0} enableMouseInteraction={true} />
        </div>
        
        <div className="relative z-10 min-h-screen flex items-center justify-center">
          <div className="text-center bg-gray-800/20 border-y-1 border-cyan-300 backdrop-blur-sm p-8 rounded-lg">
            <h2 className="text-2xl font-semibold text-white mb-4">
              Please connect your wallet first
            </h2>
            <p className="text-cyan-400">
              You need to connect your wallet to access the testnet testing dashboard
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 z-0">
        <ThreadsWrapper color={[0.04, 0.33, 0.39]} amplitude={1} distance={0} enableMouseInteraction={true} />
      </div>
      
      <div className="relative z-10 min-h-screen">
        <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8 pt-32">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">NusaPay Testnet Testing</h1>
            <p className="text-cyan-400">
              Test how your platform converts USDC to INR and deposits to receiver's bank account
            </p>
          </div>

          {/* Current Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">Wallet Status</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-cyan-300">Address:</span>
                  <span className="text-white text-sm font-mono">
                    {publicKey?.slice(0, 8)}...{publicKey?.slice(-8)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">USDC Balance:</span>
                  <span className="text-white font-semibold">
                    {balance ? (Number(balance) / 1e6).toFixed(2) : '0'} USDC
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Network:</span>
                  <span className="text-green-400">Stellar Testnet</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">Transaction Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-cyan-300">Total Transactions:</span>
                  <span className="text-white font-semibold">{transactions.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Successful:</span>
                  <span className="text-green-400 font-semibold">
                    {transactions.filter(tx => tx.status === 'SUCCESS').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Failed:</span>
                  <span className="text-red-400 font-semibold">
                    {transactions.filter(tx => tx.status === 'FAILED').length}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-lg font-semibold text-white mb-4">Test Simulations</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-cyan-300">Bank Simulations:</span>
                  <span className="text-white font-semibold">
                    {testTransactions.filter(tx => tx.type === 'bank_simulation').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Payroll Tests:</span>
                  <span className="text-white font-semibold">
                    {testTransactions.filter(tx => tx.type === 'payroll').length}
                  </span>
                </div>
                <button
                  onClick={loadTransactionHistory}
                  disabled={isLoading}
                  className="w-full mt-2 px-3 py-1 bg-cyan-600 text-white rounded text-sm hover:bg-cyan-700 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? 'Loading...' : 'Refresh History'}
                </button>
              </div>
            </div>
          </div>

          {/* Testing Guide */}
          <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-blue-300 mb-4">🧪 How NusaPay Works</h3>
            <div className="space-y-4">
              <div className="bg-blue-800/30 rounded-lg p-4">
                <h4 className="text-blue-200 font-semibold mb-2">1. Sender Sends USDC</h4>
                <ul className="text-blue-100 text-sm space-y-1">
                  <li>• Sender connects wallet and sends USDC to your platform</li>
                  <li>• Transaction is recorded on Stellar blockchain</li>
                  <li>• You can verify the transaction on Stellar Explorer</li>
                  <li>• Transaction status shows success/failed on blockchain</li>
                </ul>
              </div>
              
              <div className="bg-green-800/30 rounded-lg p-4">
                <h4 className="text-green-200 font-semibold mb-2">2. Platform Converts & Deposits</h4>
                <ul className="text-green-100 text-sm space-y-1">
                  <li>• Your platform converts USDC to INR at current exchange rate</li>
                  <li>• Platform deposits INR directly to receiver's bank account</li>
                  <li>• Receiver gets money in their bank account, ready to use</li>
                  <li>• Receiver receives SMS/email notification about the deposit</li>
                </ul>
              </div>

              <div className="bg-yellow-800/30 rounded-lg p-4">
                <h4 className="text-yellow-200 font-semibold mb-2">3. Testing vs Real World</h4>
                <ul className="text-yellow-100 text-sm space-y-1">
                  <li>• <strong>Testnet:</strong> Free testing, fake money, perfect for development</li>
                  <li>• <strong>Mainnet:</strong> Real money, real bank deposits, real notifications</li>
                  <li>• Same conversion logic works on both networks</li>
                  <li>• Bank integration works identically in both environments</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bank Simulation Tool */}
          <BankSimulation onSimulationComplete={(result) => {
            const testTx: TestTransaction = {
              id: result.id,
              type: 'bank_simulation',
              status: 'success',
              timestamp: result.timestamp,
              amount: result.amount,
              recipient: `${result.bankName}:${result.accountNumber}`,
              bankDetails: {
                bankName: result.bankName,
                accountNumber: result.accountNumber,
                simulatedReceipt: true
              }
            }
            setTestTransactions(prev => [testTx, ...prev])
          }} />

          {/* Transaction Monitor */}
          <TransactionMonitor 
            publicKey={publicKey}
            onTransactionUpdate={(updatedTransactions) => {
              setTransactions(updatedTransactions)
            }}
          />

          {/* Test Simulations */}
          {testTransactions.length > 0 && (
            <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">🧪 Test Simulations</h3>
              <div className="space-y-4">
                {testTransactions.map((tx) => (
                  <div key={tx.id} className="bg-gray-800/30 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="px-2 py-1 rounded text-xs font-medium bg-blue-900/50 text-blue-300">
                            {tx.type === 'bank_simulation' ? 'Bank Simulation' : 'Payroll Test'}
                          </span>
                          <span className="px-2 py-1 rounded text-xs font-medium bg-green-900/50 text-green-300">
                            {tx.status}
                          </span>
                          <span className="text-gray-400 text-sm">
                            {tx.timestamp.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-white font-medium">{tx.recipient}</p>
                        <p className="text-gray-400 text-sm">Amount: {tx.amount}</p>
                        {tx.bankDetails && (
                          <p className="text-cyan-300 text-sm">
                            Bank: {tx.bankDetails.bankName} - {tx.bankDetails.accountNumber}
                          </p>
                        )}
                        {tx.txHash && (
                          <p className="text-gray-400 text-xs font-mono">
                            TX: {tx.txHash.slice(0, 16)}...{tx.txHash.slice(-16)}
                          </p>
                        )}
                      </div>
                      {tx.bankDetails?.simulatedReceipt && (
                        <div className="text-green-400 text-sm">
                          ✅ Bank Received Payment
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Important Notes */}
          <div className="bg-yellow-900/30 border border-yellow-500/30 rounded-lg p-6">
            <h4 className="text-yellow-300 font-semibold mb-2">⚠️ Important Notes:</h4>
            <ul className="text-yellow-200 text-sm space-y-1">
              <li>• All transactions on testnet are free and use fake money</li>
              <li>• Bank deposit simulations are for demonstration purposes only</li>
              <li>• In production, your platform would integrate with banks via APIs</li>
              <li>• Real bank deposits would be processed through banking APIs</li>
              <li>• Real receivers would get SMS/email notifications about deposits</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
