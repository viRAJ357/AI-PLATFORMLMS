'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useInterview } from '@/context/InterviewContext';
import { useAuth, ExamResult } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import ScoreRing from '@/components/ScoreRing';
import Link from 'next/link';
import {
  Trophy,
  Target,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Clock,
  BarChart3,
  Award,
  BookOpen,
} from 'lucide-react';

export default function DashboardPage() {
  const { session, resetSession } = useInterview();
  const { user, isAuthenticated, addExamResult } = useAuth();
  const router = useRouter();
  const [savedResult, setSavedResult] = useState<ExamResult | null>(null);
  const hasSavedRef = useRef(false);

  if (!session || !session.summary) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'var(--gradient-primary)' }}>
            <BarChart3 className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-3">No Interview Data Yet</h1>
          <p className="mb-8" style={{ color: 'var(--muted-light)' }}>
            Complete an interview session to see your performance dashboard with detailed analytics and recommendations.
          </p>
          <Link href="/interview" className="btn-primary inline-flex items-center gap-2">
            Start an Interview <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  const { summary, config, evaluations, questions, answers } = session;
  const duration = session.completedAt
    ? Math.floor((session.completedAt - session.startedAt) / 1000)
    : 0;
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  const getGrade = (score: number) => {
    if (score >= 9) return { grade: 'A+', color: 'var(--success)', label: 'Outstanding' };
    if (score >= 8) return { grade: 'A', color: 'var(--success)', label: 'Excellent' };
    if (score >= 7) return { grade: 'B+', color: '#74b9ff', label: 'Very Good' };
    if (score >= 6) return { grade: 'B', color: 'var(--primary)', label: 'Good' };
    if (score >= 5) return { grade: 'C', color: 'var(--warning)', label: 'Average' };
    if (score >= 4) return { grade: 'D', color: 'var(--accent)', label: 'Below Average' };
    return { grade: 'F', color: 'var(--danger)', label: 'Needs Improvement' };
  };

  const gradeInfo = getGrade(summary.averageScore);

  // Save exam result once when dashboard loads
  useEffect(() => {
    if (isAuthenticated && session && session.summary && !hasSavedRef.current) {
      hasSavedRef.current = true;
      try {
        const result = addExamResult({
          role: session.config.role.title,
          difficulty: session.config.difficulty,
          score: session.summary.totalScore,
          maxScore: session.summary.totalQuestions * 10,
          averageScore: session.summary.averageScore,
          totalQuestions: session.summary.totalQuestions,
          answeredQuestions: session.summary.answeredQuestions,
          grade: gradeInfo.grade,
          passed: session.summary.averageScore >= 5,
          duration,
          completedAt: session.completedAt || Date.now(),
        });
        setSavedResult(result);
      } catch (e) {
        // User not logged in, skip saving
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewInterview = () => {
    resetSession();
    router.push('/interview');
  };

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <Trophy className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            Interview <span className="text-gradient">Complete!</span>
          </h1>
          <p style={{ color: 'var(--muted-light)' }}>
            {config.role.title} • {config.difficulty} difficulty • {minutes}m {seconds}s
          </p>
        </motion.div>

        {/* Score Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-3 gap-6 mb-8"
        >
          {/* Main Score */}
          <div className="sm:col-span-1 card flex flex-col items-center justify-center py-8">
            <ScoreRing
              score={summary.averageScore}
              maxScore={10}
              size={140}
              strokeWidth={10}
              showPercentage={false}
            />
            <div className="mt-4 text-center">
              <span
                className="text-2xl font-bold"
                style={{ color: gradeInfo.color }}
              >
                {gradeInfo.grade}
              </span>
              <p className="text-sm mt-1" style={{ color: 'var(--muted-light)' }}>
                {gradeInfo.label}
              </p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="sm:col-span-2 grid grid-cols-2 gap-4">
            {[
              {
                icon: Target,
                label: 'Overall Score',
                value: `${summary.totalScore}/${summary.totalQuestions * 10}`,
                color: 'var(--primary)',
              },
              {
                icon: Award,
                label: 'Average Score',
                value: `${summary.averageScore.toFixed(1)}/10`,
                color: 'var(--secondary)',
              },
              {
                icon: BookOpen,
                label: 'Questions Answered',
                value: `${summary.answeredQuestions}/${summary.totalQuestions}`,
                color: 'var(--accent)',
              },
              {
                icon: Clock,
                label: 'Time Spent',
                value: `${minutes}m ${seconds}s`,
                color: 'var(--warning)',
              },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                className="card flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${stat.color}15` }}
                >
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>{stat.label}</p>
                  <p className="font-bold text-lg">{stat.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Category Scores */}
        {summary.categoryScores && summary.categoryScores.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card mb-8"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" style={{ color: 'var(--primary)' }} />
              Performance by Category
            </h2>
            <div className="space-y-4">
              {summary.categoryScores.map((cat, i) => {
                const pct = (cat.score / 10) * 100;
                const color = cat.score >= 7 ? 'var(--success)' : cat.score >= 5 ? 'var(--warning)' : 'var(--danger)';
                return (
                  <div key={i}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-sm font-medium">{cat.category}</span>
                      <span className="text-sm font-bold" style={{ color }}>
                        {cat.score.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Strengths & Weaknesses */}
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" style={{ color: 'var(--success)' }} />
              Strengths
            </h2>
            <ul className="space-y-3">
              {summary.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--muted-light)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
                  {s}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5" style={{ color: 'var(--warning)' }} />
              Areas to Improve
            </h2>
            <ul className="space-y-3">
              {summary.weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--muted-light)' }}>
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
                  {w}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card mb-8"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            Recommendations
          </h2>
          <ul className="space-y-3">
            {summary.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--muted-light)' }}>
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ background: 'var(--gradient-primary)', color: 'white' }}
                >
                  {i + 1}
                </span>
                {r}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Overall Feedback */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl p-6 mb-8"
          style={{
            background: 'var(--gradient-glow)',
            border: '1px solid var(--border-light)',
          }}
        >
          <h2 className="text-lg font-semibold mb-3">📝 Overall Feedback</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-light)' }}>
            {summary.overallFeedback}
          </p>
        </motion.div>

        {/* Per-Question Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card mb-8"
        >
          <h2 className="text-lg font-semibold mb-4">📋 Question-by-Question Breakdown</h2>
          <div className="space-y-4">
            {questions.map((q, i) => {
              const evaluation = evaluations.find((e) => e.questionId === q.id);
              const answer = answers.find((a) => a.questionId === q.id);
              if (!evaluation) return null;

              return (
                <details
                  key={q.id}
                  className="group rounded-xl overflow-hidden"
                  style={{ background: 'var(--card)', border: '1px solid var(--border)' }}
                >
                  <summary className="flex items-center gap-3 p-4 cursor-pointer list-none">
                    <ScoreRing score={evaluation.score} maxScore={10} size={40} strokeWidth={3} showPercentage={false} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">Q{i + 1}: {q.text}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>{q.category}</p>
                    </div>
                    <span className="text-sm font-bold" style={{
                      color: evaluation.score >= 7 ? 'var(--success)' : evaluation.score >= 5 ? 'var(--warning)' : 'var(--danger)'
                    }}>
                      {evaluation.score}/10
                    </span>
                  </summary>
                  <div className="px-4 pb-4 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="pt-3">
                      <p className="text-xs font-medium mb-1" style={{ color: 'var(--muted)' }}>Your Answer:</p>
                      <p className="text-sm" style={{ color: 'var(--muted-light)' }}>{answer?.text || 'Skipped'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1" style={{ color: 'var(--muted)' }}>Sample Answer:</p>
                      <p className="text-sm italic" style={{ color: 'var(--secondary)' }}>{evaluation.sampleAnswer}</p>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { label: 'Relevance', value: evaluation.relevance },
                        { label: 'Clarity', value: evaluation.clarity },
                        { label: 'Accuracy', value: evaluation.technicalAccuracy },
                        { label: 'Confidence', value: evaluation.confidence },
                      ].map((m) => (
                        <div key={m.label} className="text-center p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                          <p className="text-xs" style={{ color: 'var(--muted)' }}>{m.label}</p>
                          <p className="font-bold text-sm" style={{
                            color: m.value >= 7 ? 'var(--success)' : m.value >= 5 ? 'var(--warning)' : 'var(--danger)'
                          }}>
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button onClick={handleNewInterview} className="btn-primary flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Start New Interview
          </button>
          {savedResult?.passed && savedResult.certificateId && (
            <Link
              href={`/certificate?id=${savedResult.id}`}
              className="btn-secondary flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--success)', color: 'var(--success)' }}
            >
              <Award className="w-4 h-4" />
              View Certificate
            </Link>
          )}
          <Link href="/results" className="btn-secondary flex items-center justify-center gap-2">
            View All Results
          </Link>
          <Link href="/" className="btn-secondary flex items-center justify-center gap-2">
            Back to Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
