'use client';

import React from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

interface AuditReport {
  match_score: number;
  verified_matches: string[];
  partial_matches_needs_proof: string[];
  missing_requirements: string[];
  missing_skills: string[];
  formatting_risks: string[];
  summary: string;
}

export function GapScoreCard({ audit }: { audit: AuditReport }) {
  const scoreColor =
    audit.match_score >= 70
      ? 'text-green-600'
      : audit.match_score >= 50
        ? 'text-yellow-600'
        : 'text-red-600';

  const scoreBg =
    audit.match_score >= 70
      ? 'bg-green-50'
      : audit.match_score >= 50
        ? 'bg-yellow-50'
        : 'bg-red-50';

  return (
    <div className={`${scoreBg} border border-gray-200 rounded-lg p-6 max-w-2xl mx-auto`}>
      {/* Score Display */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Gap Analysis Score</h3>
        <div className={`text-5xl font-bold ${scoreColor}`}>{audit.match_score}%</div>
      </div>

      {/* Summary */}
      <p className="text-gray-700 mb-6">{audit.summary}</p>

      {/* Grid of insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Verified Matches */}
        <div className="bg-white rounded-lg p-4 border border-green-200">
          <div className="flex items-center gap-2 mb-3">
            <Check className="w-5 h-5 text-green-600" />
            <h4 className="font-medium text-gray-900">Verified Matches</h4>
          </div>
          <ul className="space-y-2">
            {audit.verified_matches.slice(0, 4).map((match, i) => (
              <li key={i} className="text-sm text-gray-600">
                ✓ {match}
              </li>
            ))}
          </ul>
          {audit.verified_matches.length > 4 && (
            <p className="text-xs text-gray-500 mt-2">
              +{audit.verified_matches.length - 4} more
            </p>
          )}
        </div>

        {/* Missing Requirements */}
        <div className="bg-white rounded-lg p-4 border border-red-200">
          <div className="flex items-center gap-2 mb-3">
            <X className="w-5 h-5 text-red-600" />
            <h4 className="font-medium text-gray-900">Missing Requirements</h4>
          </div>
          <ul className="space-y-2">
            {audit.missing_requirements.slice(0, 4).map((req, i) => (
              <li key={i} className="text-sm text-gray-600">
                ✗ {req}
              </li>
            ))}
          </ul>
          {audit.missing_requirements.length > 4 && (
            <p className="text-xs text-gray-500 mt-2">
              +{audit.missing_requirements.length - 4} more
            </p>
          )}
        </div>

        {/* Partial Matches */}
        {audit.partial_matches_needs_proof.length > 0 && (
          <div className="bg-white rounded-lg p-4 border border-yellow-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <h4 className="font-medium text-gray-900">Needs Proof/Metrics</h4>
            </div>
            <ul className="space-y-2">
              {audit.partial_matches_needs_proof.slice(0, 4).map((partial, i) => (
                <li key={i} className="text-sm text-gray-600">
                  ⚠ {partial}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Formatting Risks */}
        {audit.formatting_risks.length > 0 && (
          <div className="bg-white rounded-lg p-4 border border-orange-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <h4 className="font-medium text-gray-900">ATS Formatting Risks</h4>
            </div>
            <ul className="space-y-2">
              {audit.formatting_risks.map((risk, i) => (
                <li key={i} className="text-sm text-gray-600">
                  • {risk}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Missing Skills */}
      {audit.missing_skills.length > 0 && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="font-medium text-gray-900 mb-3">Skills in JD (not in resume)</h4>
          <div className="flex flex-wrap gap-2">
            {audit.missing_skills.map((skill, i) => (
              <span
                key={i}
                className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
