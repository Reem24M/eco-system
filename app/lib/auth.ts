import { cookies } from "next/headers";
import jwt from 'jsonwebtoken'
// import Error from "next/error";

export async function GetUserId() {
    const Cookies = await cookies();
    const token = Cookies.get("token")?.value
    if (!token) {
        return null;
    }
    const secret = process.env.JWT_SECRET
    if (!secret) {
        throw new Error("JWT_SECRET is not defined");
    }
    try {
        const decoded = jwt.verify(token, secret)
        if (
            typeof decoded !== "object" ||
            decoded === null ||
            !("userId" in decoded) ||
            typeof decoded.userId !== "string"
        ) {
            return null;
        }

        return decoded.userId;
    } catch {
        return null;
    }
}