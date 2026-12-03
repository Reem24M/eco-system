import connectDB from "../lib/db";
import User from "../models/user";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { cookies } from "next/headers";

export async function Register(req: Request) {
    try {

        const body = await req.json()
        const { name, email, password ,phone} = body;
        if (!name || !email || !password || !phone) {
            return Response.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        await connectDB()
         const Email = email.trim().toLowerCase()
        const exitemail = await User.findOne({ email: Email })
        if (exitemail) {
            return Response.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }
        const hashpass = await bcrypt.hash(password, 10)
        const user = await User.create({
            name,
            email: Email,
            password: hashpass,
            phone
        })
        return Response.json(
            {
                message: "User registered successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone
                },
            },
            { status: 201 }
        );
    } catch (error) {
        return Response.json(
            { message: "Something went wrong" },
            { status: 500 }
        );

    }
}
export async function Login(req: Request) {
    try {

        await connectDB()

        const body = await req.json()
        const { email, password } = body

        if (!email || !password) {
            return Response.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        const user = await User.findOne({ email })
        if (!user) {
            return Response.json(
                { message: "user not found" },
                { status: 401 }
            );
        }
        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return Response.json(
                { message: "Invalid email or password" },
                { status: 401 }
            );
        }
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET!,
            { expiresIn: "7d" }
        );

        const cookieStore = await cookies()

        cookieStore.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
        });
        return Response.json(
            {
                message: "Login successful",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        return Response.json(
            { message: "Something went wrong" },
            { status: 500 }
        );
    }
}
export async function Logout()
{
    const cookieStore= await cookies()
    cookieStore.delete("token")
     return Response.json(
    { message: "Logged out successfully" },
    { status: 200 }
  );
}