"use client"

import { useState, useEffect } from "react"
import { FlightSearch } from "@/components/flight-search"
import { FlightCard } from "@/components/flight-card"
import { BookingModal } from "@/components/booking-modal"
import { BookingSuccess } from "@/components/booking-success"
import { searchFlights, type Flight, type Booking } from "@/lib/api"
import { Plane, Loader2 } from "lucide-react"

export default function HomePage() {
  const [flights, setFlights] = useState<Flight[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)
  const [successBooking, setSuccessBooking] = useState<Booking | null>(null)

  const loadFlights = async (departure?: string, arrival?: string) => {
    setLoading(true)
    try {
      const data = await searchFlights(departure, arrival)
      console.log(data)
      setFlights(data)
    } catch (error) {
      console.error("Failed to load flights:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFlights()
  }, [])

  const handleBookingSuccess = (booking: Booking) => {
    setSelectedFlight(null)
    setSuccessBooking(booking)
    loadFlights() // Refresh flights to update prices
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Find Your Perfect Flight</h1>
        <p className="text-gray-600">Search and book flights with real-time dynamic pricing</p>
      </div>

      <FlightSearch onSearch={loadFlights} />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-sky-600 animate-spin" />
        </div>
      ) : flights.length === 0 ? (
        <div className="text-center py-12">
          <Plane className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No flights found. Try a different search.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{flights.length} flights found</p>
          {flights.map((flight) => (
            <FlightCard key={flight._id} flight={flight} onBook={setSelectedFlight} />
          ))}
        </div>
      )}

      {selectedFlight && (
        <BookingModal
          flight={selectedFlight}
          onClose={() => setSelectedFlight(null)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {successBooking && <BookingSuccess booking={successBooking} onClose={() => setSuccessBooking(null)} />}
    </div>
  )
}
