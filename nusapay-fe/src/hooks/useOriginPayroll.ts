import { useState } from 'react'
import { TransactionBuilder, Operation, Keypair, Asset } from '@stellar/stellar-sdk'
import { STELLAR_CONFIG, getServer } from '@/lib/wagmi'
import { CONTRACTS } from '@/lib/contracts'

export function useOriginPayroll() {
  // Placeholder for owner check (in Stellar, perhaps check account)
  const [owner, setOwner] = useState<string | null>(null)

  // Placeholder for config
  const config = {
    getServer,
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
    payrollContractId: CONTRACTS.stellarTestnet.payrollContract,
  }

  return {
    owner,
    config
  }
}

export function useExecutePayroll() {
  const [isLoading, setIsLoading] = useState(false)

  // Config for execute payroll
  const config = {
    getServer,
    networkPassphrase: STELLAR_CONFIG.networkPassphrase,
    payrollContractId: CONTRACTS.stellarTestnet.payrollContract,
  }

  const executePayroll = async (args: {
    employees: string[],
    cryptoAmounts: number[],
    fiatAmounts: number[],
    currencies: string[],
    bankAccounts: string[],
    sourcePublicKey: string
  }) => {
    setIsLoading(true)
    try {
      const { employees, cryptoAmounts, fiatAmounts, currencies, bankAccounts, sourcePublicKey } = args

      // Load source account
      const server = await config.getServer()
      const sourceAccount = await server.loadAccount(sourcePublicKey)

      // Build transaction with payment operations
      const transaction = new TransactionBuilder(sourceAccount, {
        fee: '100',
        networkPassphrase: STELLAR_CONFIG.networkPassphrase,
      })

      // USDC asset (7 decimals)
      const usdcAsset = new Asset('USDC', 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN')

      for (let i = 0; i < employees.length; i++) {
        // Check if destination has USDC trustline
        try {
          const destAccount = await server.loadAccount(employees[i])
          const hasTrustline = destAccount.balances.some(
            (b: any) => b.asset_code === 'USDC' && b.asset_issuer === 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'
          )
          if (!hasTrustline) {
            throw new Error(`Employee ${employees[i]} does not have USDC trustline`)
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown error'
          throw new Error(`Cannot verify trustline for ${employees[i]}: ${message}`)
        }

        const amount = (cryptoAmounts[i] * 10**7).toString() // Convert to 7-decimal string
        transaction.addOperation(
          Operation.payment({
            destination: employees[i],
            asset: usdcAsset,
            amount: amount,
          })
        )
      }

      const builtTx = transaction.setTimeout(30).build()

      // Use Freighter to sign and submit
      const { signTransaction } = await import('@stellar/freighter-api')
      const response = await signTransaction(builtTx.toXDR(), {
        networkPassphrase: STELLAR_CONFIG.networkPassphrase,
      })

      const signedTx = TransactionBuilder.fromXDR(response.signedTxXdr, STELLAR_CONFIG.networkPassphrase)
      const result = await server.submitTransaction(signedTx)

      return result
    } catch (error) {
      console.error('Payroll execution error:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return {
    executePayroll,
    isLoading,
  }
}
