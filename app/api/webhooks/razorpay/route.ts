import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import crypto from "crypto";

const RAZORPAY_SECRET = process.env.RAZORPAY_SECRET || "";

interface RazorpayEvent {
  event: string;
  payload: {
    payment: {
      entity: {
        id: string;
        amount: number;
        status: string;
      };
    };
    order: {
      entity: {
        id: string;
        notes?: {
          user_id?: string;
          credits?: string;
        };
      };
    };
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    // Verify webhook signature
    const hash = crypto
      .createHmac("sha256", RAZORPAY_SECRET)
      .update(body)
      .digest("hex");

    if (hash !== signature) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 401 }
      );
    }

    const event: RazorpayEvent = JSON.parse(body);

    if (event.event === "payment.authorized" || event.event === "payment.failed") {
      const paymentId = event.payload.payment.entity.id;
      const amount = event.payload.payment.entity.amount;
      const orderId = event.payload.order.entity.id;
      const userId = event.payload.order.entity.notes?.user_id;
      const creditsString = event.payload.order.entity.notes?.credits;
      const credits = creditsString ? parseInt(creditsString, 10) : 0;
      const isSuccess = event.payload.payment.entity.status === "authorized";

      if (!userId || credits === 0) {
        console.error("Missing user_id or credits in webhook");
        return NextResponse.json(
          { error: "Missing metadata" },
          { status: 400 }
        );
      }

      // Idempotent: check if payment already processed
      const existingPayment = await query(
        "SELECT id, status FROM payments WHERE razorpay_payment_id = $1",
        [paymentId]
      );

      if (existingPayment.rows.length > 0) {
        console.log("Payment already processed:", paymentId);
        return NextResponse.json({ success: true, idempotent: true });
      }

      // Insert payment record
      await query(
        `INSERT INTO payments (user_id, razorpay_payment_id, razorpay_order_id, amount_paise, credits_added, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          paymentId,
          orderId,
          amount,
          credits,
          isSuccess ? "completed" : "failed",
        ]
      );

      // Add credits if successful
      if (isSuccess) {
        await query(
          `UPDATE users SET credits = credits + $1 WHERE id = $2`,
          [credits, userId]
        );

        // Log to ledger
        await query(
          `INSERT INTO credit_ledger (user_id, delta, reason)
           VALUES ($1, $2, $3)`,
          [userId, credits, `Payment received: ${paymentId}`]
        );
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
