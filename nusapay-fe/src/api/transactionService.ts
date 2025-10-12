import { CONTRACTS } from '@/lib/contracts'

let server: any;

const getServer = async () => {
  if (!server) {
    // @ts-ignore
    const { Server } = await import('@stellar/stellar-sdk');
    server = new Server('https://horizon-testnet.stellar.org', { allowHttp: false });
  }
  return server;
};

export interface TransactionHistory {
  payrollId: string
  txHash: string
  blockNumber: number
  timestamp: number
  totalRecipients: number
  totalCryptoAmount: string
  totalFiatAmount: string
  employees: string[]
  cryptoAmounts: string[]
  fiatAmounts: string[]
  currencies: string[]
  bankAccounts: string[]
  status: 'PENDING' | 'SUCCESS' | 'FAILED'
  gasUsed?: string
  gasPrice?: string
}

export interface PayrollBatchSentEvent {
  payrollId: string
  totalRecipients: number
  totalCryptoAmount: string
  totalFiatAmount: string
  timestamp: number
  txHash: string
  blockNumber: number
}

export interface PayrollBatchDetailsEvent {
  payrollId: string
  employees: string[]
  cryptoAmounts: string[]
  fiatAmounts: string[]
  currencies: string[]
  bankAccounts: string[]
}

class TransactionService {
  async initialize() {
    // No initialization needed for Stellar Horizon
  }

  async getTransactionHistory(address: string, fromBlock?: number): Promise<TransactionHistory[]> {
    try {
      // Fetch transactions from Stellar Horizon API
      const server = await getServer();
      const response = await fetch(`${server.url}/accounts/${address}/transactions?limit=20&order=desc`)
      if (!response.ok) return []
      const data = await response.json()

      const transactions: TransactionHistory[] = data._embedded.records.map((record: any) => ({
        payrollId: record.id.slice(0, 8), // Placeholder
        txHash: record.id,
        blockNumber: record.ledger, // Ledger instead of block
        timestamp: new Date(record.created_at).getTime() / 1000,
        totalRecipients: 1, // Placeholder
        totalCryptoAmount: '0', // Placeholder
        totalFiatAmount: '0', // Placeholder
        employees: [],
        cryptoAmounts: [],
        fiatAmounts: [],
        currencies: [],
        bankAccounts: [],
        status: record.successful ? 'SUCCESS' : 'FAILED',
        gasUsed: undefined,
        gasPrice: undefined
      }))

      return transactions
    } catch (error) {
      console.error('Error fetching Stellar transaction history:', error)
      return []
    }
  }

  async getTransactionByHash(txHash: string): Promise<TransactionHistory | null> {
    try {
      const server = await getServer();
      const response = await fetch(`${server.url}/transactions/${txHash}`)
      if (!response.ok) return null
      const record = await response.json()

      return {
        payrollId: record.id.slice(0, 8),
        txHash: record.id,
        blockNumber: record.ledger,
        timestamp: new Date(record.created_at).getTime() / 1000,
        totalRecipients: 1,
        totalCryptoAmount: '0',
        totalFiatAmount: '0',
        employees: [],
        cryptoAmounts: [],
        fiatAmounts: [],
        currencies: [],
        bankAccounts: [],
        status: record.successful ? 'SUCCESS' : 'FAILED',
        gasUsed: undefined,
        gasPrice: undefined
      }
    } catch (error) {
      console.error('Error fetching Stellar transaction by hash:', error)
      return null
    }
  }

  // Get transaction status from Stellar Horizon
  async getTransactionStatus(txHash: string): Promise<'PENDING' | 'SUCCESS' | 'FAILED'> {
    try {
      const server = await getServer();
      const response = await fetch(`${server.url}/transactions/${txHash}`)
      if (!response.ok) return 'PENDING'
      const record = await response.json()
      return record.successful ? 'SUCCESS' : 'FAILED'
    } catch (error) {
      console.error('Error getting Stellar transaction status:', error)
      return 'PENDING'
    }
  }

  // Check if Horizon is available
  async checkRpcHealth(): Promise<boolean> {
    try {
      const server = await getServer();
      const response = await fetch(`${server.url}/ledgers?limit=1`)
      return response.ok
    } catch (error) {
      console.warn('Horizon health check failed:', error)
      return false
    }
  }
}

export const transactionService = new TransactionService()
