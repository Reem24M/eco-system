import connectDB from '../lib/db'
import Order from '../models/order'
import User from '../models/user'
import { createPaymobIntention } from '../lib/paymob'
import Payment from '../models/payment'
export async function createPaymentIntention(req: Request, userId: string) {
    try {
        await connectDB()
        const order_id = await req.json()
        if (!order_id) {
            return Response.json(
                { message: "Order ID is required" },
                { status: 400 }
            );
        }
        const order = await Order.findOne({ _id: order_id, userId })

        if (!order) {
            return Response.json(
                { message: "Order not found" },
                { status: 404 }
            );
        }
        if (order.status === "paid") {
            return Response.json(
                { message: "order is already paid" },
                { status: 400 }
            );
        }
        const user = await User.findOne({ userId })
        if (!user) {
            return Response.json(
                { message: "User not found" },
                { status: 404 }
            );
        }
        const integrationId = Number(process.env.PAYMOB_INTEGRATION_ID_CARD)

        if (!Number.isInteger(integrationId) || integrationId <= 0) {
            throw new Error("Invalid Paymob Integration ID");
        }
        const address = order.shippingAddress;
        // 7. Create Paymob intention
        const intention = await createPaymobIntention({
            amount: Math.round(order.totalPrice * 100),
            currency: "EGP",
            paymentMethods: [integrationId] as unknown as [],

            items: order.items.map((item) => ({
                name: item.name,
                amount: Math.round(item.price * 100),
                description: item.name,
                quantity: item.quantity,
            })),

            billing_data: {
                first_name: address.firstName,
                last_name: address.lastName,
                email: user.email,
                phone_number: address.phone,
                apartment: address.apartment || "NA",
                floor: address.floor || "NA",
                street: address.street,
                building: address.building,
                city: address.city,
                country: address.country,
                state: address.state,
            },

            specialReference: order._id.toString(),
        });

        // 8. Save payment in database
        const payment = await Payment.create({
            order: order._id,
            amount: order.totalPrice,
            currency: "EGP",
            status: "pending",
            paymentMethod: "card",
            intentionId: intention.id,
        });

        // 9. Return checkout information
        return Response.json(
            {
                message: "Payment intention created successfully",
                payment,
                clientSecret: intention.client_secret,
                publicKey: process.env.PAYMOB_PUBLIC_KEY,
            },
            { status: 201 }
        );

    } catch (err) {
        return Response.json(
            { message: "Something went wrong" },
            { status: 500 }
        );

    }

}