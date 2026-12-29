import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runClaudeAudit } from "@/lib/claude";
import { query, transaction } from "@/lib/db";
import { scrubPii, validateResumeLength, validateJdLength } from "@/lib/parser";
import { AuditReportSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  resume_text: z.string().min(50),
  jd_text: z.string().min(50),
  job_title: z.string().optional(),
  user_id: z.string().uuid().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.parse(body);

    // Validate lengths
    if (!validateResumeLength(parsed.resume_text)) {
      return NextResponse.json(
        { error: "Resume too long (max 25,000 characters)" },
        { status: 400 }
      );
    }

    if (!validateJdLength(parsed.jd_text)) {
      return NextResponse.json(
        { error: "Job description too long (max 10,000 characters)" },
        { status: 400 }
      );
    }

    // Scrub PII before storing
    const resumeScrubbed = scrubPii(parsed.resume_text);
    const jdScrubbed = scrubPii(parsed.jd_text);

    // Call Claude for audit
    const auditRaw = await runClaudeAudit(resumeScrubbed, jdScrubbed);

    // Parse and validate JSON
    let auditJson;
    try {
      auditJson = JSON.parse(auditRaw);
      AuditReportSchema.parse(auditJson); // Validate schema
    } catch (parseError) {
      console.error("JSON parse error:", parseError, "Raw:", auditRaw);
      return NextResponse.json(
        { error: "Failed to parse audit results" },
        { status: 500 }
      );
    }

    // Store in DB if user_id provided
    let jobRunId = null;
    if (parsed.user_id) {
      try {
        const result = await query(
          `INSERT INTO job_runs (user_id, job_title, jd_raw, resume_scrubbed, audit_json, status)
           VALUES ($1, $2, $3, $4, $5, 'audited')
           RETURNING id`,
          [
            parsed.user_id,
            parsed.job_title || "Untitled",
            jdScrubbed,
            resumeScrubbed,
            JSON.stringify(auditJson),
          ]
        );
        jobRunId = result.rows[0]?.id;
      } catch (dbError) {
        console.error("DB error:", dbError);
        // Don't fail the response, still return audit
      }
    }

    return NextResponse.json({
      success: true,
      job_run_id: jobRunId,
      audit: auditJson,
    });
  } catch (error) {
    console.error("Audit error:", error);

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
