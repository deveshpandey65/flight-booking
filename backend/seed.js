import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/flightbooking"

const flightSchema = new mongoose.Schema({
  flight_id: { type: String, required: true, unique: true },
  airline: { type: String, required: true },
  departure_city: { type: String, required: true },
  arrival_city: { type: String, required: true },
  base_price: { type: Number, required: true },
  departure_time: { type: String, required: true },
  arrival_time: { type: String, required: true },
  duration: { type: String, required: true },
})

const walletSchema = new mongoose.Schema({
  balance: { type: Number, default: 50000 },
})

const Flight = mongoose.model("Flight", flightSchema)
const Wallet = mongoose.model("Wallet", walletSchema)

const flights = [
  {
    flight_id: "AI101",
    airline: "Air India",
    departure_city: "Mumbai",
    arrival_city: "Delhi",
    base_price: 2500,
    departure_time: "06:00",
    arrival_time: "08:15",
    duration: "2h 15m",
  },
  {
    flight_id: "AI102",
    airline: "Air India",
    departure_city: "Delhi",
    arrival_city: "Mumbai",
    base_price: 2450,
    departure_time: "09:30",
    arrival_time: "11:45",
    duration: "2h 15m",
  },
  {
    flight_id: "6E201",
    airline: "IndiGo",
    departure_city: "Bangalore",
    arrival_city: "Chennai",
    base_price: 2100,
    departure_time: "07:00",
    arrival_time: "08:00",
    duration: "1h 00m",
  },
  {
    flight_id: "6E202",
    airline: "IndiGo",
    departure_city: "Chennai",
    arrival_city: "Bangalore",
    base_price: 2150,
    departure_time: "10:30",
    arrival_time: "11:30",
    duration: "1h 00m",
  },
  {
    flight_id: "SG301",
    airline: "SpiceJet",
    departure_city: "Kolkata",
    arrival_city: "Mumbai",
    base_price: 2800,
    departure_time: "08:00",
    arrival_time: "10:45",
    duration: "2h 45m",
  },
  {
    flight_id: "SG302",
    airline: "SpiceJet",
    departure_city: "Mumbai",
    arrival_city: "Kolkata",
    base_price: 2750,
    departure_time: "14:00",
    arrival_time: "16:45",
    duration: "2h 45m",
  },
  {
    flight_id: "UK401",
    airline: "Vistara",
    departure_city: "Delhi",
    arrival_city: "Bangalore",
    base_price: 2900,
    departure_time: "11:00",
    arrival_time: "13:45",
    duration: "2h 45m",
  },
  {
    flight_id: "UK402",
    airline: "Vistara",
    departure_city: "Bangalore",
    arrival_city: "Delhi",
    base_price: 2950,
    departure_time: "16:00",
    arrival_time: "18:45",
    duration: "2h 45m",
  },
  {
    flight_id: "G8501",
    airline: "GoAir",
    departure_city: "Hyderabad",
    arrival_city: "Mumbai",
    base_price: 2200,
    departure_time: "05:30",
    arrival_time: "07:00",
    duration: "1h 30m",
  },
  {
    flight_id: "G8502",
    airline: "GoAir",
    departure_city: "Mumbai",
    arrival_city: "Hyderabad",
    base_price: 2250,
    departure_time: "19:00",
    arrival_time: "20:30",
    duration: "1h 30m",
  },
  {
    flight_id: "AI103",
    airline: "Air India",
    departure_city: "Delhi",
    arrival_city: "Kolkata",
    base_price: 2600,
    departure_time: "12:00",
    arrival_time: "14:15",
    duration: "2h 15m",
  },
  {
    flight_id: "6E203",
    airline: "IndiGo",
    departure_city: "Pune",
    arrival_city: "Delhi",
    base_price: 2350,
    departure_time: "08:30",
    arrival_time: "10:45",
    duration: "2h 15m",
  },
  {
    flight_id: "SG303",
    airline: "SpiceJet",
    departure_city: "Jaipur",
    arrival_city: "Mumbai",
    base_price: 2400,
    departure_time: "15:00",
    arrival_time: "16:45",
    duration: "1h 45m",
  },
  {
    flight_id: "UK403",
    airline: "Vistara",
    departure_city: "Chennai",
    arrival_city: "Delhi",
    base_price: 3000,
    departure_time: "06:30",
    arrival_time: "09:15",
    duration: "2h 45m",
  },
  {
    flight_id: "G8503",
    airline: "GoAir",
    departure_city: "Ahmedabad",
    arrival_city: "Bangalore",
    base_price: 2550,
    departure_time: "13:00",
    arrival_time: "15:00",
    duration: "2h 00m",
  },
]

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log("Connected to MongoDB")

    // Clear existing data
    await Flight.deleteMany({})
    await Wallet.deleteMany({})

    // Seed flights
    await Flight.insertMany(flights)
    console.log(`Seeded ${flights.length} flights`)

    // Create wallet with default balance
    await Wallet.create({ balance: 50000 })
    console.log("Created wallet with ₹50,000 balance")

    console.log("Seeding complete!")
    process.exit(0)
  } catch (error) {
    console.error("Seeding error:", error)
    process.exit(1)
  }
}

seed()
