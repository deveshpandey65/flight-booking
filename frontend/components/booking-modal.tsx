"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { X, User, AlertCircle } from "lucide-react"
import type { Flight, Booking } from "@/lib/api"
import { createBooking, recordBookingAttempt } from "@/lib/api"
import { useApp } from "@/context/app-context"

interface BookingModalProps {
  flight: Flight
  onClose: () => void
  onSuccess: (booking: Booking) => void
}

export function BookingModal({ flight, onClose, onSuccess }: BookingModalProps) {
  const [passengerName, setPassengerName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const { walletBalance, refreshWallet } = useApp()
  useEffect(() => {
        recordBookingAttempt(flight.flight_id)

  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passengerName.trim()) {
      setError("Please enter passenger name")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Record booking attempt first (for surge pricing)
      await recordBookingAttempt(flight.flight_id)

      // Create the booking
      const { booking } = await createBooking(flight.flight_id, passengerName)
      await refreshWallet()
      onSuccess(booking)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed")
    } finally {
      setLoading(false)
    }
  }

  const insufficientBalance = walletBalance < flight.current_price

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Book Flight</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="bg-sky-50 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-sky-800">{flight.airline}</span>
            <span className="text-sm text-sky-600">{flight.flight_id}</span>
          </div>
          <div className="text-lg font-semibold text-gray-800">
            {flight.departure_city} → {flight.arrival_city}
          </div>
          <div className="text-sm text-gray-600">
            {flight.departure_time} - {flight.arrival_time}
          </div>
          <div className="mt-2 text-xl font-bold text-sky-600">₹{flight.current_price.toLocaleString("en-IN")}</div>
        </div>

        {insufficientBalance && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-lg mb-4">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm">Insufficient wallet balance</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-lg mb-4">
            <AlertCircle className="h-5 w-5" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Passenger Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                placeholder="Enter full name"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || insufficientBalance}
            className="w-full bg-sky-600 text-white py-3 rounded-lg font-medium hover:bg-sky-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  )
}
