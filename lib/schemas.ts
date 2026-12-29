import { z } from "zod";

// Audit Report Schema
export const AuditReportSchema = z.object({
  match_score: z.number().min(0).max(100),
  verified_matches: z.array(z.string()),
  partial_matches_needs_proof: z.array(z.string()),
  missing_requirements: z.array(z.string()),
  missing_skills: z.array(z.string()),
  formatting_risks: z.array(z.string()).max(5),
  summary: z.string(),
});

export type AuditReport = z.infer<typeof AuditReportSchema>;

// Rewritten Bullet Schema
export const RewrittenBulletSchema = z.object({
  role: z.string(),
  original_hint: z.string(),
  rewritten: z.string(),
  needs_metric_input: z.boolean(),
  metric_placeholder: z.string().optional(),
});

export type RewrittenBullet = z.infer<typeof RewrittenBulletSchema>;

// Interview Question Schema
export const InterviewQuestionSchema = z.object({
  question: z.string(),
  type: z.enum(["behavioral", "technical", "role"]),
  star_outline: z.string(),
});

export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>;

// Full Pack Schema (Rewrite + Cover + Interview)
export const PackSchema = z.object({
  summary: z.string(),
  rewritten_bullets: z.array(RewrittenBulletSchema),
  cover_letter: z.string(),
  interview_prep: z.array(InterviewQuestionSchema),
  questions_for_recruiter: z.array(z.string()).max(3),
  generated_at: z.string().datetime(),
});

export type Pack = z.infer<typeof PackSchema>;

// User Schema
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  credits: z.number().min(0),
  created_at: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;

// Job Run Schema
export const JobRunSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  job_title: z.string(),
  jd_raw: z.string(),
  resume_scrubbed: z.string(),
  audit_json: AuditReportSchema.optional(),
  pack_json: PackSchema.optional(),
  status: z.enum(["draft", "audited", "unlocked", "failed"]),
  created_at: z.string().datetime(),
});

export type JobRun = z.infer<typeof JobRunSchema>;
