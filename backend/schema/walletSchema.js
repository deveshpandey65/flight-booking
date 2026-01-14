import mongoose from "mongoose";

const walletSchema = new mongoose.Schema({
  balance: { type: Number, default: 50000 },
})
const wallet = mongoose.model("wallet", walletSchema);
export default wallet