"use client"

import { Plane, Calendar, Download } from "lucide-react"
import type { Booking } from "@/lib/api"
import { getTicketUrl } from "@/lib/api"

interface BookingCardProps {
  booking: Booking
}

export function BookingCard({ booking }: BookingCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs bg-sky-100 text-sky-700 px-2 py-1 rounded font-medium">PNR: {booking.pnr}</span>
          <p className="mt-2 font-semibold text-gray-800">{booking.airline}</p>
          <p className="text-sm text-gray-500">{booking.flight_id}</p>
        </div>
        <a
          href={getTicketUrl(booking.pnr)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sky-600 hover:text-sky-700 transition-colors text-sm font-medium"
        >
          <Download className="h-4 w-4" />
          Download
        </a>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="text-center">
          <p className="text-xl font-bold text-gray-800">{booking.departure_time}</p>
          <p className="text-sm text-gray-600">{booking.departure_city}</p>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
          <Plane className="h-4 w-4 text-sky-600" />
          <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
        </div>

        <div className="text-center">
          <p className="text-xl font-bold text-gray-800">{booking.arrival_time}</p>
          <p className="text-sm text-gray-600">{booking.arrival_city}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-1 text-gray-500 text-sm">
          <Calendar className="h-4 w-4" />
          <span>
            {new Date(booking.booking_date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div>
          <span className="text-sm text-gray-500">Passenger: </span>
          <span className="font-medium text-gray-800">{booking.passenger_name}</span>
        </div>
        <p className="font-bold text-sky-600">₹{booking.price_paid.toLocaleString("en-IN")}</p>
      </div>
    </div>
  )
}
