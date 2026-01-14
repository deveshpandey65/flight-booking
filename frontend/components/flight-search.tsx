"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Search, MapPin } from "lucide-react"
import { searchLocations } from "@/lib/api"

interface FlightSearchProps {
  onSearch: (departure: string, arrival: string) => void
}

export function FlightSearch({ onSearch }: FlightSearchProps) {
  const [departure, setDeparture] = useState("")
  const [arrival, setArrival] = useState("")

  const [depSuggestions, setDepSuggestions] = useState<string[]>([])
  const [arrSuggestions, setArrSuggestions] = useState<string[]>([])

  // 🔁 Debounce departure input
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (departure.trim()) {
        const data = await searchLocations(departure)
        setDepSuggestions(data)
      } else {
        setDepSuggestions([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [departure])

  // 🔁 Debounce arrival input
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (arrival.trim()) {
        const data = await searchLocations(arrival)
        setArrSuggestions(data)
      } else {
        setArrSuggestions([])
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [arrival])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(departure, arrival)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Search Flights</h2>

      <div className="flex flex-col md:flex-row gap-4">
        {/* FROM */}
        <div className="flex-1 relative">
          <label className="block text-sm font-medium text-gray-600 mb-1">From</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              placeholder="Departure city"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
            />
          </div>

          {depSuggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full bg-white border rounded-lg shadow">
              {depSuggestions.map((city) => (
                <li
                  key={city}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                  onClick={() => {
                    setDeparture(city)
                    setDepSuggestions([])
                  }}
                >
                  {city}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* TO */}
        <div className="flex-1 relative">
          <label className="block text-sm font-medium text-gray-600 mb-1">To</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              placeholder="Arrival city"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
            />
          </div>

          {arrSuggestions.length > 0 && (
            <ul className="absolute z-20 mt-1 w-full bg-white border rounded-lg shadow">
              {arrSuggestions.map((city) => (
                <li
                  key={city}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                  onClick={() => {
                    setArrival(city)
                    setArrSuggestions([])
                  }}
                >
                  {city}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* SEARCH */}
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full md:w-auto bg-sky-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-sky-700 transition-colors flex items-center justify-center gap-2"
          >
            <Search className="h-5 w-5" />
            Search
          </button>
        </div>
      </div>
    </form>
  )
}
