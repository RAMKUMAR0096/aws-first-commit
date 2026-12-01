"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  BookOpen,
  Code2,
  Video,
  Check,
  Target,
} from "lucide-react";
import { LearningRoadmap as RoadmapType, RoadmapItem } from "@/lib/mock-data";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabItem } from "@/components/ui/Tabs";

interface LearningRoadmapProps {
  roadmap: RoadmapType;
}

export const LearningRoadmap: React.FC<LearningRoadmapProps> = ({ roadmap }) => {
  const [openSection, setOpenSection] = useState<"day7" | "day14" | "day30">("day7");
  const [completedItemIds, setCompletedItemIds] = useState<Set<string>>(
    new Set(["r1"])
  );

  const toggleItemCompletion = (id: string, title: string) => {
    setCompletedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast.info(`Marked "${title}" as pending`);
      } else {
        next.add(id);
        toast.success(`Completed: "${title}"! Roadmap score updated.`);
      }
      return next;
    });
  };

  const getResourceIcon = (type: RoadmapItem["resourceType"]) => {
    switch (type) {
      case "PROJECT":
        return <Code2 className="h-3.5 w-3.5 text-brand" aria-hidden="true" />;
      case "TUTORIAL":
        return <Video className="h-3.5 w-3.5 text-success-fg" aria-hidden="true" />;
      default:
        return <BookOpen className="h-3.5 w-3.5 text-info-fg" aria-hidden="true" />;
    }
  };

  const sections = [
    {
      key: "day7" as const,
      shortLabel: "7-Day Sprint",
      title: "7-Day Sprint Focus",
      subtitle: "Immediate critical skill gaps & fundamentals",
      items: roadmap.day7,
      badgeVariant: "success" as const,
    },
    {
      key: "day14" as const,
      shortLabel: "14-Day Build",
      title: "14-Day Intermediate Roadmap",
      subtitle: "Hands-on microservices & cloud projects",
      items: roadmap.day14,
      badgeVariant: "brand" as const,
    },
    {
      key: "day30" as const,
      shortLabel: "30-Day Mastery",
      title: "30-Day Mastery & Capstone",
      subtitle: "System design, production deployment & capstone",
      items: roadmap.day30,
      badgeVariant: "info" as const,
    },
  ];

  const allItems = [...roadmap.day7, ...roadmap.day14, ...roadmap.day30];
  const completedCount = allItems.filter((item) => completedItemIds.has(item.id)).length;
  const progressPercent = Math.round((completedCount / (allItems.length || 1)) * 100);

  const tabItems: TabItem<"day7" | "day14" | "day30">[] = sections.map((sec) => {
    const done = sec.items.filter((i) => completedItemIds.has(i.id)).length;
    return {
      id: sec.key,
      label: sec.shortLabel,
      icon: <Calendar className="h-3.5 w-3.5" />,
      badge: `${done}/${sec.items.length}`,
    };
  });

  const activeSection =
    sections.find((s) => s.key === openSection) || sections[0];

  return (
    <div className="space-y-6">
      {/* Header Banner + Visible Progress Ring */}
      <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink-primary sm:text-2xl">
              Actionable Learning Roadmap
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
            Step-by-step timeline generated exclusively from your missing skill gaps.
          </p>
        </div>

        <div className="flex items-center gap-3.5 rounded-xl border border-line-default bg-subtle/70 px-4 py-3 self-start sm:self-auto">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-ink-muted">
              Overall Progress
            </span>
            <span className="text-sm font-bold text-ink-primary">
              {completedCount} of {allItems.length} Tasks ({progressPercent}%)
            </span>
          </div>
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
            <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
              <path
                className="text-line-default"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-accent transition-all duration-300"
                strokeDasharray={`${progressPercent}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-xs font-bold text-ink-primary">
              {progressPercent}%
            </span>
          </div>
        </div>
      </Card>

      {/* 7 / 14 / 30-Day Segmented Control */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs
          items={tabItems}
          value={openSection}
          onChange={setOpenSection}
          ariaLabel="Roadmap sprint horizon"
          variant="segmented"
        />
        <div className="flex items-center gap-2 text-xs text-ink-secondary">
          <Badge variant={activeSection.badgeVariant}>
            {activeSection.items.length} Modules
          </Badge>
          <span>{activeSection.subtitle}</span>
        </div>
      </div>

      {/* Timeline Task List */}
      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between border-b border-line-default pb-3">
          <h3 className="text-base font-bold text-ink-primary sm:text-lg">
            {activeSection.title}
          </h3>
          <span className="text-xs font-medium text-ink-muted">
            {activeSection.items.filter((i) => completedItemIds.has(i.id)).length} /{" "}
            {activeSection.items.length} completed
          </span>
        </div>

        <ol className="relative space-y-4 border-l-2 border-line-default pl-5 sm:pl-6">
          {activeSection.items.map((item, idx) => {
            const isDone = completedItemIds.has(item.id);

            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.04 }}
                className="relative"
              >
                {/* Timeline node dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[29px] sm:-left-[33px] top-5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                    isDone
                      ? "border-success-fg bg-success-fg text-white"
                      : "border-brand bg-surface"
                  }`}
                />

                <div
                  className={`flex flex-col gap-3 rounded-xl border p-4 transition-all duration-150 ${
                    isDone
                      ? "border-success-border bg-success-bg/60"
                      : "border-line-default bg-surface hover:border-line-strong"
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleItemCompletion(item.id, item.title)}
                        aria-pressed={isDone}
                        aria-label={
                          isDone
                            ? `Mark "${item.title}" as pending`
                            : `Mark "${item.title}" as completed`
                        }
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          isDone
                            ? "border-success-fg bg-success-fg text-white"
                            : "border-line-strong bg-surface hover:border-brand"
                        }`}
                      >
                        {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />}
                      </button>

                      <div>
                        <h4
                          className={`text-sm sm:text-base font-semibold ${
                            isDone
                              ? "line-through text-ink-muted"
                              : "text-ink-primary"
                          }`}
                        >
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-line-default bg-subtle px-2.5 py-1 text-xs font-medium text-ink-secondary">
                      <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      <span>~{item.estimatedHours} hrs</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-default pt-2.5 pl-8">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-medium text-ink-muted">
                        Target Skills:
                      </span>
                      {item.targetSkills.map((sk, idx2) => (
                        <Badge key={idx2} variant="brand">
                          {sk}
                        </Badge>
                      ))}
                    </div>

                    <Badge variant="neutral">
                      {getResourceIcon(item.resourceType)}
                      <span>{item.resourceType}</span>
                    </Badge>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
};
