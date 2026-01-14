import mongoose from "mongoose";

const bookingAttemptSchema = new mongoose.Schema({
  flight_id: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
})
const bookingAttempt = mongoose.model("bookingAttempt", bookingAttemptSchema);
export default bookingAttempt