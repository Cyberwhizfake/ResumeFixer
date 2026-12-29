import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

export async function runClaudeJson<T>(params: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
}): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: params.model,
      max_tokens: params.maxTokens || 2000,
      temperature: 0.2, // Low temperature for consistent output
      system: params.system,
      messages: [{ role: "user", content: params.user }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from Claude");
    }
    return textBlock.text;
  } catch (error) {
    console.error("Claude API error:", error);
    throw error;
  }
}

export async function runClaudeAudit(resume: string, jd: string): Promise<string> {
  const system = `You are a strict technical recruiter and ATS auditor with 10+ years experience.
Your job is to compare a candidate's resume against a job description and identify gaps.

CRITICAL RULES:
- Never invent experience, degrees, tools, or metrics that aren't in the resume.
- Distinguish between verified matches, partial matches (needs proof), and missing requirements.
- Flag formatting or clarity risks that harm ATS parsing.
- Be harsh but fair—this is feedback that will help the candidate.
- Return ONLY valid JSON, no markdown or extra text.

Respond with ONLY a valid JSON object (no markdown, no explanation).`;

  const user = `<RESUME>
${resume}
</RESUME>

<JOB_DESCRIPTION>
${jd}
</JOB_DESCRIPTION>

Analyze this resume against the JD. Return a JSON object with:
- match_score (0-100)
- verified_matches (array of skills/experience the resume clearly demonstrates)
- partial_matches_needs_proof (array of claimed skills that need proof/metrics)
- missing_requirements (array of key JD requirements not found in resume)
- missing_skills (array of technical/soft skills the JD mentions)
- formatting_risks (array of formatting issues that break ATS parsing, max 5)
- summary (1-2 sentence honest assessment)`;

  return runClaudeJson({
    model: "claude-3-5-sonnet-20241022",
    system,
    user,
    maxTokens: 1500,
  });
}

export async function runClaudeRewrite(
  resume: string,
  jd: string,
  auditJson: string
): Promise<string> {
  const system = `You are a professional resume writer and interview coach.
Your job is to rewrite a resume and generate interview prep STRICTLY grounded in verified facts.

CRITICAL RULES:
- Use ONLY information from the resume. Never invent.
- Rewrite bullets using Action + Context + Measurable Outcome framework.
- Mark placeholders like [X% impact] where numbers are missing—NEVER guess.
- Write a compelling cover letter that sells the candidate authentically.
- Generate 8 behavioral + technical interview questions with STAR frameworks.
- Generate 2 smart questions the candidate can ask the recruiter.
- Return ONLY valid JSON, no markdown or extra text.

If a resume lacks details, acknowledge gaps honestly—don't fabricate.`;

  const user = `<RESUME>
${resume}
</RESUME>

<JOB_DESCRIPTION>
${jd}
</JOB_DESCRIPTION>

<AUDIT_RESULTS>
${auditJson}
</AUDIT_RESULTS>

Using ONLY the verified facts from the resume and audit, generate:

1. rewritten_bullets: array of objects with { role, original_hint, rewritten (Action+Context+Outcome), needs_metric_input (bool), metric_placeholder (optional) }
2. cover_letter: 3-paragraph cover letter tailored to the JD (authentic, not generic)
3. interview_prep: array of 8 objects with { question, type (behavioral/technical/role), star_outline }
4. questions_for_recruiter: array of 2-3 smart questions to ask

Return ONLY valid JSON (no markdown, no explanation).`;

  return runClaudeJson({
    model: "claude-3-5-sonnet-20241022",
    system,
    user,
    maxTokens: 3000,
  });
}
