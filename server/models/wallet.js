import mongoose from "mongoose";

const transaction_schema = new mongoose.Schema({
    owner: { type: String, required: true },
    date_time: { type: Date, required: true, default: new Date() },
    amount: { type: Number, required: true },
    method: { type: String, enum:["Card", "Wallet"], required: true },
    transaction_type: { type: String, enum:["Event Registration Refund", "Event Registration Payment"], required: true },
    event_type: { type: String, enum:["Trip", "Workshop"], required: true },
    event_name: { type: String, required: true },
    event_id: { type: String, required: true },
    session: { type: String, default: ""},
    pending: { type: Boolean, required: true, default: true }
});

const wallet_schema = new mongoose.Schema({
    owner: { type: String, required: true, unique: true },
    balance: { type: Number, required: true, default: 0 },
    transaction_history: { type: [transaction_schema], default: [] }
});

export const Wallet = mongoose.model("Wallet", wallet_schema);
export const Transaction = mongoose.model("Transaction", transaction_schema);