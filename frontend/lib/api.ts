const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export interface Flight {
  _id: string
  flight_id: string
  airline: string
  departure_city: string
  arrival_city: string
  base_price: number
  current_price: number
  surge_active: boolean
  attempt_count: number
  departure_time: string
  arrival_time: string
  duration: string
}

export interface Booking {
  _id: string
  pnr: string
  flight_id: string
  airline: string
  departure_city: string
  arrival_city: string
  passenger_name: string
  price_paid: number
  booking_date: string
  departure_time: string
  arrival_time: string
}

export async function searchFlights(departure?: string, arrival?: string): Promise<Flight[]> {
  const params = new URLSearchParams()
  if (departure) params.append("departure_city", departure)
  if (arrival) params.append("arrival_city", arrival)

  const res = await fetch(`${API_URL}/flights?${params.toString()}`)
  if (!res.ok) throw new Error("Failed to fetch flights")
  return res.json()
}

export async function recordBookingAttempt(flightId: string): Promise<Flight> {
  const res = await fetch(`${API_URL}/flights/${flightId}/attempt`, { method: "POST" })
  if (!res.ok) throw new Error("Failed to record attempt")
  return res.json()
}

export async function getWallet(): Promise<{ balance: number }> {
  const res = await fetch(`${API_URL}/wallet`)
  if (!res.ok) throw new Error("Failed to fetch wallet")
  return res.json()
}

export async function resetWallet(): Promise<{ balance: number }> {
  const res = await fetch(`${API_URL}/wallet/reset`, { method: "POST" })
  if (!res.ok) throw new Error("Failed to reset wallet")
  return res.json()
}

export async function createBooking(
  flightId: string,
  passengerName: string,
): Promise<{ booking: Booking; wallet_balance: number }> {
  const res = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ flight_id: flightId, passenger_name: passengerName }),
  })
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || "Failed to create booking")
  }
  return res.json()
}

export async function getBookings(): Promise<Booking[]> {
  const res = await fetch(`${API_URL}/bookings`)
  if (!res.ok) throw new Error("Failed to fetch bookings")
  return res.json()
}

export function getTicketUrl(pnr: string): string {
  return `${API_URL}/bookings/${pnr}/ticket`
}
// lib/api.ts
export async function searchLocations(query: string): Promise<string[]> {
  if (!query) return []

  const res = await fetch(
    `${API_URL}/locations?query=${encodeURIComponent(query)}`
  )

  if (!res.ok) {
    throw new Error("Failed to fetch locations")
  }

  return res.json()
}
