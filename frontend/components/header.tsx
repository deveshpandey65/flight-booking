"use client"

import Link from "next/link"
import { Plane, Wallet, History, RotateCcw } from "lucide-react"
import { useApp } from "@/context/app-context"

export function Header() {
  const { walletBalance, resetWallet } = useApp()

  return (
    <header className="bg-sky-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Plane className="h-8 w-8" />
            <span className="text-xl font-bold">SkyBook</span>
          </Link>

          <nav className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-1 hover:text-sky-200 transition-colors">
              <Plane className="h-4 w-4" />
              <span>Flights</span>
            </Link>
            <Link href="/bookings" className="flex items-center gap-1 hover:text-sky-200 transition-colors">
              <History className="h-4 w-4" />
              <span>My Bookings</span>
            </Link>

            <div className="flex items-center gap-2 bg-sky-700 px-4 py-2 rounded-lg">
              <Wallet className="h-4 w-4" />
              <span className="font-semibold">₹{walletBalance.toLocaleString("en-IN")}</span>
              <button
                onClick={resetWallet}
                className="ml-2 p-1 hover:bg-sky-600 rounded transition-colors"
                title="Reset wallet to ₹50,000"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
