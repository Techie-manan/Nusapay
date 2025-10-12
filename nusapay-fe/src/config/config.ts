
export const CONFIG = {
  // Blockchain Configuration
  NETWORK: 'Stellar Testnet',
  NETWORK_PASSPHRASE: 'Test SDF Network ; September 2015',
  HORIZON_URL: 'https://horizon-testnet.stellar.org',

  // Explorer URLs
  EXPLORER_BASE_URL: 'https://stellar.expert/explorer/testnet',

  // API Configuration
  API_TIMEOUT: 30000, // 30 seconds

  // UI Configuration
  REFRESH_INTERVAL: 30000, // 30 seconds for auto-refresh

  // Exchange Rate (Static for now)
  USDC_TO_IDR_RATE: 16400,
} as const

// Helper functions for explorer URLs
export const getExplorerUrl = {
  transaction: (txHash: string) => `${CONFIG.EXPLORER_BASE_URL}/tx/${txHash}`,
  address: (address: string) => `${CONFIG.EXPLORER_BASE_URL}/account/${address}`,
  // Stellar doesn't have blocks like EVM, but ledgers
  ledger: (ledgerSeq: number) => `${CONFIG.EXPLORER_BASE_URL}/ledger/${ledgerSeq}`,
}
