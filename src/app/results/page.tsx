'use client';

import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  Award,
  Trophy,
  Clock,
  Target,
  Calendar,
  ArrowRight,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Medal,
  BarChart3,
} from 'lucide-react';

export default function ResultsPage() {
  const { user, examResults, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--muted)' }} />
          <h1 className="text-2xl font-bold mb-3">Sign In Required</h1>
          <p className="mb-6" style={{ color: 'var(--muted-light)' }}>
            Please sign in to view your exam results and certificates.
          </p>
          <Link href="/login" className="btn-primary inline-flex items-center gap-2">
            Sign In <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  const totalExams = examResults.length;
  const passedExams = examResults.filter((r) => r.passed).length;
  const avgScore = totalExams > 0
    ? examResults.reduce((sum, r) => sum + r.averageScore, 0) / totalExams
    : 0;
  const bestScore = totalExams > 0
    ? Math.max(...examResults.map((r) => r.averageScore))
    : 0;

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--gradient-primary)' }}>
            <Medal className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="text-gradient">Exam Results</span>
          </h1>
          <p style={{ color: 'var(--muted-light)' }}>
            Welcome back, <strong>{user?.displayName}</strong>! Here are your interview results.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
        >
          {[
            { icon: BarChart3, label: 'Total Exams', value: totalExams, color: 'var(--primary)' },
            { icon: CheckCircle2, label: 'Passed', value: passedExams, color: 'var(--success)' },
            { icon: TrendingUp, label: 'Avg Score', value: `${avgScore.toFixed(1)}/10`, color: 'var(--secondary)' },
            { icon: Trophy, label: 'Best Score', value: `${bestScore.toFixed(1)}/10`, color: 'var(--warning)' },
          ].map((stat, i) => (
            <div key={i} className="card flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${stat.color}15` }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>{stat.label}</p>
                <p className="font-bold text-lg">{stat.value}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Results List */}
        {examResults.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Award className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--muted)' }} />
            <h2 className="text-xl font-semibold mb-2">No Exams Yet</h2>
            <p className="mb-6" style={{ color: 'var(--muted-light)' }}>
              Complete your first interview to see results here.
            </p>
            <Link href="/interview" className="btn-primary inline-flex items-center gap-2">
              Start Interview <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {[...examResults].reverse().map((result, i) => {
              const date = new Date(result.completedAt);
              const mins = Math.floor(result.duration / 60);
              const secs = result.duration % 60;

              return (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card flex flex-col sm:flex-row items-start sm:items-center gap-4"
                >
                  {/* Score Badge */}
                  <div
                    className="w-14 h-14 rounded-xl flex flex-col items-center justify-center shrink-0"
                    style={{
                      background: result.passed ? 'rgba(0, 184, 148, 0.1)' : 'rgba(255, 107, 107, 0.1)',
                      border: `1px solid ${result.passed ? 'rgba(0, 184, 148, 0.2)' : 'rgba(255, 107, 107, 0.2)'}`,
                    }}
                  >
                    <span className="font-bold text-lg" style={{ color: result.passed ? 'var(--success)' : 'var(--danger)' }}>
                      {result.grade}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{result.role}</h3>
                      <span className="px-2 py-0.5 rounded-md text-xs capitalize"
                        style={{
                          background: result.passed ? 'rgba(0, 184, 148, 0.1)' : 'rgba(255, 107, 107, 0.1)',
                          color: result.passed ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {result.passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--muted)' }}>
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {result.averageScore.toFixed(1)}/10
                      </span>
                      <span className="flex items-center gap-1 capitalize">
                        <BarChart3 className="w-3 h-3" />
                        {result.difficulty}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {mins}m {secs}s
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {date.toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {result.passed && result.certificateId && (
                      <Link
                        href={`/certificate?id=${result.id}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300"
                        style={{
                          background: 'rgba(108, 92, 231, 0.1)',
                          border: '1px solid rgba(108, 92, 231, 0.2)',
                          color: 'var(--primary-light)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(108, 92, 231, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(108, 92, 231, 0.1)';
                        }}
                      >
                        <Award className="w-3.5 h-3.5" />
                        Certificate
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
