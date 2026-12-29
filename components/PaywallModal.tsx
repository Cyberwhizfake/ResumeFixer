'use client';

import React, { useState } from 'react';
import { AlertCircle, Zap } from 'lucide-react';

interface AuditReport {
  match_score: number;
  verified_matches: string[];
  partial_matches_needs_proof: string[];
  missing_requirements: string[];
  missing_skills: string[];
  formatting_risks: string[];
  summary: string;
}

interface Pack {
  summary: string;
  rewritten_bullets: Array<{
    role: string;
    original_hint: string;
    rewritten: string;
    needs_metric_input: boolean;
    metric_placeholder?: string;
  }>;
  cover_letter: string;
  interview_prep: Array<{
    question: string;
    type: string;
    star_outline: string;
  }>;
  questions_for_recruiter: string[];
  generated_at: string;
}

export function PaywallModal({
  audit,
  jobRunId,
  resumeText,
  jdText,
  onUnlock,
}: {
  audit: AuditReport;
  jobRunId: string;
  resumeText: string;
  jdText: string;
  onUnlock: (pack: Pack) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUnlock() {
    setError('');
    setLoading(true);

    try {
      // First, initiate payment via Razorpay
      const paymentRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: localStorage.getItem('user_id'),
          credits: 1,
          job_run_id: jobRunId,
        }),
      });

      if (!paymentRes.ok) {
        const data = await paymentRes.json();
        throw new Error(data.error || 'Payment setup failed');
      }

      const { order_id, razorpay_key } = await paymentRes.json();

      // Open Razorpay modal
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        const options = {
          key: razorpay_key,
          order_id,
          handler: async (response: any) => {
            // After payment success, call rewrite API
            try {
              const rewriteRes = await fetch('/api/rewrite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  user_id: localStorage.getItem('user_id'),
                  job_run_id: jobRunId,
                  resume_text: resumeText,
                  jd_text: jdText,
                  audit_json: JSON.stringify(audit),
                }),
              });

              if (!rewriteRes.ok) {
                const data = await rewriteRes.json();
                throw new Error(data.error || 'Rewrite failed');
              }

              const { pack } = await rewriteRes.json();
              onUnlock(pack);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
              setLoading(false);
            }
          },
          prefill: {
            email: localStorage.getItem('email') || '',
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      };
      document.body.appendChild(script);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-8">
        <div className="text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Zap className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Unlock Full Pack</h3>
          <p className="text-gray-600 mb-6">
            Get ATS-optimized resume bullets, tailored cover letter, and 8 interview questions.
          </p>

          {/* Features */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left space-y-2">
            <div className="flex items-start gap-3">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span className="text-sm text-gray-700">Rewritten experience bullets (Action + Context + Outcome)</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span className="text-sm text-gray-700">Tailored cover letter (3 paragraphs)</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span className="text-sm text-gray-700">8 interview questions + STAR frameworks</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-green-600 font-bold mt-0.5">✓</span>
              <span className="text-sm text-gray-700">Export as DOCX/PDF</span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="mb-6">
            <p className="text-3xl font-bold text-gray-900">₹149</p>
            <p className="text-sm text-gray-600 mt-1">One-time purchase</p>
          </div>

          <button
            onClick={handleUnlock}
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Processing...' : 'Pay & Unlock'}
          </button>

          <p className="text-xs text-gray-500 mt-4">
            💳 Secure payment powered by Razorpay. No spam.
          </p>
        </div>
      </div>
    </div>
  );
}
