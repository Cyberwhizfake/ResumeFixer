import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// Simple in-memory rate limiter (use Redis in production)
const rateLimitStore: { [key: string]: { count: number; resetTime: number } } =
  {};

function getRateLimitKey(identifier: string, action: string): string {
  return `${identifier}:${action}`;
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimitStore[key];

  if (!record || now > record.resetTime) {
    rateLimitStore[key] = { count: 1, resetTime: now + windowMs };
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

export function withRateLimit(
  handler: Function,
  maxRequests: number = 10,
  windowMs: number = 900000 // 15 minutes
) {
  return async (req: NextRequest) => {
    const identifier = req.headers.get("x-forwarded-for") || "unknown";
    const key = getRateLimitKey(identifier, req.nextUrl.pathname);

    if (!checkRateLimit(key, maxRequests, windowMs)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    return handler(req);
  };
}

export async function getUserFromRequest(
  req: NextRequest
): Promise<{ id: string } | null> {
  try {
    // Get user_id from token or session
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return null;
    }

    // In production, verify JWT here
    // For now, simplified approach
    return null;
  } catch {
    return null;
  }
}
