import { NextRequest, NextResponse } from "next/server";
import { Document, Packer, Paragraph, TextRun, UnorderedList, ListItem } from "docx";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { job_run_id, user_id } = body;

    if (!job_run_id || !user_id) {
      return NextResponse.json(
        { error: "Missing job_run_id or user_id" },
        { status: 400 }
      );
    }

    // Fetch job run
    const result = await query(
      "SELECT pack_json, job_title FROM job_runs WHERE id = $1 AND user_id = $2",
      [job_run_id, user_id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Job run not found" }, { status: 404 });
    }

    const { pack_json, job_title } = result.rows[0];

    if (!pack_json) {
      return NextResponse.json({ error: "Pack not generated yet" }, { status: 400 });
    }

    const pack = pack_json;

    // Build DOCX document
    const doc = new Document({
      sections: [
        {
          children: [
            // Header
            new Paragraph({
              text: `Resume for: ${job_title}`,
              heading: "Heading1",
              spacing: { after: 200 },
            }),

            // Match Score
            new Paragraph({
              text: `Match Score: ${pack.summary}`,
              spacing: { after: 400 },
            }),

            // Rewritten Bullets
            new Paragraph({
              text: "Rewritten Experience Bullets",
              heading: "Heading2",
              spacing: { after: 200 },
            }),

            ...pack.rewritten_bullets.flatMap((bullet: any) => [
              new Paragraph({
                text: bullet.role,
                bold: true,
                spacing: { before: 100, after: 50 },
              }),
              new Paragraph({
                text: `Original hint: ${bullet.original_hint}`,
                italics: true,
                spacing: { after: 50 },
              }),
              new Paragraph({
                text: `Rewritten: ${bullet.rewritten}`,
                spacing: { after: 100 },
              }),
              ...(bullet.needs_metric_input
                ? [
                    new Paragraph({
                      text: `⚠️ Needs metric input: ${bullet.metric_placeholder || "[metric]"}`,
                      italics: true,
                      color: "ff0000",
                      spacing: { after: 100 },
                    }),
                  ]
                : []),
            ]),

            // Cover Letter
            new Paragraph({
              text: "Cover Letter",
              heading: "Heading2",
              spacing: { before: 400, after: 200 },
            }),

            new Paragraph({
              text: pack.cover_letter,
              spacing: { after: 400 },
            }),

            // Interview Prep
            new Paragraph({
              text: "Interview Preparation",
              heading: "Heading2",
              spacing: { before: 400, after: 200 },
            }),

            ...pack.interview_prep.flatMap((q: any) => [
              new Paragraph({
                text: `Q: ${q.question}`,
                bold: true,
                spacing: { before: 100, after: 50 },
              }),
              new Paragraph({
                text: `Type: ${q.type}`,
                italics: true,
                spacing: { after: 50 },
              }),
              new Paragraph({
                text: `STAR Outline:\n${q.star_outline}`,
                spacing: { after: 150 },
              }),
            ]),

            // Questions for Recruiter
            new Paragraph({
              text: "Questions to Ask the Recruiter",
              heading: "Heading2",
              spacing: { before: 400, after: 200 },
            }),

            new UnorderedList({
              children: pack.questions_for_recruiter.map((q: string) =>
                new ListItem({
                  children: [
                    new Paragraph({
                      text: q,
                    }),
                  ],
                })
              ),
            }),
          ],
        },
      ],
    });

    // Generate DOCX buffer
    const buffer = await Packer.toBuffer(doc);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${job_title}_resume_pack.docx"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export document" },
      { status: 500 }
    );
  }
}
