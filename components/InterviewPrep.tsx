"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
  ChevronDown,
  CheckCircle2,
  BookOpenCheck,
} from "lucide-react";
import { InterviewQuestion } from "@/lib/mock-data";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabItem } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";

interface InterviewPrepProps {
  questions: InterviewQuestion[];
}

export const InterviewPrep: React.FC<InterviewPrepProps> = ({ questions }) => {
  const [filterType, setFilterType] = useState<
    "ALL" | "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN"
  >("ALL");
  const [expandedCardIds, setExpandedCardIds] = useState<Set<string>>(
    new Set(["iq1"])
  );

  const toggleCard = (id: string) => {
    setExpandedCardIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredQuestions = questions.filter((q) => {
    if (filterType === "ALL") return true;
    return q.type === filterType;
  });

  const getDifficultyVariant = (diff: InterviewQuestion["difficulty"]) => {
    switch (diff) {
      case "Hard":
        return "danger" as const;
      case "Medium":
        return "warning" as const;
      default:
        return "success" as const;
    }
  };

  const techCount = questions.filter((q) => q.type === "TECHNICAL").length;
  const behavioralCount = questions.filter((q) => q.type === "BEHAVIORAL").length;
  const sysDesignCount = questions.filter((q) => q.type === "SYSTEM_DESIGN").length;

  const filterItems: TabItem<"ALL" | "TECHNICAL" | "BEHAVIORAL" | "SYSTEM_DESIGN">[] = [
    { id: "ALL", label: "All", badge: questions.length },
    { id: "TECHNICAL", label: "Technical", badge: techCount },
    { id: "BEHAVIORAL", label: "Behavioral", badge: behavioralCount },
    ...(sysDesignCount > 0
      ? [{ id: "SYSTEM_DESIGN" as const, label: "System Design", badge: sysDesignCount }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner & Filters */}
      <Card className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink-primary sm:text-2xl">
              Contextual Interview Prep
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
            Technical and behavioral questions grounded strictly in your resume projects.
          </p>
        </div>

        <Tabs
          items={filterItems}
          value={filterType}
          onChange={setFilterType}
          ariaLabel="Filter interview questions by type"
          variant="segmented"
        />
      </Card>

      {/* Grid of Interview Q&A Cards */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={<MessageSquareCode className="h-7 w-7" aria-hidden="true" />}
          title="No questions in this category"
          description="Try switching back to All to review every generated interview question."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredQuestions.map((q) => {
            const isExpanded = expandedCardIds.has(q.id);

            return (
              <Card
                key={q.id}
                className="flex flex-col justify-between p-5 transition-colors hover:border-line-strong"
              >
                <div className="space-y-4">
                  {/* Question Type & Difficulty Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="brand">{q.type}</Badge>
                      <Badge variant={getDifficultyVariant(q.difficulty)}>
                        {q.difficulty}
                      </Badge>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                      <ShieldCheck className="h-3.5 w-3.5 text-success-fg" aria-hidden="true" />
                      Grounded in Resume
                    </span>
                  </div>

                  {/* Grounding Context Callout */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-brand/20 bg-brand-soft p-3 text-xs text-ink-secondary">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-brand">Resume Context:</span>{" "}
                      {q.contextFromResume}
                    </div>
                  </div>

                  {/* Main Question Text */}
                  <h3 className="text-sm sm:text-base font-semibold leading-relaxed text-ink-primary">
                    &ldquo;{q.question}&rdquo;
                  </h3>
                </div>

                {/* Expandable Model Answer & Key Points */}
                <div className="mt-5 border-t border-line-default pt-4">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleCard(q.id)}
                    className="flex w-full items-center justify-between rounded-lg py-1 text-xs font-semibold text-brand hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span className="flex items-center gap-1.5">
                      <BookOpenCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                      {isExpanded
                        ? "Hide Model Answer & Key Points"
                        : "View Recommended STAR Answer"}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform duration-150 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 space-y-3 rounded-xl border border-line-default bg-subtle/60 p-4 text-xs sm:text-sm">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wide text-success-fg">
                              STAR Model Answer
                            </span>
                            <p className="mt-1.5 rounded-lg border border-line-default bg-surface p-3 leading-relaxed text-ink-secondary">
                              {q.sampleAnswer}
                            </p>
                          </div>

                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wide text-ink-primary">
                              Key Points to Highlight
                            </span>
                            <ul className="mt-1.5 space-y-1.5 text-xs text-ink-secondary">
                              {q.keyPointsToCover.map((point, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                                    aria-hidden="true"
                                  />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
