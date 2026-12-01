"use client";

import React from "react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";
import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface ScoreGaugeProps {
  score: number;
  matchedCount: number;
  partialCount: number;
  missingCount: number;
  summary?: string;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  matchedCount,
  partialCount,
  missingCount,
  summary,
}) => {
  const fillHex = score >= 80 ? "#10b981" : score >= 65 ? "#4f46e5" : "#d97706";

  const chartData = [
    {
      name: "Match Score",
      value: score,
      fill: fillHex,
    },
  ];

  const getTierInfo = (s: number) => {
    if (s >= 80) {
      return {
        label: "High Match Readiness",
        verdict: "Your resume already covers most core requirements — focus on mock interviews.",
        variant: "success" as const,
        badge: "Interview Ready",
      };
    }
    if (s >= 65) {
      return {
        label: "Strong Candidate Potential",
        verdict: "You have a solid foundation — 1–2 weeks of targeted prep will close the remaining gaps.",
        variant: "brand" as const,
        badge: "1–2 Weeks Prep",
      };
    }
    return {
      label: "Targeted Gap Focus Needed",
      verdict: "Prioritize the high-impact missing skills in the 7-day sprint before applying.",
      variant: "warning" as const,
      badge: "Skill Building",
    };
  };

  const tier = getTierInfo(score);

  return (
    <Card variant="glass" className="relative overflow-hidden p-5 sm:p-6">
      {/* Subtle top-right radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-15 blur-3xl"
        style={{ background: fillHex }}
      />

      <div className="relative flex flex-col items-center justify-between gap-6 lg:flex-row">
        {/* Left Radial Gauge Chart */}
        <div className="relative flex h-40 w-40 shrink-0 items-center justify-center sm:h-48 sm:w-48">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="75%"
              outerRadius="100%"
              barSize={12}
              data={chartData}
              startAngle={225}
              endAngle={-45}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar
                background={{ fill: "var(--bg-subtle)" }}
                dataKey="value"
                cornerRadius={12}
              />
            </RadialBarChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <motion.span
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl"
            >
              {score}%
            </motion.span>
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Match Index
            </span>
          </div>
        </div>

        {/* Right Info & Skill Breakdown Metrics */}
        <div className="flex w-full flex-1 flex-col gap-3.5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                AI Gap Analysis Score
              </span>
              <h2 className="text-xl font-bold text-ink-primary sm:text-2xl">
                {tier.label}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-brand">
                {tier.verdict}
              </p>
            </div>
            <Badge variant={tier.variant}>{tier.badge}</Badge>
          </div>

          {summary && (
            <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
              {summary}
            </p>
          )}

          {/* Skill Breakdown Metric Tiles */}
          <div className="grid grid-cols-3 gap-2.5 pt-1 sm:gap-3">
            <div className="flex flex-col items-center rounded-xl border border-success-border bg-success-bg p-2.5 text-center sm:p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-success-fg">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Matched</span>
              </div>
              <span className="mt-1 text-xl font-bold text-success-fg">{matchedCount}</span>
              <span className="hidden text-xs text-ink-secondary sm:inline">Skills verified</span>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-warning-border bg-warning-bg p-2.5 text-center sm:p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-warning-fg">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Partial</span>
              </div>
              <span className="mt-1 text-xl font-bold text-warning-fg">{partialCount}</span>
              <span className="hidden text-xs text-ink-secondary sm:inline">Minor gaps</span>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-danger-border bg-danger-bg p-2.5 text-center sm:p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-danger-fg">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Missing</span>
              </div>
              <span className="mt-1 text-xl font-bold text-danger-fg">{missingCount}</span>
              <span className="hidden text-xs text-ink-secondary sm:inline">To learn</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
