import React from 'react';
import { AlertCircle, CheckCircle2, Info, Sparkles } from 'lucide-react';

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-forest-100/80 shadow-card p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  tone = 'green',
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  tone?: 'green' | 'amber' | 'blue' | 'red';
}) {
  const toneStyles = {
    green: 'bg-forest-50 text-forest-700',
    amber: 'bg-harvest-100 text-amber-800',
    blue: 'bg-sky-50 text-sky-700',
    red: 'bg-rose-50 text-rose-700',
  }[tone];

  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {subtext && <p className="text-xs text-gray-600 mt-1">{subtext}</p>}
      </div>
      <div className={`p-3 rounded-xl shrink-0 ${toneStyles}`}>{icon}</div>
    </Card>
  );
}

export function DataBadge({
  mode,
  label,
}: {
  mode: 'live' | 'demo' | 'ai' | 'official' | 'warning';
  label: string;
}) {
  const styles = {
    live: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    demo: 'bg-amber-50 text-amber-800 border-amber-200',
    ai: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    official: 'bg-forest-50 text-forest-800 border-forest-200',
    warning: 'bg-rose-50 text-rose-800 border-rose-200',
  }[mode];

  const Icon =
    mode === 'live' || mode === 'official'
      ? CheckCircle2
      : mode === 'ai'
      ? Sparkles
      : mode === 'warning'
      ? AlertCircle
      : Info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-24 bg-forest-100/50 rounded-2xl" />
      ))}
    </div>
  );
}

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-rose-800">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="text-sm leading-relaxed">{message}</div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="text-center py-10">
      <p className="text-base font-semibold text-gray-800">{title}</p>
      <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function formatInr(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
