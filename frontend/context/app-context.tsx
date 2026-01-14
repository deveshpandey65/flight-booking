"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { getWallet, resetWallet as resetWalletApi } from "@/lib/api"

interface AppContextType {
  walletBalance: number
  refreshWallet: () => Promise<void>
  resetWallet: () => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [walletBalance, setWalletBalance] = useState(50000)

  const refreshWallet = async () => {
    try {
      const { balance } = await getWallet()
      setWalletBalance(balance)
    } catch (error) {
      console.error("Failed to fetch wallet:", error)
    }
  }

  const resetWallet = async () => {
    try {
      const { balance } = await resetWalletApi()
      setWalletBalance(balance)
    } catch (error) {
      console.error("Failed to reset wallet:", error)
    }
  }

  useEffect(() => {
    refreshWallet()
  }, [])

  return <AppContext.Provider value={{ walletBalance, refreshWallet, resetWallet }}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within AppProvider")
  return context
}
