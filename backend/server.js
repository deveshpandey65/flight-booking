import express from "express"
import cors from "cors"
import mongoose from "mongoose"
import PDFDocument from "pdfkit"

import Flight from "./schema/flightSchema.js";
import BookingAttempt from "./schema/bookingAttemptSchema.js";
import Wallet from "./schema/walletSchema.js";
import Booking from "./schema/bookingSchema.js";

const app = express()
app.use(cors())
app.use(express.json())

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/flightbooking"
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err))



// Helper: Calculate surge price
async function calculatePrice(flight) {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)

  // Clean up old attempts (older than 10 minutes)
  await BookingAttempt.deleteMany({ flight_id: flight.flight_id, timestamp: { $lt: tenMinutesAgo } })

  // Count recent attempts (within 5 minutes)
  const recentAttempts = await BookingAttempt.countDocuments({
    flight_id: flight.flight_id,
    timestamp: { $gte: fiveMinutesAgo },
  })
  const surgeActive = recentAttempts >= 3
  const currentPrice = surgeActive ? Math.round(flight.base_price * 1.1) : flight.base_price

  return { currentPrice, surgeActive, attemptCount: recentAttempts }
}

// Helper: Get or create wallet
async function getWallet() {
  let wallet = await Wallet.findOne()
  if (!wallet) {
    wallet = await Wallet.create({ balance: 50000 })
  }
  return wallet
}

// Helper: Generate PNR
function generatePNR() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let pnr = ""
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return pnr
}

// Routes

// GET /api/flights - Search flights
app.get("/api/flights", async (req, res) => {
  try {
    const { departure_city, arrival_city } = req.query
    const query = {}

    if (departure_city) query.departure_city = new RegExp(departure_city, "i")
    if (arrival_city) query.arrival_city = new RegExp(arrival_city, "i")

    const flights = await Flight.find(query).limit(10)

    const flightsWithPricing = await Promise.all(
      flights.map(async (flight) => {
        const { currentPrice, surgeActive, attemptCount } = await calculatePrice(flight)
        return {
          ...flight.toObject(),
          current_price: currentPrice,
          surge_active: surgeActive,
          attempt_count: attemptCount,
        }
      }),
    )

    res.json(flightsWithPricing)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/flights/:id - Get single flight
app.get("/api/flights/:id", async (req, res) => {
  try {
    const flight = await Flight.findOne({ flight_id: req.params.id })
    if (!flight) return res.status(404).json({ error: "Flight not found" })

    const { currentPrice, surgeActive, attemptCount } = await calculatePrice(flight)
    res.json({
      ...flight.toObject(),
      current_price: currentPrice,
      surge_active: surgeActive,
      attempt_count: attemptCount,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/flights/:id/attempt - Record booking attempt (triggers surge pricing)
app.post("/api/flights/:id/attempt", async (req, res) => {
  try {
    const flight = await Flight.findOne({ flight_id: req.params.id })
    if (!flight) return res.status(404).json({ error: "Flight not found" })
      console.log('attempt')
    await BookingAttempt.create({ flight_id: req.params.id })
    const { currentPrice, surgeActive, attemptCount } = await calculatePrice(flight)

    res.json({
      ...flight.toObject(),
      current_price: currentPrice,
      surge_active: surgeActive,
      attempt_count: attemptCount,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/wallet - Get wallet balance
app.get("/api/wallet", async (req, res) => {
  try {
    const wallet = await getWallet()
    res.json({ balance: wallet.balance })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/wallet/reset - Reset wallet
app.post("/api/wallet/reset", async (req, res) => {
  try {
    const wallet = await getWallet()
    wallet.balance = 50000
    await wallet.save()
    res.json({ balance: wallet.balance })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/bookings - Get all bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ booking_date: -1 })
    res.json(bookings)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST /api/bookings - Create booking
app.post("/api/bookings", async (req, res) => {
  try {
    const { flight_id, passenger_name } = req.body

    if (!flight_id || !passenger_name) {
      return res.status(400).json({ error: "Flight ID and passenger name are required" })
    }

    const flight = await Flight.findOne({ flight_id })
    if (!flight) return res.status(404).json({ error: "Flight not found" })

    const { currentPrice } = await calculatePrice(flight)

    const wallet = await getWallet()
    if (wallet.balance < currentPrice) {
      return res.status(400).json({ error: "Insufficient wallet balance" })
    }

    wallet.balance -= currentPrice
    await wallet.save()

    const booking = await Booking.create({
      pnr: generatePNR(),
      flight_id: flight.flight_id,
      airline: flight.airline,
      departure_city: flight.departure_city,
      arrival_city: flight.arrival_city,
      passenger_name,
      price_paid: currentPrice,
      departure_time: flight.departure_time,
      arrival_time: flight.arrival_time,
    })

    // Clear booking attempts for this flight after successful booking
    await BookingAttempt.deleteMany({ flight_id })

    res.status(201).json({ booking, wallet_balance: wallet.balance })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/bookings/:id/ticket - Download PDF ticket
app.get("/api/bookings/:id/ticket", async (req, res) => {
  try {
    const booking = await Booking.findOne({ pnr: req.params.id })
    if (!booking) return res.status(404).json({ error: "Booking not found" })

    const doc = new PDFDocument({ size: "A4", margin: 50 })

    res.setHeader("Content-Type", "application/pdf")
    res.setHeader("Content-Disposition", `attachment; filename=ticket-${booking.pnr}.pdf`)

    doc.pipe(res)

    // Header
    doc.fontSize(24).font("Helvetica-Bold").text("FLIGHT TICKET", { align: "center" })
    doc.moveDown()
    doc.fontSize(12).font("Helvetica").text("E-Ticket / Boarding Pass", { align: "center" })
    doc.moveDown(2)

    // Divider
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke()
    doc.moveDown()

    // PNR
    doc.fontSize(14).font("Helvetica-Bold").text("PNR: ", { continued: true })
    doc.fontSize(14).font("Helvetica").text(booking.pnr)
    doc.moveDown()

    // Passenger
    doc.fontSize(12).font("Helvetica-Bold").text("Passenger Name: ", { continued: true })
    doc.font("Helvetica").text(booking.passenger_name.toUpperCase())
    doc.moveDown()

    // Flight Details
    doc.font("Helvetica-Bold").text("Flight Details:", { underline: true })
    doc.moveDown(0.5)
    doc
      .font("Helvetica")
      .text(`Airline: ${booking.airline}`)
      .text(`Flight ID: ${booking.flight_id}`)
      .text(`Route: ${booking.departure_city} → ${booking.arrival_city}`)
      .text(`Departure: ${booking.departure_time}`)
      .text(`Arrival: ${booking.arrival_time}`)
    doc.moveDown()

    // Payment
    doc.font("Helvetica-Bold").text("Payment Details:", { underline: true })
    doc.moveDown(0.5)
    doc
      .font("Helvetica")
      .text(`Amount Paid: ₹${booking.price_paid.toLocaleString("en-IN")}`)
      .text(`Booking Date: ${new Date(booking.booking_date).toLocaleString("en-IN")}`)
    doc.moveDown(2)

    // Footer
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke()
    doc.moveDown()
    doc
      .fontSize(10)
      .font("Helvetica-Oblique")
      .text("Thank you for booking with us!", { align: "center" })
      .text("Please arrive at the airport 2 hours before departure.", { align: "center" })

    doc.end()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET /api/locations - Autocomplete locations
app.get("/api/locations", async (req, res) => {
  try {
    const { query } = req.query

    if (!query || query.trim().length < 1) {
      return res.json([])
    }

    const regex = new RegExp(query, "i")

    const locations = await Flight.aggregate([
      {
        $match: {
          $or: [
            { departure_city: regex },
            { arrival_city: regex },
          ],
        },
      },
      {
        $project: {
          cities: ["$departure_city", "$arrival_city"],
        },
      },
      { $unwind: "$cities" },
      {
        $match: {
          cities: regex,
        },
      },
      {
        $group: {
          _id: "$cities",
        },
      },
      {
        $limit: 8, // limit suggestions
      },
    ])

    const cityList = locations.map((loc) => loc._id)

    res.json(cityList)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
