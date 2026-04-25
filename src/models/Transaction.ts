import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["deposit", "transfer"],
            required: true,
        },

        amount: {
            type: Number,
            required: true,
        },

        sender: {
            type: String,
        },

        receiver: {
            type: String,
        },
    },
    
 { timestamps: true }
);

export default mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);