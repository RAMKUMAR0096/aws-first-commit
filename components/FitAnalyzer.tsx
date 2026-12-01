"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Zap,
  FileCheck,
  ChevronRight,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnalysisResult, MOCK_RESUME_TEXT, MOCK_JOB_DESCRIPTION } from "@/lib/mock-data";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";

interface FitAnalyzerProps {
  analysis: AnalysisResult | null;
  onAnalyze: (resumeText: string, jobDescription: string, file?: File | null) => Promise<void>;
  isLoading: boolean;
  onLoadSampleData: () => void;
}

export const FitAnalyzer: React.FC<FitAnalyzerProps> = ({
  analysis,
  onAnalyze,
  isLoading,
  onLoadSampleData,
}) => {
  const [activeTab, setActiveTab] = useState<"file" | "text">("file");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasResume = Boolean(selectedFile || resumeText.trim().length > 0);
  const hasJobDescription = Boolean(jobDescription.trim().length > 0);
  const isSubmitDisabled = isLoading || !hasResume || !hasJobDescription;

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === "application/pdf" || file.type.includes("text")) {
        setSelectedFile(file);
        toast.success(`Uploaded ${file.name}`);
      } else {
        toast.error("Please upload a PDF or Text (.txt) document.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      toast.success(`Selected ${file.name}`);
    }
  };

  const handleFillSample = () => {
    setResumeText(MOCK_RESUME_TEXT);
    setJobDescription(MOCK_JOB_DESCRIPTION);
    setActiveTab("text");
    onLoadSampleData();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasResume) {
      toast.error("Please upload your resume file or paste your resume text.");
      return;
    }
    if (!hasJobDescription) {
      toast.error("Please paste the target Job Description.");
      return;
    }

    onAnalyze(resumeText, jobDescription, selectedFile);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  };

  return (
    <div className="space-y-8">
      {/* Input Section Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Card: Resume Input */}
        <Card className="flex flex-col justify-between p-5 sm:p-6 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-default pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand shrink-0" aria-hidden="true" />
                <h3 className="text-base font-semibold text-ink-primary">
                  Student Resume
                </h3>
              </div>

              <div
                role="tablist"
                aria-label="Resume input method"
                className="flex rounded-lg border border-line-default bg-subtle p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "file"}
                  onClick={() => setActiveTab("file")}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    activeTab === "file"
                      ? "bg-surface text-ink-primary shadow-sm"
                      : "text-ink-muted hover:text-ink-primary"
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "text"}
                  onClick={() => setActiveTab("text")}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    activeTab === "text"
                      ? "bg-surface text-ink-primary shadow-sm"
                      : "text-ink-muted hover:text-ink-primary"
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {activeTab === "file" ? (
                <>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload resume file (PDF or TXT)"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleFileDrop}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                      isDragging
                        ? "border-brand bg-brand-soft"
                        : selectedFile
                        ? "border-success-border bg-success-bg"
                        : "border-line-strong bg-subtle/40 hover:border-brand/60 hover:bg-subtle/80"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.txt,.doc,.docx"
                      className="sr-only"
                      aria-label="Resume file input"
                      onChange={handleFileSelect}
                    />
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft text-brand mb-2.5">
                      {selectedFile ? (
                        <FileCheck className="h-5 w-5 text-success-fg" aria-hidden="true" />
                      ) : (
                        <UploadCloud className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-ink-primary">
                      {selectedFile
                        ? "Resume attached — click to replace"
                        : "Drag and drop your resume (PDF or TXT)"}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      or click / press Enter to browse files
                    </p>
                  </div>

                  {selectedFile && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-success-border bg-success-bg px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileCheck className="h-4 w-4 shrink-0 text-success-fg" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-success-fg">
                            {selectedFile.name}
                          </div>
                          <div className="text-xs text-ink-secondary">
                            {(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready for extraction
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        aria-label={`Remove ${selectedFile.name}`}
                        className="rounded-lg p-1 text-ink-secondary hover:bg-surface hover:text-danger-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <label htmlFor="resume-text-input" className="sr-only">
                    Paste your resume text
                  </label>
                  <textarea
                    id="resume-text-input"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your complete resume plain text here..."
                    className="h-[190px] w-full rounded-xl border border-line-default bg-surface p-3.5 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-xs text-ink-muted">
              {hasResume ? "Resume ready" : "Upload PDF or paste text to enable analysis."}
            </span>
            <button
              type="button"
              onClick={handleFillSample}
              className="text-xs font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded cursor-pointer"
            >
              Use Sample Resume &amp; JD
            </button>
          </div>
        </Card>

        {/* Right Card: Job Description Input */}
        <Card className="flex flex-col justify-between p-5 sm:p-6 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-default pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
                <label
                  htmlFor="jd-text-input"
                  className="text-base font-semibold text-ink-primary"
                >
                  Target Job Description
                </label>
              </div>
              <Badge variant="success">Target Role</Badge>
            </div>

            <div className="mt-4">
              <textarea
                id="jd-text-input"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description, required skills, and qualifications here..."
                className="h-[190px] w-full rounded-xl border border-line-default bg-surface p-3.5 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-ink-muted">
                <span>
                  {!hasResume && !hasJobDescription
                    ? "Add both Resume and Job Description to analyze."
                    : !hasResume
                    ? "Resume required."
                    : !hasJobDescription
                    ? "Job Description required."
                    : "Ready for AI Gap Analysis."}
                </span>
                <span className="font-mono">
                  {jobDescription.trim().length} chars
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitDisabled}
              isLoading={isLoading}
              title={
                isSubmitDisabled
                  ? "Please provide both Resume and Job Description to enable submit"
                  : "Run AI Gap Analysis"
              }
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <span>Gemini Analyzing...</span>
              ) : (
                <>
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>Analyze Gap Matrix</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* Loading Progress Preview while Gemini Runs */}
      {isLoading && (
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-ink-primary">
                Auditing resume against job requirements...
              </h3>
              <p className="text-xs text-ink-muted">
                Extracting skills, computing match index, and building your 7/14/30-day roadmap.
              </p>
            </div>
            <Badge variant="brand">In Progress</Badge>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </Card>
      )}

      {/* Skill Matrix Columns (Matched, Partial, Missing) */}
      {analysis && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-ink-primary">
                  Skill Match &amp; Gap Matrix
                </h3>
                <Badge variant="neutral">Strictly Verified</Badge>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary">
                Audited candidate competencies compared against target role requirements.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <ShieldCheck className="h-4 w-4 text-success-fg" aria-hidden="true" />
              Zero Hallucination Guarantee
            </span>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-5 lg:grid-cols-3"
          >
            {/* Column 1: Matched Skills */}
            <motion.div variants={itemVariants} className="flex">
              <Card className="flex w-full flex-col border-t-4 border-t-success-fg p-5">
                <div className="flex items-center justify-between border-b border-line-default pb-3">
                  <div className="flex items-center gap-2 text-success-fg">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <h4 className="text-sm font-bold tracking-wide text-ink-primary uppercase">
                      Matched Skills
                    </h4>
                  </div>
                  <Badge variant="success">{analysis.matchedSkills.length}</Badge>
                </div>

                <div className="mt-4 flex-1 space-y-2">
                  {analysis.matchedSkills.map((skill, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl border border-success-border bg-success-bg px-3 py-2.5 text-xs sm:text-sm font-medium text-success-fg"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{skill}</span>
                    </div>
                  ))}
                  {analysis.matchedSkills.length === 0 && (
                    <p className="text-xs text-ink-muted italic">
                      No exact skill matches identified.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>

            {/* Column 2: Partial Skills */}
            <motion.div variants={itemVariants} className="flex">
              <Card className="flex w-full flex-col border-t-4 border-t-warning-fg p-5">
                <div className="flex items-center justify-between border-b border-line-default pb-3">
                  <div className="flex items-center gap-2 text-warning-fg">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                    <h4 className="text-sm font-bold tracking-wide text-ink-primary uppercase">
                      Partial Matches
                    </h4>
                  </div>
                  <Badge variant="warning">{analysis.partialSkills.length}</Badge>
                </div>

                <div className="mt-4 flex-1 space-y-2.5">
                  {analysis.partialSkills.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-1 rounded-xl border border-warning-border bg-warning-bg p-3 text-xs"
                    >
                      <div className="flex items-center gap-2 font-semibold text-warning-fg">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.skill}</span>
                      </div>
                      <p className="pl-5 text-xs leading-relaxed text-ink-secondary">
                        {item.gap}
                      </p>
                    </div>
                  ))}
                  {analysis.partialSkills.length === 0 && (
                    <p className="text-xs text-ink-muted italic">
                      No partial skill gaps found.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>

            {/* Column 3: Missing Skills */}
            <motion.div variants={itemVariants} className="flex">
              <Card className="flex w-full flex-col border-t-4 border-t-danger-fg p-5">
                <div className="flex items-center justify-between border-b border-line-default pb-3">
                  <div className="flex items-center gap-2 text-danger-fg">
                    <XCircle className="h-5 w-5" aria-hidden="true" />
                    <h4 className="text-sm font-bold tracking-wide text-ink-primary uppercase">
                      Missing Skills
                    </h4>
                  </div>
                  <Badge variant="danger">{analysis.missingSkills.length}</Badge>
                </div>

                <div className="mt-4 flex-1 space-y-2">
                  {analysis.missingSkills.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-2 rounded-xl border border-danger-border bg-danger-bg px-3 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 font-semibold text-danger-fg min-w-0">
                        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.skill}</span>
                      </div>
                      <Badge
                        variant={
                          item.priority === "HIGH"
                            ? "danger"
                            : item.priority === "MEDIUM"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {item.priority}
                      </Badge>
                    </div>
                  ))}
                  {analysis.missingSkills.length === 0 && (
                    <p className="text-xs text-ink-muted italic">
                      Zero missing skills! Perfect candidate fit.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
