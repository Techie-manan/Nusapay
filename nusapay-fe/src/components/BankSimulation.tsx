'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface BankSimulationProps {
  onSimulationComplete?: (result: BankSimulationResult) => void
}

interface BankSimulationResult {
  id: string
  bankName: string
  accountNumber: string
  amount: string
  status: 'processing' | 'success' | 'failed'
  timestamp: Date
  processingSteps: ProcessingStep[]
}

interface ProcessingStep {
  step: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  timestamp: Date
  details: string
}

const BANKS = [
  // Indian Banks
  { code: 'SBI', name: 'State Bank of India (SBI)', color: 'blue' },
  { code: 'HDFC', name: 'HDFC Bank', color: 'green' },
  { code: 'ICICI', name: 'ICICI Bank', color: 'red' },
  { code: 'AXIS', name: 'Axis Bank', color: 'purple' },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank', color: 'yellow' },
  { code: 'PNB', name: 'Punjab National Bank (PNB)', color: 'cyan' },
  { code: 'BOI', name: 'Bank of India', color: 'orange' },
  { code: 'CANARA', name: 'Canara Bank', color: 'pink' },
  { code: 'UNION', name: 'Union Bank of India', color: 'indigo' },
  { code: 'BANKBARODA', name: 'Bank of Baroda', color: 'teal' },
  
  // Indonesian Banks (for reference)
  { code: 'BCA', name: 'Bank Central Asia (BCA)', color: 'blue' },
  { code: 'MDR', name: 'Bank Mandiri', color: 'red' },
  { code: 'BRI', name: 'Bank Rakyat Indonesia (BRI)', color: 'green' },
  { code: 'BNI', name: 'Bank Negara Indonesia (BNI)', color: 'yellow' },
]

export function BankSimulation({ onSimulationComplete }: BankSimulationProps) {
  const [bankName, setBankName] = useState('SBI')
  const [accountNumber, setAccountNumber] = useState('')
  const [amount, setAmount] = useState('')
  const [isSimulating, setIsSimulating] = useState(false)
  const [simulationResults, setSimulationResults] = useState<BankSimulationResult[]>([])

  const simulateBankReceipt = async () => {
    if (!accountNumber || !amount) return

    setIsSimulating(true)
    const simulationId = `bank_${Date.now()}`
    const selectedBank = BANKS.find(bank => bank.code === bankName)
    
    const result: BankSimulationResult = {
      id: simulationId,
      bankName: selectedBank?.name || bankName,
      accountNumber,
      amount,
      status: 'processing',
      timestamp: new Date(),
      processingSteps: []
    }

    // Simulate bank processing steps
    const steps: ProcessingStep[] = [
      {
        step: 'USDC Received on Blockchain',
        status: 'pending',
        timestamp: new Date(),
        details: 'NusaPay platform received USDC from sender on Stellar blockchain'
      },
      {
        step: 'Currency Conversion',
        status: 'pending',
        timestamp: new Date(),
        details: 'Converting USDC to INR at current exchange rate'
      },
      {
        step: 'Bank Deposit Processing',
        status: 'pending',
        timestamp: new Date(),
        details: 'Depositing INR amount to receiver bank account'
      },
      {
        step: 'Bank Confirmation',
        status: 'pending',
        timestamp: new Date(),
        details: 'Bank confirms successful deposit to receiver account'
      },
      {
        step: 'Receiver Notification',
        status: 'pending',
        timestamp: new Date(),
        details: 'Sending SMS/email to receiver about successful deposit'
      }
    ]

    result.processingSteps = steps
    setSimulationResults(prev => [result, ...prev])

    // Simulate step-by-step processing
    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
      
      // Update step status
      setSimulationResults(prev => 
        prev.map(sim => 
          sim.id === simulationId 
            ? {
                ...sim,
                processingSteps: sim.processingSteps.map((step, idx) => 
                  idx === i 
                    ? { ...step, status: 'processing' as const, timestamp: new Date() }
                    : step
                )
              }
            : sim
        )
      )

      await new Promise(resolve => setTimeout(resolve, 500))

      // Complete step
      setSimulationResults(prev => 
        prev.map(sim => 
          sim.id === simulationId 
            ? {
                ...sim,
                processingSteps: sim.processingSteps.map((step, idx) => 
                  idx === i 
                    ? { ...step, status: 'completed' as const, timestamp: new Date() }
                    : step
                )
              }
            : sim
        )
      )
    }

    // Mark simulation as complete
    setSimulationResults(prev => 
      prev.map(sim => 
        sim.id === simulationId 
          ? { ...sim, status: 'success' as const }
          : sim
      )
    )

    setIsSimulating(false)
    onSimulationComplete?.(result)
  }

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return '✅'
      case 'processing':
        return '⏳'
      case 'failed':
        return '❌'
      default:
        return '⏸️'
    }
  }

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400'
      case 'processing':
        return 'text-yellow-400'
      case 'failed':
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  return (
    <div className="space-y-6">
      {/* Simulation Form */}
      <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
        <h3 className="text-lg font-semibold text-white mb-4">🏦 Bank Deposit Simulation</h3>
        <p className="text-gray-300 text-sm mb-6">
          Simulate how your platform converts USDC to INR and deposits to receiver's bank account
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-cyan-300 mb-2">Bank Name</label>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-800/50 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              {BANKS.map((bank) => (
                <option key={bank.code} value={bank.code}>
                  {bank.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-cyan-300 mb-2">Account Number</label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="1234567890"
              className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-800/50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-cyan-300 mb-2">Amount (INR)</label>
            <input
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="82000"
              className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-800/50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div className="mt-6">
            <button
              onClick={simulateBankReceipt}
              disabled={isSimulating || !accountNumber || !amount}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition-colors"
            >
              {isSimulating ? 'Processing...' : 'Simulate Bank Deposit'}
            </button>
        </div>
      </div>

      {/* Simulation Results */}
      <AnimatePresence>
        {simulationResults.length > 0 && (
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Simulation Results</h4>
            {simulationResults.map((result) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h5 className="text-white font-semibold">{result.bankName}</h5>
                    <p className="text-gray-400 text-sm">Account: {result.accountNumber}</p>
                    <p className="text-gray-400 text-sm">Amount: {result.amount} IDR</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded text-sm font-medium ${
                      result.status === 'success' ? 'bg-green-900/50 text-green-300' :
                      result.status === 'processing' ? 'bg-yellow-900/50 text-yellow-300' :
                      'bg-red-900/50 text-red-300'
                    }`}>
                      {result.status === 'success' ? '✅ Completed' :
                       result.status === 'processing' ? '⏳ Processing' :
                       '❌ Failed'}
                    </span>
                    <p className="text-gray-400 text-xs mt-1">
                      {result.timestamp.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Processing Steps */}
                <div className="space-y-3">
                  <h6 className="text-sm font-medium text-cyan-300">Processing Steps:</h6>
                  {result.processingSteps.map((step, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start space-x-3 p-3 bg-gray-800/30 rounded-lg"
                    >
                      <span className="text-lg mt-0.5">
                        {getStepIcon(step.status)}
                      </span>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${getStepColor(step.status)}`}>
                          {step.step}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          {step.details}
                        </p>
                        <p className="text-gray-500 text-xs mt-1">
                          {step.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Final Status */}
                {result.status === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-4 p-4 bg-green-900/20 border border-green-500/30 rounded-lg"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-green-400 text-lg">✅</span>
                      <div>
                        <p className="text-green-300 font-medium">Bank Deposit Successful</p>
                        <p className="text-green-200 text-sm">
                          INR amount has been deposited to receiver's bank account
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Information Panel */}
      <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg p-4">
        <h4 className="text-blue-300 font-semibold mb-2">ℹ️ How NusaPay Works</h4>
        <ul className="text-blue-200 text-sm space-y-1">
          <li>• Sender sends USDC to your platform on Stellar blockchain</li>
          <li>• Your platform converts USDC to INR at current exchange rate</li>
          <li>• Platform deposits INR directly to receiver's bank account</li>
          <li>• Receiver gets money in their bank account, ready to use</li>
          <li>• Receiver receives SMS/email notification about the deposit</li>
        </ul>
      </div>
    </div>
  )
}
