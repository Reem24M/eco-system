import { Schema, model, models } from "mongoose";



const UserSchema = new Schema({
    name: {
        type: String,
        required: true,
        tirm: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    }
    ,
    role: {
        type: String,
        enum: ["customer", "admin"],
        default: "customer",
    }
},
    {
        timestamps: true
    }
)
const User = models.User || model("User", UserSchema)

export default User