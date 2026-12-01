"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { ScoreGauge } from "@/components/ScoreGauge";
import { FitAnalyzer } from "@/components/FitAnalyzer";
import { LearningRoadmap } from "@/components/LearningRoadmap";
import { InterviewPrep } from "@/components/InterviewPrep";
import { ApplicationTracker } from "@/components/ApplicationTracker";
import { Tabs, TabItem } from "@/components/ui/Tabs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  MOCK_ANALYSIS_RESULT,
  AnalysisResult,
  JobApplication,
} from "@/lib/mock-data";
import {
  Target,
  Map,
  MessageSquareCode,
  Database,
  Code2,
  UploadCloud,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";

async function parseJsonResponse(res: Response) {
  const text = await res.text();
  if (!text) {
    throw new Error(
      `Server returned an empty response (HTTP ${res.status}). The request may have timed out—please try again.`
    );
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid server response (HTTP ${res.status}). Please try again.`);
  }
}

export default function Home() {
  const { isSignedIn } = useAuth();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [activeTab, setActiveTab] = useState<
    "analyzer" | "roadmap" | "interview" | "tracker"
  >("analyzer");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingApps, setIsLoadingApps] = useState<boolean>(false);
  const [isMockMode, setIsMockMode] = useState<boolean>(false);

  // Fetch authenticated user's applications whenever auth status changes
  useEffect(() => {
    async function loadApps() {
      if (!isSignedIn) {
        setApplications([]);
        return;
      }

      setIsLoadingApps(true);
      try {
        const res = await fetch("/api/applications");
        if (res.status === 401) {
          setApplications([]);
          return;
        }
        const json = await parseJsonResponse(res);
        if (json.success && json.data) {
          setApplications(json.data);
          setIsMockMode(json.isMock);
        }
      } catch {
        console.warn("Unable to load user applications.");
      } finally {
        setIsLoadingApps(false);
      }
    }

    loadApps();
  }, [isSignedIn]);

  // Trigger analysis handler
  const handleAnalyze = async (
    resumeText: string,
    jobDescription: string,
    file?: File | null
  ) => {
    setIsLoading(true);
    toast.info("Analyzing resume against job description via Gemini AI...");

    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append("resumeFile", file);
        formData.append("jobDescription", jobDescription);
        res = await fetch("/api/analyze", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeText, jobDescription }),
        });
      }

      const json = await parseJsonResponse(res);
      if (json.success && json.data) {
        setAnalysis(json.data);
        setIsMockMode(json.isMock);

        toast.success("AI Gap Analysis Completed!", {
          description: `Calculated Match Score: ${json.data.matchScore}%`,
        });

        if (json.data.matchScore >= 75) {
          try {
            const confetti = (await import("canvas-confetti")).default;
            confetti({
              particleCount: 60,
              spread: 60,
              origin: { y: 0.3 },
            });
          } catch {}
        }
      } else {
        throw new Error(json.error || "Analysis failed");
      }
    } catch (error: unknown) {
      console.error("Analysis Error:", error);
      const message =
        error instanceof Error ? error.message : "Unable to complete AI analysis.";
      toast.error(`Analysis failed: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Instant Mock Data Loader for Candidate Resume/JD Analysis
  const handleLoadMockData = () => {
    setAnalysis(MOCK_ANALYSIS_RESULT);
    toast.success("Loaded Sample Candidate Profile!", {
      description: "Sample Resume & Job Description loaded for testing.",
    });
  };

  // Tracker CRUD actions
  const handleAddApplication = async (newApp: Omit<JobApplication, "id">) => {
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newApp),
      });

      if (res.status === 401) {
        toast.error("Please sign in to log job applications.");
        return;
      }

      const json = await parseJsonResponse(res);

      if (json.success && json.data) {
        setApplications((prev) => [json.data, ...prev]);
        toast.success(json.message || "Application saved successfully!");
      } else {
        toast.error(json.error || "Error saving application.");
      }
    } catch {
      toast.error("Error saving application.");
    }
  };

  const handleUpdateStatus = async (
    id: string,
    newStatus: JobApplication["status"]
  ) => {
    try {
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
      );

      const res = await fetch("/api/applications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (res.status === 401) {
        toast.error("Please sign in to update application status.");
        return;
      }

      const json = await parseJsonResponse(res);

      if (json.success) {
        toast.success(`Updated status to ${newStatus}`);
        if (newStatus === "OFFER" || newStatus === "INTERVIEW") {
          try {
            const confetti = (await import("canvas-confetti")).default;
            confetti({ particleCount: 50, spread: 50 });
          } catch {}
        }
      } else {
        toast.error(json.error || "Failed to update status");
      }
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteApplication = async (id: string) => {
    try {
      setApplications((prev) => prev.filter((app) => app.id !== id));
      const res = await fetch(`/api/applications?id=${id}`, { method: "DELETE" });

      if (res.status === 401) {
        toast.error("Please sign in to delete applications.");
        return;
      }

      const json = await parseJsonResponse(res);
      if (json.success) {
        toast.info("Application deleted");
      } else {
        toast.error(json.error || "Failed to delete application");
      }
    } catch {
      toast.error("Failed to delete application");
    }
  };

  const tabItems: TabItem<"analyzer" | "roadmap" | "interview" | "tracker">[] = [
    {
      id: "analyzer",
      label: "1. Fit Analyzer",
      icon: <Target className="h-4 w-4" />,
    },
    {
      id: "roadmap",
      label: "2. Learning Roadmap",
      icon: <Map className="h-4 w-4" />,
      badge: analysis ? `${analysis.missingSkills.length} gaps` : undefined,
      badgeTone: "danger",
    },
    {
      id: "interview",
      label: "3. Interview Prep",
      icon: <MessageSquareCode className="h-4 w-4" />,
      badge: analysis ? analysis.interviewQuestions.length : undefined,
      badgeTone: "neutral",
    },
    {
      id: "tracker",
      label: "4. Job Tracker",
      icon: <Database className="h-4 w-4" />,
      badge: applications.length,
      badgeTone: "neutral",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink-primary">
      <Header onLoadMockData={handleLoadMockData} isMockMode={isMockMode} />

      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {/* Compact 3-Step Onboarding Hero before analysis */}
        {!analysis && activeTab === "analyzer" && (
          <Card variant="subtle" className="p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Placement Readiness Copilot
                </span>
                <h2 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
                  Know your exact skill gaps in 5 seconds.
                </h2>
                <p className="max-w-2xl text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  Compare your resume against any SDE job description to get a verified match score, a 7/14/30-day study plan, and resume-grounded STAR answers.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:shrink-0">
                <div className="flex items-center gap-2.5 rounded-xl border border-line-default bg-surface px-3 py-2.5">
                  <UploadCloud className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-ink-primary">1. Upload</div>
                    <div className="text-xs text-ink-muted">Resume & JD</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-line-default bg-surface px-3 py-2.5">
                  <Target className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-ink-primary">2. Analyze</div>
                    <div className="text-xs text-ink-muted">Score & gaps</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-line-default bg-surface px-3 py-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold text-ink-primary">3. Improve</div>
                    <div className="text-xs text-ink-muted">Roadmap & prep</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Match Score Hero Banner (Visible after analysis) */}
        {analysis && (
          <div className="space-y-3">
            <ScoreGauge
              score={analysis.matchScore}
              matchedCount={analysis.matchedSkills.length}
              partialCount={analysis.partialSkills.length}
              missingCount={analysis.missingSkills.length}
              summary={analysis.summary}
            />
            {activeTab === "analyzer" && (
              <Card
                variant="subtle"
                className="flex flex-col items-start justify-between gap-3 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="text-xs sm:text-sm text-ink-secondary">
                  <span className="font-semibold text-ink-primary">Next step:</span>{" "}
                  Close your {analysis.missingSkills.length} missing skill
                  {analysis.missingSkills.length === 1 ? "" : "s"} with your personalized 7/14/30-day sprint.
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveTab("roadmap")}
                >
                  <span>Open 7-Day Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Card>
            )}
          </div>
        )}

        {/* Accessible Tab Navigation */}
        <Tabs
          items={tabItems}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Career Copilot workspace sections"
          variant="bar"
        />

        {/* Tab Views */}
        <div role="tabpanel" className="pt-1">
          {activeTab === "analyzer" && (
            <FitAnalyzer
              analysis={analysis}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
              onLoadSampleData={handleLoadMockData}
            />
          )}

          {activeTab === "roadmap" &&
            (analysis ? (
              <LearningRoadmap roadmap={analysis.learningRoadmap} />
            ) : (
              <EmptyState
                icon={<Map className="h-7 w-7" aria-hidden="true" />}
                title="No Learning Roadmap Yet"
                description="Upload your resume and target job description in Fit Analyzer to generate a 7, 14, and 30-day study plan."
                action={
                  <Button onClick={() => setActiveTab("analyzer")}>
                    Go to Fit Analyzer
                  </Button>
                }
              />
            ))}

          {activeTab === "interview" &&
            (analysis ? (
              <InterviewPrep questions={analysis.interviewQuestions} />
            ) : (
              <EmptyState
                icon={<MessageSquareCode className="h-7 w-7" aria-hidden="true" />}
                title="No Interview Questions Yet"
                description="Run a resume vs. job description analysis first to unlock tailored technical and behavioral STAR answers."
                action={
                  <Button onClick={() => setActiveTab("analyzer")}>
                    Go to Fit Analyzer
                  </Button>
                }
              />
            ))}

          {activeTab === "tracker" && (
            <ApplicationTracker
              applications={applications}
              onAddApplication={handleAddApplication}
              onUpdateStatus={handleUpdateStatus}
              onDeleteApplication={handleDeleteApplication}
              isLoading={isLoadingApps}
              isMockMode={isMockMode}
            />
          )}
        </div>
      </main>

      <footer className="mt-12 border-t border-line-default bg-surface py-5 text-xs text-ink-muted">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              Built for <strong className="text-ink-primary">Bharat Builds Hackathon 2026</strong>
            </span>
          </div>
          <div>Next.js 15 &bull; Clerk Auth &bull; Gemini AI &bull; AWS DynamoDB</div>
        </div>
      </footer>
    </div>
  );
}
