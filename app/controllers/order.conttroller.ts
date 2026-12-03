
import connectDB from "../lib/db";
import Product from "../models/product";
import Order from "../models/order";
import mongoose from "mongoose";

export async function createOrder(request: Request, userId: string) {
  try {
    await connectDB();

    const body = await request.json();
    const { items, shippingAddress } = body;

    // Validate shipping address
    if (!shippingAddress || typeof shippingAddress !== "object") {
      return Response.json(
        { message: "Shipping address is required" },
        { status: 400 }
      );
    }

    const requiredAddressFields = [
      "firstName",
      "lastName",
      "phone",
      "street",
      "building",
      "city",
      "state",
      "country",
    ];

    const isValidAddress = requiredAddressFields.every(
      (field) =>
        typeof shippingAddress[field] === "string" &&
        shippingAddress[field].trim().length > 0
    );

    if (!isValidAddress) {
      return Response.json(
        { message: "Invalid shipping address" },
        { status: 400 }
      );
    }

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return Response.json(
        { message: "Items are required items" },
        { status: 400 }
      );
    }

    // Validate each item
    const isValidItems = items.every(
      (item: any) =>
        item.productId &&
        mongoose.Types.ObjectId.isValid(item.productId) &&
        typeof item.quantity === "number" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );

    if (!isValidItems) {
      return Response.json(
        { message: "Invalid items data" },
        { status: 400 }
      );
    }

    // Get product IDs
    const productIds = items.map((item: any) => item.productId);

    // Fetch products from DB
    const products = await Product.find({
      _id: { $in: productIds },
    });

    // Check if all products exist
    if (products.length !== new Set(productIds).size) {
      return Response.json(
        { message: "One or more products not found" ,products},
        { status: 404 }
      );
    }

    // Build order items and check stock
    const orderItems = items.map((item: any) => {
      const product = products.find(
        (product) => product._id.toString() === item.productId
      );

      if (product!.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${product!.name}`);
      }

      return {
        product: product!._id,
        name: product!.name,
        price: product!.price,
        quantity: item.quantity,
      };
    });

    // Calculate total price
    const totalPrice = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    // Create order
    const order = await Order.create({
      user: userId,
      items: orderItems,
      totalPrice,
      shippingAddress,
    });

    return Response.json(
      { message: "Order created successfully", order },
      { status: 201 }
    );

  } catch (error: any) {
    return Response.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function getMyOrders(userId: string) {
  try {

    await connectDB();
    const orders =await Order.find({ user: userId })

    if (orders.length === 0) {
      return Response.json(
        { message: "there is no orders for this user" },
        { status: 404 }
      );
    }
    return Response.json(
      { message: "the orders", orders },
      { status: 200 },
    )
  } catch (error) {
    return Response.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}