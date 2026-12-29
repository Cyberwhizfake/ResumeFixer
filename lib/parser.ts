// PII Scrubbing utility
export function scrubPii(text: string): string {
  if (!text) return "";

  return text
    // Email addresses
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED_EMAIL]")
    // Phone numbers (various formats)
    .replace(/(\+?\d[\d\s\-()]{7,}\d)/g, "[REDACTED_PHONE]")
    // Government IDs (PAN, AADHAAR, SSN, etc.)
    .replace(/\b(PAN|AADHAAR|SSN|PASSPORT)\b[:\s-]*[A-Z0-9]{8,}/gi, "[REDACTED_ID]")
    // Credit card-like numbers
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[REDACTED_CC]")
    // LinkedIn URLs
    .replace(/https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9-]+/gi, "[REDACTED_LINKEDIN]");
}

// Validate resume text length
export function validateResumeLength(text: string): boolean {
  const maxLength = 25000; // characters
  return text.length > 0 && text.length <= maxLength;
}

// Validate JD text length
export function validateJdLength(text: string): boolean {
  const maxLength = 10000; // characters
  return text.length > 0 && text.length <= maxLength;
}

// Extract text from PDF (basic)
export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const pdfParse = require("pdf-parse");
  try {
    const data = await pdfParse(buffer);
    return data.text || "";
  } catch (error) {
    console.error("PDF parsing error:", error);
    throw new Error("Failed to parse PDF");
  }
}

// Extract text from DOCX (basic)
export async function extractTextFromDocx(buffer: Buffer): Promise<string> {
  const mammoth = require("mammoth");
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || "";
  } catch (error) {
    console.error("DOCX parsing error:", error);
    throw new Error("Failed to parse DOCX");
  }
}
