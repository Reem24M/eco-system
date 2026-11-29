import { createOrder } from "@/app/controllers/order.conttroller";


export async function POST(req:Request)
{
    return createOrder(req)
}