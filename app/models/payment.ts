import { models, Schema, model } from "mongoose"

const PaymentSchema = new Schema({
    order: {
        type: Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending"
    },
    paymentMethod: {
        type: String,
        required: true
    },
    transactionId: {
        type: String,
        default: null
    },
    intentionId: {
        type: String,
        default: null
    },
    currency: {
        type: String,
        default: "EGP"
    },
}, {
    timestamps: true,
})
const Payment = models.Payment || model("Payment", PaymentSchema)
export default Payment