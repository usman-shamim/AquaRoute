import React from 'react';

type BadgeTone = 'synthetic' | 'neutral' | 'warning' | 'danger' | 'success' | 'info';

const TONE_CLASSES: Record<BadgeTone, string> = {
  synthetic: 'bg-amber-100 text-amber-900 border-amber-300',
  neutral: 'bg-slate-100 text-slate-700 border-slate-300',
  warning: 'bg-orange-100 text-orange-900 border-orange-300',
  danger: 'bg-red-100 text-red-900 border-red-300',
  success: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  info: 'bg-sky-100 text-sky-900 border-sky-300',
};

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
