'use client';

import { Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  Award,
  Download,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Clock,
  Target,
  Star,
  Shield,
} from 'lucide-react';

function CertificateContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, examResults } = useAuth();
  const [result, setResult] = useState<typeof examResults[0] | null>(null);

  const resultId = searchParams.get('id');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (resultId) {
      const found = examResults.find((r) => r.id === resultId);
      if (found) setResult(found);
    }
  }, [user, resultId, examResults, router]);

  const handlePrint = () => {
    window.print();
  };

  if (!user || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Award className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--muted)' }} />
          <h1 className="text-2xl font-bold mb-2">No Certificate Found</h1>
          <p className="mb-6" style={{ color: 'var(--muted-light)' }}>
            Complete an interview with a passing score to earn a certificate.
          </p>
          <Link href="/interview" className="btn-primary inline-flex items-center gap-2">
            Start Interview
          </Link>
        </motion.div>
      </div>
    );
  }

  if (!result.passed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(255, 107, 107, 0.1)' }}>
            <Target className="w-8 h-8" style={{ color: 'var(--danger)' }} />
          </div>
          <h1 className="text-2xl font-bold mb-2">Not Passed</h1>
          <p className="mb-2" style={{ color: 'var(--muted-light)' }}>
            You scored <strong>{result.averageScore.toFixed(1)}/10</strong>. A minimum of 5.0/10 is required to earn a certificate.
          </p>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>
            Keep practicing — you&apos;re getting better every time!
          </p>
          <Link href="/interview" className="btn-primary inline-flex items-center gap-2">
            Try Again
          </Link>
        </motion.div>
      </div>
    );
  }

  const completedDate = new Date(result.completedAt);
  const formattedDate = completedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const mins = Math.floor(result.duration / 60);
  const secs = result.duration % 60;

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Back & Print buttons */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8 print:hidden"
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm transition-colors duration-300"
            style={{ color: 'var(--muted)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--foreground)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--muted)'; }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <button
            onClick={handlePrint}
            className="btn-primary flex items-center gap-2 text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download / Print
          </button>
        </motion.div>

        {/* Certificate Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          id="certificate"
          className="relative overflow-hidden rounded-3xl"
          style={{
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
            border: '2px solid rgba(108, 92, 231, 0.3)',
            boxShadow: '0 0 60px rgba(108, 92, 231, 0.15), 0 20px 60px rgba(0,0,0,0.5)',
            padding: '48px',
          }}
        >
          {/* Decorative corners */}
          <div className="absolute top-0 left-0 w-32 h-32 opacity-20"
            style={{ background: 'radial-gradient(circle at 0 0, var(--primary), transparent 70%)' }} />
          <div className="absolute top-0 right-0 w-32 h-32 opacity-20"
            style={{ background: 'radial-gradient(circle at 100% 0, var(--secondary), transparent 70%)' }} />
          <div className="absolute bottom-0 left-0 w-32 h-32 opacity-20"
            style={{ background: 'radial-gradient(circle at 0 100%, var(--accent), transparent 70%)' }} />
          <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20"
            style={{ background: 'radial-gradient(circle at 100% 100%, var(--primary), transparent 70%)' }} />

          {/* Dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-8 h-0.5 rounded-full" style={{ background: 'var(--gradient-primary)' }} />
                <Shield className="w-5 h-5" style={{ color: 'var(--primary-light)' }} />
                <div className="w-8 h-0.5 rounded-full" style={{ background: 'var(--gradient-primary)' }} />
              </div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.3em] mb-2" style={{ color: 'var(--primary-light)' }}>
                Certificate of Completion
              </h2>
              <div className="w-24 h-0.5 mx-auto rounded-full" style={{ background: 'var(--gradient-primary)' }} />
            </div>

            {/* Award Icon */}
            <div className="flex justify-center mb-6">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'var(--gradient-primary)',
                  boxShadow: '0 0 40px rgba(108, 92, 231, 0.4)',
                }}
              >
                <Award className="w-10 h-10 text-white" />
              </motion.div>
            </div>

            {/* Body */}
            <div className="text-center mb-8">
              <p className="text-sm mb-3" style={{ color: 'var(--muted-light)' }}>
                This is to certify that
              </p>
              <h1
                className="text-3xl sm:text-4xl font-bold mb-3 text-gradient"
                style={{ lineHeight: 1.3 }}
              >
                {user.displayName}
              </h1>
              <p className="text-sm mb-6" style={{ color: 'var(--muted-light)' }}>
                has successfully completed the AI-Powered Mock Interview
              </p>

              {/* Details */}
              <div
                className="inline-flex flex-col sm:flex-row items-center gap-4 sm:gap-8 px-8 py-4 rounded-2xl"
                style={{ background: 'rgba(108, 92, 231, 0.08)', border: '1px solid rgba(108, 92, 231, 0.15)' }}
              >
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--muted)' }}>Role</p>
                  <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>{result.role}</p>
                </div>
                <div className="hidden sm:block w-px h-8" style={{ background: 'var(--border)' }} />
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--muted)' }}>Difficulty</p>
                  <p className="font-semibold text-sm capitalize" style={{ color: 'var(--foreground)' }}>{result.difficulty}</p>
                </div>
                <div className="hidden sm:block w-px h-8" style={{ background: 'var(--border)' }} />
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--muted)' }}>Score</p>
                  <p className="font-bold text-sm" style={{ color: 'var(--success)' }}>
                    {result.averageScore.toFixed(1)}/10 ({result.grade})
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <Target className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--primary-light)' }} />
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Questions</p>
                <p className="font-bold text-sm">{result.answeredQuestions}/{result.totalQuestions}</p>
              </div>
              <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <Clock className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--secondary)' }} />
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Duration</p>
                <p className="font-bold text-sm">{mins}m {secs}s</p>
              </div>
              <div className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                <Star className="w-4 h-4 mx-auto mb-1" style={{ color: 'var(--warning)' }} />
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Total Score</p>
                <p className="font-bold text-sm">{result.score}/{result.maxScore}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-6" style={{ borderTop: '1px solid var(--border)' }}>
              <div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Certificate ID</p>
                <p className="font-mono text-xs font-bold" style={{ color: 'var(--primary-light)' }}>
                  {result.certificateId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  <Calendar className="w-3 h-3 inline mr-1" />
                  {formattedDate}
                </p>
                <p className="text-xs font-semibold mt-1 text-gradient">InterviewAI Platform</p>
              </div>
            </div>

            {/* Verification */}
            <div className="text-center mt-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                style={{ background: 'rgba(0, 184, 148, 0.1)', border: '1px solid rgba(0, 184, 148, 0.2)', color: 'var(--success)' }}>
                <CheckCircle2 className="w-3 h-3" />
                Verified • AI-Evaluated Assessment
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          nav { display: none !important; }
          .bg-mesh { display: none !important; }
          main { padding-top: 0 !important; }
          #certificate {
            box-shadow: none !important;
            border: 2px solid #6c5ce7 !important;
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}

export default function CertificatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading certificate...</div>}>
      <CertificateContent />
    </Suspense>
  );
}
