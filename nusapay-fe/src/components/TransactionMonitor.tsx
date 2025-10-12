'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { transactionService, TransactionHistory } from '@/api/transactionService'
import { getExplorerUrl } from '@/config/config'

interface TransactionMonitorProps {
  publicKey?: string
  onTransactionUpdate?: (transactions: TransactionHistory[]) => void
}

export function TransactionMonitor({ publicKey, onTransactionUpdate }: TransactionMonitorProps) {
  const [transactions, setTransactions] = useState<TransactionHistory[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)

  // Load transactions
  const loadTransactions = async () => {
    if (!publicKey) return
    
    setIsLoading(true)
    try {
      const history = await transactionService.getTransactionHistory(publicKey)
      setTransactions(history)
      setLastUpdate(new Date())
      onTransactionUpdate?.(history)
    } catch (error) {
      console.error('Error loading transactions:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!publicKey || !autoRefresh) return

    const interval = setInterval(loadTransactions, 30000)
    return () => clearInterval(interval)
  }, [publicKey, autoRefresh])

  // Load transactions on mount
  useEffect(() => {
    loadTransactions()
  }, [publicKey])

  // Get transaction status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-green-900/50 text-green-300 border-green-500/30'
      case 'FAILED':
        return 'bg-red-900/50 text-red-300 border-red-500/30'
      case 'PENDING':
        return 'bg-yellow-900/50 text-yellow-300 border-yellow-500/30'
      default:
        return 'bg-gray-900/50 text-gray-300 border-gray-500/30'
    }
  }

  // Get transaction status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return '✅'
      case 'FAILED':
        return '❌'
      case 'PENDING':
        return '⏳'
      default:
        return '❓'
    }
  }

  return (
    <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Transaction Monitor</h3>
        <div className="flex items-center space-x-3">
          <button
            onClick={loadTransactions}
            disabled={isLoading}
            className="px-3 py-1 bg-cyan-600 text-white rounded text-sm hover:bg-cyan-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <label className="flex items-center space-x-2 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
            <span>Auto-refresh</span>
          </label>
        </div>
      </div>

      {lastUpdate && (
        <p className="text-xs text-gray-400 mb-4">
          Last updated: {lastUpdate.toLocaleTimeString()}
        </p>
      )}

      <div className="space-y-3">
        <AnimatePresence>
          {transactions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <p className="text-gray-400">No transactions found</p>
            </motion.div>
          ) : (
            transactions.slice(0, 10).map((tx, index) => (
              <motion.div
                key={tx.txHash}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                className={`border rounded-lg p-4 ${getStatusColor(tx.status)}`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">
                        {getStatusIcon(tx.status)}
                      </span>
                      <span className="font-medium text-sm">
                        {tx.status}
                      </span>
                      <span className="text-xs opacity-75">
                        {new Date(tx.timestamp * 1000).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <p className="text-sm font-mono text-xs">
                        {tx.txHash.slice(0, 16)}...{tx.txHash.slice(-16)}
                      </p>
                      <p className="text-xs opacity-75">
                        Ledger: {tx.blockNumber}
                      </p>
                      {tx.totalCryptoAmount !== '0' && (
                        <p className="text-xs opacity-75">
                          Amount: {tx.totalCryptoAmount} USDC
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <a
                      href={getExplorerUrl.transaction(tx.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 bg-cyan-600/20 text-cyan-300 rounded text-xs hover:bg-cyan-600/30 transition-colors border border-cyan-500/30"
                    >
                      Explorer
                    </a>
                    <button
                      onClick={() => navigator.clipboard.writeText(tx.txHash)}
                      className="px-2 py-1 bg-gray-600/20 text-gray-300 rounded text-xs hover:bg-gray-600/30 transition-colors border border-gray-500/30"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                {/* Transaction Details */}
                {tx.employees.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-current/20">
                    <p className="text-xs opacity-75 mb-1">Recipients:</p>
                    <div className="space-y-1">
                      {tx.employees.slice(0, 3).map((employee, idx) => (
                        <p key={idx} className="text-xs font-mono">
                          {employee.slice(0, 8)}...{employee.slice(-8)}
                        </p>
                      ))}
                      {tx.employees.length > 3 && (
                        <p className="text-xs opacity-75">
                          +{tx.employees.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Statistics */}
      {transactions.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-700/50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-white">{transactions.length}</p>
              <p className="text-xs text-gray-400">Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-400">
                {transactions.filter(tx => tx.status === 'SUCCESS').length}
              </p>
              <p className="text-xs text-gray-400">Success</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-400">
                {transactions.filter(tx => tx.status === 'FAILED').length}
              </p>
              <p className="text-xs text-gray-400">Failed</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
