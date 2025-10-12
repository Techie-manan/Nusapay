'use client'

import { useState, useEffect, useMemo } from 'react'
import { useExecutePayroll } from '@/hooks/useOriginPayroll'
import { useUSDC } from '@/hooks/useUSDC'
import { motion, AnimatePresence } from 'framer-motion'
import { useTransactionContext } from '@/contexts/TransactionContext'
import { useWallet } from '@/contexts/WalletContext'
import StripeCheckout from './StripeCheckout'

interface Employee {
  name: string
  address: string
  cryptoAmount: string
  fiatAmount: string
  currency: string
  bankName: string
  bankAccount: string
}

interface PayrollFormProps {
  onSuccess: (details: any) => void;
}

// Static exchange rate: 1 USDC = 16400 IDR
const USDC_TO_IDR_RATE = 16400
// Static exchange rate: 1 USD = 15000 IDR
const IDR_TO_USD_RATE = 1 / 15000

// List of Indonesian banks
const INDONESIAN_BANKS = [
  { code: 'BCA', name: 'Bank Central Asia (BCA)' },
  { code: 'MDR', name: 'Bank Mandiri' },
  { code: 'BRI', name: 'Bank Rakyat Indonesia (BRI)' },
  { code: 'BNI', name: 'Bank Negara Indonesia (BNI)' },
  { code: 'CIMB', name: 'CIMB Niaga' },
  { code: 'DBS', name: 'DBS Indonesia' },
  { code: 'OCBC', name: 'OCBC NISP' },
  { code: 'PANIN', name: 'Bank Panin' },
  { code: 'PERMATA', name: 'Bank Permata' },
  { code: 'MAYAPADA', name: 'Bank Mayapada' },
  { code: 'MEGA', name: 'Bank Mega' },
  { code: 'BUKOPIN', name: 'Bank Bukopin' },
  { code: 'BTPN', name: 'Bank BTPN' },
  { code: 'JAGO', name: 'Bank Jago' },
  { code: 'SEA', name: 'Bank Seabank Indonesia' },
  { code: 'OTHER', name: 'Other Bank' }
]

export function PayrollForm({ onSuccess }: PayrollFormProps) {
  const { executePayroll, isLoading: isExecuting } = useExecutePayroll()
  const { balance, hasTrustline } = useUSDC()
  const { refreshHistory } = useTransactionContext()
  const { publicKey } = useWallet()

  const [trustlineStatuses, setTrustlineStatuses] = useState<Record<string, boolean | null>>({})
  const [trustlineLoading, setTrustlineLoading] = useState(false)

  const [employees, setEmployees] = useState<Employee[]>([
    {
      name: 'Name',
      address: '',
      cryptoAmount: '',
      fiatAmount: '',
      currency: 'IDR',
      bankName: '',
      bankAccount: ''
    }
  ])

  const [gasPayment] = useState('0')
  const [isTransferring, setIsTransferring] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'crypto' | 'fiat'>('crypto')
  const [stripeError, setStripeError] = useState('')

  // Memoize employee addresses to prevent unnecessary re-renders
  const employeeAddresses = useMemo(() => 
    employees.map(emp => emp.address).filter(addr => addr.trim() !== ''),
    [employees]
  )

  // Check trustlines for all employee addresses
  useEffect(() => {
    if (employeeAddresses.length === 0) {
      setTrustlineStatuses({})
      return
    }

    setTrustlineLoading(true)
    const checkTrustlines = async () => {
      const statuses: Record<string, boolean> = {}
      for (const addr of employeeAddresses) {
        try {
          const has = await hasTrustline(addr)
          statuses[addr] = has
        } catch (error) {
          console.error(`Error checking trustline for ${addr}:`, error)
          statuses[addr] = false
        }
      }
      setTrustlineStatuses(statuses)
      setTrustlineLoading(false)
    }
    checkTrustlines()
  }, [employeeAddresses, hasTrustline])

  // Calculate total crypto amount in USDC (human readable)
  const totalCryptoAmount = employees.reduce((sum, emp) => {
    return sum + (parseFloat(emp.cryptoAmount) || 0)
  }, 0)

  // Total in 7-decimal units for Stellar
  const totalCryptoAmountStroops = totalCryptoAmount * 10**7

  // Convert USDC to IDR
  const convertUSDCToIDR = (usdcAmount: string): string => {
    const usdc = parseFloat(usdcAmount) || 0
    return (usdc * USDC_TO_IDR_RATE).toString()
  }

  // Add new employee row
  const addEmployee = () => {
    setEmployees([...employees, {
      name: `Name ${employees.length + 1}`,
      address: '',
      cryptoAmount: '',
      fiatAmount: '',
      currency: 'IDR',
      bankName: '',
      bankAccount: ''
    }])
  }

  // Remove employee row
  const removeEmployee = (index: number) => {
    if (employees.length > 1) {
      setEmployees(employees.filter((_, i) => i !== index))
    }
  }

  // Update employee data
  const updateEmployee = (index: number, field: keyof Employee, value: string) => {
    const newEmployees = [...employees]
    
    if (field === 'cryptoAmount') {
      // Auto-convert USDC to IDR when crypto amount changes
      newEmployees[index] = { 
        ...newEmployees[index], 
        [field]: value,
        fiatAmount: convertUSDCToIDR(value)
      }
    } else if (field === 'currency') {
      // Reset fiat amount when currency changes
      newEmployees[index] = { 
        ...newEmployees[index], 
        [field]: value,
        fiatAmount: value === 'IDR' ? convertUSDCToIDR(newEmployees[index].cryptoAmount) : ''
      }
    } else {
      newEmployees[index] = { ...newEmployees[index], [field]: value }
    }
    
    setEmployees(newEmployees)
  }

  // Execute payroll
  const handleExecutePayroll = async () => {
    if (!publicKey) {
      alert('Please connect your wallet first')
      return
    }

    try {
      setIsTransferring(true)

      // Prepare payroll data
      const employeeAddresses = employees.map(emp => emp.address)
      const cryptoAmounts = employees.map(emp => parseFloat(emp.cryptoAmount) || 0)
      const fiatAmounts = employees.map(emp => parseFloat(emp.fiatAmount) || 0)
      const currencies = employees.map(emp => emp.currency)
      const bankAccounts = employees.map(emp => `${emp.bankName}:${emp.bankAccount}`)

      console.log('Executing payroll...')
      const result = await executePayroll({
        employees: employeeAddresses,
        cryptoAmounts,
        fiatAmounts,
        currencies,
        bankAccounts,
        sourcePublicKey: publicKey
      })

      // Set success details and call the onSuccess callback
      const successDetails = {
        transactionHash: result.hash,
        totalAmount: totalCryptoAmount,
        employeeCount: employees.length,
        employees: employees.map((emp) => ({
          name: emp.name,
          address: emp.address,
          usdcAmount: emp.cryptoAmount,
          fiatAmount: emp.fiatAmount,
          currency: emp.currency,
          bank: `${emp.bankName}:${emp.bankAccount}`
        })),
        timestamp: new Date().toLocaleString()
      }

      onSuccess(successDetails);
      setIsTransferring(false)

      // Refresh transaction history after a delay to allow blockchain to update
      setTimeout(() => {
        refreshHistory()
      }, 5000)

    } catch (error) {
      console.error('Error in payroll execution:', error)
      setIsTransferring(false)
      let userMessage = 'Unknown error occurred'
      if (error instanceof Error) {
        if (error.message.includes('trustline')) {
          userMessage = 'One or more employees do not have a USDC trustline set up. Please ensure all employees have established a trustline for USDC on Stellar testnet before proceeding.'
        } else if (error.message.includes('balance') || error.message.includes('insufficient')) {
          userMessage = 'Insufficient USDC balance to complete the payroll. Please check your balance and try again.'
        } else if (error.message.includes('network') || error.message.includes('fetch') || error.message.includes('connection')) {
          userMessage = 'Network error occurred. Please check your internet connection and try again.'
        } else if (error.message.includes('signature') || error.message.includes('Freighter')) {
          userMessage = 'Transaction signing failed. Please ensure Freighter is properly connected and try again.'
        } else {
          userMessage = error.message
        }
      }
      alert(`Payroll execution failed: ${userMessage}`)
    }
  }

  // Handle fiat payment success
  const handleFiatPaymentSuccess = (paymentIntent: any) => {
    const successDetails = {
      paymentIntentId: paymentIntent.id,
      totalAmount: totalCryptoAmount,
      totalFiatAmount: totalFiatAmountUSD,
      employeeCount: employees.length,
      paymentMethod: 'fiat',
      employees: employees.map((emp) => ({
        name: emp.name,
        address: emp.address,
        usdcAmount: emp.cryptoAmount,
        fiatAmount: emp.fiatAmount,
        currency: emp.currency,
        bank: `${emp.bankName}:${emp.bankAccount}`
      })),
      timestamp: new Date().toLocaleString()
    }
    onSuccess(successDetails);
  }

  // Calculate total fiat amount in USD
  const totalFiatAmountIDR = employees.reduce((sum, emp) => {
    return sum + (parseFloat(emp.fiatAmount) || 0)
  }, 0)
  const totalFiatAmountUSD = totalFiatAmountIDR * IDR_TO_USD_RATE

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4 backdrop-blur-sm">
        <h3 className="text-lg font-semibold text-white mb-4">Payment Method</h3>
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              value="crypto"
              checked={paymentMethod === 'crypto'}
              onChange={(e) => setPaymentMethod(e.target.value as 'crypto')}
              className="mr-2"
            />
            <span className="text-white">Pay with Crypto (USDC)</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              value="fiat"
              checked={paymentMethod === 'fiat'}
              onChange={(e) => setPaymentMethod(e.target.value as 'fiat')}
              className="mr-2"
            />
            <span className="text-white">Pay with Card (Fiat Currency)</span>
          </label>
        </div>
        {paymentMethod === 'fiat' && (
          <p className="text-sm text-cyan-300/80 mt-2">
            You will be charged in your local currency. The equivalent USDC amount will be transferred to employees.
          </p>
        )}
      </div>

      {/* Exchange Rate Info */}
      <div className="bg-cyan-900/30 border border-cyan-500/30 rounded-lg p-4 backdrop-blur-sm">
        <h3 className="text-lg font-semibold text-cyan-300 mb-2">Exchange Rate</h3>
        <p className="text-cyan-200">
          1 USDC = {USDC_TO_IDR_RATE.toLocaleString()} IDR (Static Rate)
        </p>
        <p className="text-sm text-cyan-300/80 mt-1">
          Fiat Amount will be automatically calculated from USDC Amount
        </p>
      </div>

      {/* Balance and Setup Section */}
      <div className="bg-gray-900/50 rounded-lg p-4 backdrop-blur-sm border border-gray-700/50">
        <h3 className="text-lg font-semibold mb-4 text-white">Setup & Balance</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-cyan-300">USDC Balance</p>
            <p className="text-lg font-semibold text-white">
              {balance ? (Number(balance) / 1e6).toFixed(2) : '0'} USDC
            </p>
          </div>
          
          <div>
            <p className="text-sm text-cyan-300">Required Amount</p>
            <p className="text-lg font-semibold text-white">{totalCryptoAmount.toFixed(2)} USDC</p>
          </div>

          <div>
            <p className="text-sm text-cyan-300">Status</p>
            <p className="text-lg font-semibold text-white">
              {balance && Number(balance) >= totalCryptoAmountStroops ? '✅ Ready' : '❌ Insufficient'}
            </p>
          </div>
        </div>
      </div>

      {/* Payroll Form */}
      <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white">Payroll Details</h3>
          <button
            onClick={addEmployee}
            className="px-3 py-1 bg-cyan-600 text-white rounded text-sm hover:bg-cyan-700 transition-colors"
          >
            + Add Employee
          </button>
        </div>

        {employees.map((employee, index) => (
          <div key={index} className="border border-gray-700/50 rounded-lg p-4 mb-4 bg-gray-800/30 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-3">
              {/* <h4 className="font-medium text-white">Employee {index + 1}</h4> */}
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={employee.name}
                  onChange={(e) => updateEmployee(index, 'name', e.target.value)}
                  className="font-medium text-white  border-none outline-none bg-gray-700/50 px-2 py-1 rounded transition-colors"
                  placeholder="Employee Name"
                />
                <svg 
                  className="w-4 h-4 text-gray-400" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" 
                  />
                </svg>
              </div>
              {employees.length > 1 && (
                <button
                  onClick={() => removeEmployee(index)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={employee.address}
                  onChange={(e) => updateEmployee(index, 'address', e.target.value)}
                  placeholder="G..."
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white placeholder-gray-400"
                />
                {employee.address && (
                  <div className="text-xs text-gray-400 mt-1">
                    {trustlineLoading ? (
                      <span className="flex items-center">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-3 h-3 border border-cyan-400 border-t-transparent rounded-full mr-1"
                        />
                        Checking trustline...
                      </span>
                    ) : trustlineStatuses[employee.address] === true ? (
                      '✅ USDC trustline found'
                    ) : trustlineStatuses[employee.address] === false ? (
                      '❌ No USDC trustline - employee cannot receive payments'
                    ) : (
                      '⏳ Checking...'
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  USDC Amount
                </label>
                <input
                  type="number"
                  value={employee.cryptoAmount}
                  onChange={(e) => updateEmployee(index, 'cryptoAmount', e.target.value)}
                  placeholder="1000"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white placeholder-gray-400"
                />
                {employee.cryptoAmount && (
                  <p className="text-xs text-cyan-300/70 mt-1">
                    ≈ {(parseFloat(employee.cryptoAmount) * USDC_TO_IDR_RATE).toLocaleString()} IDR
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  Fiat Amount
                </label>
                <input
                  type="number"
                  value={employee.fiatAmount}
                  onChange={(e) => updateEmployee(index, 'fiatAmount', e.target.value)}
                  placeholder="16400000"
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white placeholder-gray-400"
                  readOnly={employee.currency === 'IDR'}
                />
                {employee.currency === 'IDR' && (
                  <p className="text-xs text-cyan-300/70 mt-1">
                    Auto-calculated from USDC Amount
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  Currency
                </label>
                <select
                  value={employee.currency}
                  onChange={(e) => updateEmployee(index, 'currency', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white"
                >
                  <option value="IDR">IDR</option>
                  <option value="USD">USD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  Bank
                </label>
                <select
                  value={employee.bankName}
                  onChange={(e) => updateEmployee(index, 'bankName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white"
                >
                  <option value="">Select Bank</option>
                  {INDONESIAN_BANKS.map((bank) => (
                    <option key={bank.code} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-300 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={employee.bankAccount}
                  onChange={(e) => updateEmployee(index, 'bankAccount', e.target.value)}
                  placeholder="1234567890"
                  className="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-gray-800/50 text-white placeholder-gray-400"
                />
                {employee.bankName && employee.bankAccount && (
                  <p className="text-xs text-cyan-300/70 mt-1">
                    {INDONESIAN_BANKS.find(bank => bank.code === employee.bankName)?.name}: {employee.bankAccount}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Payment Section */}
        <div className="mt-6">
          {paymentMethod === 'crypto' ? (
            <>
              <button
                onClick={handleExecutePayroll}
                disabled={
                  isExecuting ||
                  isTransferring ||
                  trustlineLoading ||
                  totalCryptoAmountStroops > Number(balance) ||
                  Object.values(trustlineStatuses).some(status => status === false)
                }
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition-colors"
              >
                {isExecuting ? 'Executing Payroll...' : isTransferring ? 'Transferring...' : trustlineLoading ? 'Checking Trustlines...' : 'Execute Payroll'}
              </button>

              {/* Loading Animation */}
              <AnimatePresence>
                {(isExecuting || isTransferring) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-4"
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full"
                      />
                      <p className="text-sm text-cyan-300">
                        {isExecuting ? 'Executing payroll transaction...' : 'Processing cross-chain transfer...'}
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 3, ease: "easeInOut" }}
                      className="mt-3 h-2 bg-cyan-900/50 rounded-full overflow-hidden"
                    >
                      <motion.div
                        animate={{
                          background: [
                            "linear-gradient(90deg, #0891b2, #06b6d4)",
                            "linear-gradient(90deg, #06b6d4, #22d3ee)",
                            "linear-gradient(90deg, #22d3ee, #67e8f9)"
                          ]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-white mb-2">Total Amount: ${(totalFiatAmountUSD).toFixed(2)} USD</p>
                <p className="text-sm text-cyan-300/80">Equivalent to {totalCryptoAmount.toFixed(2)} USDC</p>
              </div>
              <StripeCheckout
                amount={Math.round(totalFiatAmountUSD * 100)}
                currency="usd"
                onSuccess={handleFiatPaymentSuccess}
                onError={(error) => setStripeError(error)}
                payrollData={{
                  employees: employees.map(emp => ({
                    name: emp.name,
                    address: emp.address,
                    cryptoAmount: emp.cryptoAmount,
                    fiatAmount: emp.fiatAmount,
                    currency: emp.currency,
                    bankAccount: `${emp.bankName}:${emp.bankAccount}`
                  })),
                  totalCryptoAmount,
                  totalFiatAmount: totalFiatAmountUSD
                }}
              />
              {stripeError && (
                <p className="text-red-400 text-center">{stripeError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}