'use client';

import React, { useState } from 'react';
import { ResumeUploader } from '@/components/ResumeUploader';
import { GapScoreCard } from '@/components/GapScoreCard';
import { Zap, CheckCircle, Users, TrendingUp } from 'lucide-react';

interface AuditReport {
  match_score: number;
  verified_matches: string[];
  partial_matches_needs_proof: string[];
  missing_requirements: string[];
  missing_skills: string[];
  formatting_risks: string[];
  summary: string;
}

export default function Home() {
  const [audit, setAudit] = useState<AuditReport | null>(null);
  const [jobRunId, setJobRunId] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState('');

  const handleAuditComplete = (auditData: AuditReport, runId: string) => {
    setAudit(auditData);
    setJobRunId(runId);
    // Scroll to results
    setTimeout(() => {
      document.getElementById('audit-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  if (audit && jobRunId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-blue-600">ResumeFixer</h1>
            <button
              onClick={() => {
                setAudit(null);
                setJobRunId(null);
              }}
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              ← Start Over
            </button>
          </div>
        </header>

        {/* Results */}
        <div id="audit-results" className="max-w-6xl mx-auto px-4 py-12">
          <GapScoreCard audit={audit} />

          {/* CTA for Paid Pack */}
          <div className="mt-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-8 text-white max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-3">Get Your Rewritten Resume & Interview Prep</h3>
            <p className="mb-6 text-blue-100">
              Unlock ATS-optimized resume bullets, tailored cover letter, and 8 interview questions with STAR frameworks.
            </p>
            <button className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors">
              Unlock Full Pack - ₹149
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">ResumeFixer</h1>
            <p className="text-gray-600 text-sm mt-1">AI-powered resume optimization for job seekers</p>
          </div>
          <button className="bg-blue-600 text-white font-medium px-6 py-2 rounded-lg hover:bg-blue-700">
            Sign In
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="mb-8">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            50+ Resume Rejections? <br />
            <span className="text-blue-600">We Know Why.</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your resume + job description → AI analyzes gaps → Get honest feedback + ATS-optimized rewrite + interview prep
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-gray-900">2,500+</p>
            <p className="text-gray-600 text-sm">Resumes Optimized</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-gray-900">3.2x</p>
            <p className="text-gray-600 text-sm">More Interview Calls</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <CheckCircle className="w-8 h-8 text-purple-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-gray-900">92%</p>
            <p className="text-gray-600 text-sm">ATS Pass Rate</p>
          </div>
        </div>
      </section>

      {/* Upload Form Section */}
      <section className="bg-white py-16 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-2">Try Free Gap Analysis</h3>
          <p className="text-gray-600 text-center mb-8">No credit card required. See your match score in 30 seconds.</p>
          <ResumeUploader onAuditComplete={handleAuditComplete} />
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h3 className="text-2xl font-bold text-gray-900 text-center mb-12">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              step: 1,
              title: 'Upload',
              desc: 'Paste your resume + job description',
            },
            {
              step: 2,
              title: 'Audit',
              desc: 'AI finds gaps, missing skills, ATS issues',
            },
            {
              step: 3,
              title: 'Rewrite',
              desc: 'Get optimized bullets + cover letter',
            },
            {
              step: 4,
              title: 'Prepare',
              desc: 'Practice with tailored interview Q&A',
            },
          ].map((item) => (
            <div key={item.step} className="relative">
              <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center font-bold text-blue-600 mx-auto mb-4">
                {item.step}
              </div>
              <h4 className="font-semibold text-gray-900 text-center">{item.title}</h4>
              <p className="text-sm text-gray-600 text-center mt-2">{item.desc}</p>
              {item.step < 4 && (
                <div className="hidden md:block absolute top-6 right-0 w-full h-0.5 bg-blue-200 transform translate-x-full" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-gradient-to-r from-blue-50 to-purple-50 py-16 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-12">Simple Pricing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free',
                price: '₹0',
                features: ['1 Gap Analysis', 'Match score', 'Missing skills'],
              },
              {
                name: 'Starter Pack',
                price: '₹149',
                features: [
                  '5 Job Packs',
                  'Rewritten bullets',
                  'Cover letter',
                  'Interview Q&A',
                  '30-day access',
                ],
                highlighted: true,
              },
              {
                name: 'Sprint Pass',
                price: '₹499',
                features: [
                  'Unlimited job packs',
                  '30-day unlimited access',
                  'All features',
                  'Priority support',
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-lg p-6 ${
                  plan.highlighted
                    ? 'bg-white border-2 border-blue-600 shadow-lg'
                    : 'bg-white border border-gray-200'
                }`}
              >
                <h4 className="font-bold text-lg text-gray-900">{plan.name}</h4>
                <p className="text-3xl font-bold text-blue-600 mt-2">{plan.price}</p>
                <ul className="mt-6 space-y-2">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full mt-6 py-2 rounded-lg font-medium transition-colors ${
                    plan.highlighted
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'border border-gray-300 text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="mb-2 text-sm">
            © 2026 ResumeFixer. All rights reserved.
          </p>
          <p className="text-xs">
            <span className="text-orange-400 font-semibold">⚠️ Anti-Fraud Pledge:</span> We never fabricate credentials. We reframe real experience and flag gaps honestly.
          </p>
        </div>
      </footer>
    </div>
  );
}
