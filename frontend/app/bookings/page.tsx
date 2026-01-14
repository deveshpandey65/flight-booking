"use client"

import { useState, useEffect } from "react"
import { BookingCard } from "@/components/booking-card"
import { getBookings, type Booking } from "@/lib/api"
import { History, Loader2 } from "lucide-react"

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const data = await getBookings()
        setBookings(data)
      } catch (error) {
        console.error("Failed to load bookings:", error)
      } finally {
        setLoading(false)
      }
    }
    loadBookings()
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Bookings</h1>
        <p className="text-gray-600">View your booking history and download tickets</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-sky-600 animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-md">
          <History className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No bookings yet. Book a flight to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{bookings.length} bookings</p>
          {bookings.map((booking) => (
            <BookingCard key={booking._id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  )
}
