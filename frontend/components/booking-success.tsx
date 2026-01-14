"use client"

import { CheckCircle, Download, X } from "lucide-react"
import type { Booking } from "@/lib/api"
import { getTicketUrl } from "@/lib/api"

interface BookingSuccessProps {
  booking: Booking
  onClose: () => void
}

export function BookingSuccess({ booking, onClose }: BookingSuccessProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full">
          <X className="h-5 w-5 text-gray-500" />
        </button>

        <div className="flex justify-center mb-4">
          <div className="bg-green-100 rounded-full p-3">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
        <p className="text-gray-600 mb-6">Your flight has been successfully booked.</p>

        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">PNR</span>
              <p className="font-bold text-lg text-sky-600">{booking.pnr}</p>
            </div>
            <div>
              <span className="text-gray-500">Amount Paid</span>
              <p className="font-semibold">₹{booking.price_paid.toLocaleString("en-IN")}</p>
            </div>
            <div>
              <span className="text-gray-500">Flight</span>
              <p className="font-medium">{booking.flight_id}</p>
            </div>
            <div>
              <span className="text-gray-500">Passenger</span>
              <p className="font-medium">{booking.passenger_name}</p>
            </div>
          </div>
        </div>

        <a
          href={getTicketUrl(booking.pnr)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-sky-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-sky-700 transition-colors"
        >
          <Download className="h-5 w-5" />
          Download Ticket PDF
        </a>
      </div>
    </div>
  )
}
