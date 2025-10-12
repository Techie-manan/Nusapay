'use client'

import { useState, useEffect } from 'react'
import * as FreighterApi from '@stellar/freighter-api'

export function FreighterDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({})
  const [isLoading, setIsLoading] = useState(false)

  const runDebug = async () => {
    setIsLoading(true)
    const info: any = {}

    try {
      // Check if window exists
      info.windowExists = typeof window !== 'undefined'
      
      // Check if freighterApi exists on window
      info.freighterApiOnWindow = typeof window !== 'undefined' && !!window.freighterApi
      
      // Check FreighterApi import
      info.freighterApiImported = true
      info.freighterApiMethods = Object.keys(FreighterApi)
      info.freighterApiType = typeof FreighterApi
      
      // Check specific methods
      info.getPublicKeyExists = typeof FreighterApi.getPublicKey === 'function'
      info.getAddressExists = typeof FreighterApi.getAddress === 'function'
      info.getAccountExists = typeof FreighterApi.getAccount === 'function'
      info.isConnectedExists = typeof FreighterApi.isConnected === 'function'
      info.requestAccessExists = typeof FreighterApi.requestAccess === 'function'

      // Try isConnected
      try {
        const connected = await FreighterApi.isConnected()
        info.isConnected = connected
      } catch (error) {
        info.isConnectedError = error
      }

      // Try getPublicKey
      try {
        if (typeof FreighterApi.getPublicKey === 'function') {
          const pubKey = await FreighterApi.getPublicKey()
          info.publicKey = pubKey
        } else if (typeof FreighterApi.getAddress === 'function') {
          const result = await FreighterApi.getAddress()
          info.publicKey = result.address || result
        } else if (typeof FreighterApi.getAccount === 'function') {
          const result = await FreighterApi.getAccount()
          info.publicKey = result.publicKey || result.address || result
        } else {
          info.publicKeyError = 'No valid method found to get public key'
        }
      } catch (error) {
        info.publicKeyError = error
      }

      // Try requestAccess
      try {
        await FreighterApi.requestAccess()
        info.requestAccessSuccess = true
      } catch (error) {
        info.requestAccessError = error
      }

    } catch (error) {
      info.generalError = error
    }

    setDebugInfo(info)
    setIsLoading(false)
  }

  useEffect(() => {
    runDebug()
  }, [])

  return (
    <div className="bg-gray-800 p-4 rounded-lg m-4">
      <h3 className="text-white text-lg font-semibold mb-4">Freighter Debug Info</h3>
      
      <button
        onClick={runDebug}
        disabled={isLoading}
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? 'Running Debug...' : 'Refresh Debug Info'}
      </button>

      <div className="bg-gray-900 p-4 rounded text-sm">
        <pre className="text-green-400 whitespace-pre-wrap">
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      </div>
    </div>
  )
}
