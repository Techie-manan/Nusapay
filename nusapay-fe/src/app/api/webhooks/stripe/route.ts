import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import Stripe from 'stripe'
import { TransactionBuilder, Operation, Keypair, Asset, Horizon } from '@stellar/stellar-sdk'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!

const server = new Horizon.Server('https://horizon-testnet.stellar.org')
const networkPassphrase = 'Test SDF Network ; September 2015'

async function executeCryptoPayroll(payrollData: any) {
  const { employees, cryptoAmounts } = payrollData

  if (!process.env.BACKEND_PRIVATE_KEY) {
    throw new Error('BACKEND_PRIVATE_KEY not set')
  }

  const backendKeypair = Keypair.fromSecret(process.env.BACKEND_PRIVATE_KEY)
  const sourcePublicKey = backendKeypair.publicKey()

  // Load source account
  const sourceAccount = await server.loadAccount(sourcePublicKey)

  // Build transaction with payment operations
  const transaction = new TransactionBuilder(sourceAccount, {
    fee: '100',
    networkPassphrase,
  })

  // USDC asset (7 decimals)
  const usdcAsset = new Asset('USDC', 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN')

  for (let i = 0; i < employees.length; i++) {
    const employee = employees[i]
    const cryptoAmount = cryptoAmounts[i]

    // Check if destination has USDC trustline
    try {
      const destAccount = await server.loadAccount(employee.address)
      const hasTrustline = destAccount.balances.some(
        (b: any) => b.asset_code === 'USDC' && b.asset_issuer === 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'
      )
      if (!hasTrustline) {
        console.warn(`Employee ${employee.address} does not have USDC trustline, skipping`)
        continue
      }
    } catch (error) {
      console.warn(`Cannot verify trustline for ${employee.address}, skipping:`, error)
      continue
    }

    const amount = (cryptoAmount * 10**7).toString() // Convert to 7-decimal string
    transaction.addOperation(
      Operation.payment({
        destination: employee.address,
        asset: usdcAsset,
        amount: amount,
      })
    )
  }

  const builtTx = transaction.setTimeout(30).build()

  // Sign with backend key
  builtTx.sign(backendKeypair)

  // Submit transaction
  const result = await server.submitTransaction(builtTx)
  console.log('Transaction submitted:', result.hash)

  return result
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const headersList = await headers()
    const sig = headersList.get('stripe-signature')!

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(body, sig, endpointSecret)
    } catch (err: any) {
      console.error(`Webhook signature verification failed.`, err.message)
      return NextResponse.json({ error: 'Webhook error' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        console.log('PaymentIntent was successful!', paymentIntent.id)

        // Extract payroll data from metadata
        const payrollDataStr = paymentIntent.metadata.payrollData
        if (!payrollDataStr) {
          console.error('No payroll data in metadata')
          return NextResponse.json({ error: 'No payroll data' }, { status: 400 })
        }

        const payrollData = JSON.parse(payrollDataStr)
        console.log('Payroll data:', payrollData)

        // Execute the crypto payroll
        try {
          await executeCryptoPayroll(payrollData)
          console.log('Crypto payroll executed successfully')
        } catch (error) {
          console.error('Failed to execute crypto payroll:', error)
          // Note: In production, you might want to refund or handle failure
        }

        break
      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 })
  }
}
