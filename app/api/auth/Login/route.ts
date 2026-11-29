import { Login } from "@/app/controllers/auth.controller";


export async function POST(req:Request)
{
    return Login(req)
}