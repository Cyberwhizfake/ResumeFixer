import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ResumeFixer - AI Resume Optimization & Interview Prep',
  description: 'Paste your resume + job description. Get honest gap analysis, ATS-safe rewrite, and interview prep.',
  keywords: ['resume', 'ATS', 'job search', 'interview prep', 'AI'],
  authors: [{ name: 'ResumeFixer Team' }],
  viewport: 'width=device-width, initial-scale=1',
  openGraph: {
    title: 'ResumeFixer',
    description: 'AI-powered resume optimization for job seekers',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
