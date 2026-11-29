import { Logout } from "@/app/controllers/auth.controller";



export async function POST()
{
    return Logout()
}