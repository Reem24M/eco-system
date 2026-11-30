import { createOrder, getMyOrders } from "@/app/controllers/order.conttroller";
import { GetUserId } from "@/app/lib/auth";

export async function POST(req:Request)
{
    const userId=await GetUserId();

     if (!userId) {
    return Response.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }
    return createOrder(req,userId);
}
export async function GET()
{
    const userId=await GetUserId()
     if (!userId) {
    return Response.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }
    return getMyOrders(userId);
}