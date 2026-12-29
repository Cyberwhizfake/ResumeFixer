import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runClaudeRewrite } from "@/lib/claude";
import { query, transaction } from "@/lib/db";
import { PackSchema, AuditReportSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  user_id: z.string().uuid(),
  job_run_id: z.string().uuid(),
  resume_text: z.string().min(50),
  jd_text: z.string().min(50),
  audit_json: z.string(), // JSON string from audit
});

async function checkAndDeductCredits(
  userId: string,
  jobRunId: string,
  creditsNeeded: number = 1
): Promise<boolean> {
  return transaction(async (client) => {
    // Check current credits
    const userResult = await client.query(
      "SELECT credits FROM users WHERE id = $1",
      [userId]
    );

    if (userResult.rows.length === 0 || userResult.rows[0].credits < creditsNeeded) {
      return false; // Not enough credits
    }

    // Deduct credits
    await client.query(
      "UPDATE users SET credits = credits - $1 WHERE id = $2",
      [creditsNeeded, userId]
    );

    // Log to ledger
    await client.query(
      `INSERT INTO credit_ledger (user_id, delta, reason, job_run_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, -creditsNeeded, "Rewrite pack unlock", jobRunId]
    );

    return true;
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.parse(body);

    // Check credits
    const hasCredits = await checkAndDeductCredits(parsed.user_id, parsed.job_run_id, 1);
    if (!hasCredits) {
      return NextResponse.json(
        { error: "Insufficient credits. Please purchase more." },
        { status: 402 }
      );
    }

    // Parse audit JSON
    let auditJson;
    try {
      auditJson = JSON.parse(parsed.audit_json);
      AuditReportSchema.parse(auditJson);
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid audit data" },
        { status: 400 }
      );
    }

    // Call Claude for rewrite
    const packRaw = await runClaudeRewrite(
      parsed.resume_text,
      parsed.jd_text,
      parsed.audit_json
    );

    // Parse and validate
    let packJson;
    try {
      packJson = JSON.parse(packRaw);
      // Add timestamp
      packJson.generated_at = new Date().toISOString();
      PackSchema.parse(packJson);
    } catch (parseError) {
      console.error("Pack parse error:", parseError, "Raw:", packRaw);
      return NextResponse.json(
        { error: "Failed to parse rewrite results" },
        { status: 500 }
      );
    }

    // Update job_run with pack
    await query(
      `UPDATE job_runs
       SET pack_json = $1, status = 'unlocked', updated_at = NOW()
       WHERE id = $2 AND user_id = $3`,
      [JSON.stringify(packJson), parsed.job_run_id, parsed.user_id]
    );

    return NextResponse.json({
      success: true,
      pack: packJson,
    });
  } catch (error) {
    console.error("Rewrite error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.errors },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
