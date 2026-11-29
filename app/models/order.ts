import { model, models, Schema } from "mongoose";


const orderItemSchema = new Schema({
    
    product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    name: {
        type: String,
        trim: true,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
})
const OrderSchema = new Schema({

    user:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    items:{
        type:[orderItemSchema],
        required:true
    },
    totalPrice:{
        type:Number,
        required:true,
        min:0
    },
    orderStatus:{
        type:String,
        enum:["pending", "processing", "shipped", "delivered", "cancelled"],
        default:"pending"
    },
    paymentStatus:{
        type:String,
        enum:["pending", "paid", "failed", "refunded"],
        default:"pending"
    }
},{
  timestamps: true,
})
const Order=models.Order || model("Order",OrderSchema)

export default Order