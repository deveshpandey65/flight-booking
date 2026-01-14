"use client"

import { Plane, Clock, TrendingUp } from "lucide-react"
import type { Flight } from "@/lib/api"

interface FlightCardProps {
  flight: Flight
  onBook: (flight: Flight) => void
}

export function FlightCard({ flight, onBook }: FlightCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-sm font-medium text-sky-600">{flight.airline}</span>
          <p className="text-xs text-gray-500">{flight.flight_id}</p>
        </div>
        {flight.surge_active && (
          <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-1 rounded-full text-xs font-medium">
            <TrendingUp className="h-3 w-3" />
            Surge +10%
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-800">{flight.departure_time}</p>
          <p className="text-sm text-gray-600">{flight.departure_city}</p>
        </div>

        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
          <Plane className="h-5 w-5 text-sky-600" />
          <div className="flex-1 border-t-2 border-dashed border-gray-300"></div>
        </div>

        <div className="text-center">
          <p className="text-2xl font-bold text-gray-800">{flight.arrival_time}</p>
          <p className="text-sm text-gray-600">{flight.arrival_city}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-gray-500 text-sm">
          <Clock className="h-4 w-4" />
          <span>{flight.duration}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            {flight.surge_active && (
              <p className="text-xs text-gray-400 line-through">₹{flight.base_price.toLocaleString("en-IN")}</p>
            )}
            <p className="text-xl font-bold text-sky-600">₹{flight.current_price.toLocaleString("en-IN")}</p>
          </div>
          <button
            onClick={() => onBook(flight)}
            className="bg-sky-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-sky-700 transition-colors"
          >
            Book
          </button>
        </div>
      </div>
    </div>
  )
}
