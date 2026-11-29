    import { Register } from "@/app/controllers/auth.controller";


    export async function POST(req:Request)
    {
        return Register(req)
    }