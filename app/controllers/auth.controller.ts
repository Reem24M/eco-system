import connectDB from "../lib/db";
import User from "../models/user";
import bcrypt from 'bcrypt'

export async function Register(req: Request) {
    try {

        const body = await req.json()
        const { name, email, password } = body;
        if (!name || !email || !password) {
            return Response.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        await connectDB()

        const exitemail = await User.findOne({ email })
        if (exitemail) {
            return Response.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }
        const hashpass = await bcrypt.hash(password, 10)
        const user = await User.create({
            name,
            email,
            password: hashpass,
        })
        return Response.json(
            {
                message: "User registered successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        return Response.json(
            { message: "Something went wrong",error },
            { status: 500 }
        );

    }
}
export async function Login(req: Request) {
    connectDB()

}
