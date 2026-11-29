import { Login } from "@/app/controllers/auth.controller";


export async function Post(req:Request)
{
    return Login(req)
}