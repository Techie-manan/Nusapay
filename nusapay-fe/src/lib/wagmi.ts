// Type declaration for Freighter API and Chrome extension
declare global {
  interface Window {
    freighterApi?: any;
  }
  
  interface Chrome {
    runtime?: any;
  }
  
  const chrome: Chrome;
}

export const NETWORK_PASSPHRASE = 'Test SDF Network ; September 2015';

let server: any;

export const getServer = async () => {
  if (!server) {
    // @ts-ignore
    const { Server } = await import('@stellar/stellar-sdk');
    server = new Server('https://horizon-testnet.stellar.org', { allowHttp: false });
  }
  return server;
};

export const isFreighterAvailable = async (): Promise<boolean> => {
  try {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      console.log('Not in browser environment')
      return false;
    }
    
    // Try to import Freighter API
    const FreighterApi = await import('@stellar/freighter-api');
    console.log('Freighter API imported successfully:', Object.keys(FreighterApi));
    
    // Check if Freighter extension is installed by looking for the extension
    // Freighter injects itself into the page
    if (!window.freighterApi) {
      console.log('window.freighterApi not found')
      
      // Try alternative detection methods
      // Check if Freighter is available through the extension API
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        try {
          // Try to call isConnected to see if Freighter responds
          await FreighterApi.isConnected();
          console.log('Freighter isConnected call successful');
          return true;
        } catch (error) {
          console.log('Freighter API call failed:', error);
          return false;
        }
      }
      
      return false;
    }
    
    // If freighterApi exists, try to use it
    try {
      await FreighterApi.isConnected();
      console.log('Freighter is available and responding');
      return true;
    } catch (error) {
      console.log('Freighter API call failed:', error);
      return false;
    }
  } catch (error) {
    console.log('Freighter not available:', error);
    return false;
  }
};

export const STELLAR_CONFIG = {
  serverUrl: 'https://horizon-testnet.stellar.org',
  networkPassphrase: NETWORK_PASSPHRASE,
  // Placeholder for payroll contract ID (update after deployment)
  payrollContractId: 'CDJRYNOIZXR7L4C3Z7J3JDL4Q4Z3Q4Z3Q4Z3Q4Z3Q4Z3Q4Z3Q4Z3Q4Z', // Example placeholder
};
