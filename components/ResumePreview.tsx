'use client';

import React, { useState } from 'react';
import { Copy, Download, Eye, EyeOff } from 'lucide-react';

interface RewrittenBullet {
  role: string;
  original_hint: string;
  rewritten: string;
  needs_metric_input: boolean;
  metric_placeholder?: string;
}

interface InterviewQuestion {
  question: string;
  type: 'behavioral' | 'technical' | 'role';
  star_outline: string;
}

interface Pack {
  summary: string;
  rewritten_bullets: RewrittenBullet[];
  cover_letter: string;
  interview_prep: InterviewQuestion[];
  questions_for_recruiter: string[];
  generated_at: string;
}

export function ResumePreview({
  pack,
  jobTitle,
  onExport,
}: {
  pack: Pack;
  jobTitle: string;
  onExport: (format: 'pdf' | 'docx') => Promise<void>;
}) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    setExporting(true);
    try {
      await onExport(format);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{jobTitle}</h2>
          <p className="text-sm text-gray-500 mt-1">
            Generated: {new Date(pack.generated_at).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => handleExport('docx')}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export DOCX
          </button>
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            {showOriginal ? (
              <>
                <EyeOff className="w-4 h-4" />
                Hide Original
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Show Original
              </>
            )}
          </button>
        </div>
      </div>

      {/* Rewritten Bullets */}
      <section className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Rewritten Experience Bullets</h3>
        <div className="space-y-6">
          {pack.rewritten_bullets.map((bullet, idx) => (
            <div key={idx} className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-gray-900 text-lg">{bullet.role}</h4>

              {showOriginal && (
                <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Original hint:</span> {bullet.original_hint}
                  </p>
                </div>
              )}

              <div className="mt-3 p-3 bg-green-50 rounded border border-green-200">
                <p className="text-gray-900">{bullet.rewritten}</p>
                {bullet.needs_metric_input && (
                  <p className="text-xs text-orange-700 mt-2 font-medium">
                    ⚠️ Add metric: {bullet.metric_placeholder}
                  </p>
                )}
              </div>

              <button
                onClick={() => copyToClipboard(bullet.rewritten, `bullet-${idx}`)}
                className="mt-2 text-xs flex items-center gap-1 text-blue-600 hover:text-blue-800"
              >
                <Copy className="w-3 h-3" />
                {copied === `bullet-${idx}` ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Cover Letter */}
      <section className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Cover Letter</h3>
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
            {pack.cover_letter}
          </p>
        </div>
        <button
          onClick={() => copyToClipboard(pack.cover_letter, 'cover-letter')}
          className="mt-4 text-sm flex items-center gap-1 text-blue-600 hover:text-blue-800"
        >
          <Copy className="w-4 h-4" />
          {copied === 'cover-letter' ? 'Copied!' : 'Copy to Clipboard'}
        </button>
      </section>

      {/* Interview Prep */}
      <section className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Interview Preparation</h3>
        <div className="space-y-6">
          {pack.interview_prep.map((q, idx) => (
            <div key={idx} className="border-l-4 border-purple-500 pl-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{q.question}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Type: <span className="font-medium">{q.type}</span>
                  </p>
                </div>
              </div>
              <div className="mt-3 p-3 bg-purple-50 rounded border border-purple-200">
                <p className="text-sm font-medium text-gray-900 mb-2">STAR Outline:</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{q.star_outline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Questions for Recruiter */}
      <section className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Questions to Ask the Recruiter</h3>
        <ul className="space-y-3">
          {pack.questions_for_recruiter.map((q, idx) => (
            <li key={idx} className="flex gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">{idx + 1}.</span>
              <span className="text-gray-700">{q}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
