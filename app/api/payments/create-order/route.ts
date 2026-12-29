import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "",
  key_secret: process.env.RAZORPAY_SECRET || "",
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { user_id, credits, job_run_id } = body;

    if (!user_id || !credits) {
      return NextResponse.json(
        { error: "Missing user_id or credits" },
        { status: 400 }
      );
    }

    // Amount in paise (₹149 = 14900 paise)
    const amountPaise = credits * 14900;

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      notes: {
        user_id,
        credits: credits.toString(),
        job_run_id,
      },
    });

    return NextResponse.json({
      order_id: order.id,
      razorpay_key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
