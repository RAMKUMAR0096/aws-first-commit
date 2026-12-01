"use client";

import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  Database,
  Lock,
  Inbox,
} from "lucide-react";
import { JobApplication } from "@/lib/mock-data";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import { useAuth, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Tabs, TabItem } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

interface ApplicationTrackerProps {
  applications: JobApplication[];
  onAddApplication: (app: Omit<JobApplication, "id">) => Promise<void>;
  onUpdateStatus: (id: string, newStatus: JobApplication["status"]) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
  isLoading: boolean;
  isMockMode?: boolean;
}

export const ApplicationTracker: React.FC<ApplicationTrackerProps> = ({
  applications,
  onAddApplication,
  onUpdateStatus,
  onDeleteApplication,
  isLoading,
  isMockMode = false,
}) => {
  const { isSignedIn, isLoaded } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [companyName, setCompanyName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [location, setLocation] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [status, setStatus] = useState<JobApplication["status"]>("APPLIED");
  const [jobUrl, setJobUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auth Loading State
  if (!isLoaded) {
    return (
      <Card className="p-6 space-y-4">
        <Skeleton className="h-7 w-56" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="h-44 w-full" />
      </Card>
    );
  }

  // Unauthenticated State Protection
  if (!isSignedIn) {
    return (
      <Card className="p-8 sm:p-12 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/25 bg-brand-soft text-brand">
          <Lock className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="mx-auto max-w-md space-y-2">
          <h3 className="text-xl font-bold text-ink-primary sm:text-2xl">
            Authentication Required
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-ink-secondary">
            Sign in to access your personal AWS DynamoDB application tracker. Each student maintains an isolated workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <SignInButton mode="modal">
            <Button variant="primary" size="lg">
              Sign In to Continue
            </Button>
          </SignInButton>

          <SignUpButton mode="modal">
            <Button variant="secondary" size="lg">
              Create New Account
            </Button>
          </SignUpButton>
        </div>
      </Card>
    );
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !roleTitle) {
      toast.error("Please fill in Company Name and Role Title.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddApplication({
        companyName,
        roleTitle,
        location: location || "Remote",
        salaryRange: salaryRange || "Not Specified",
        appliedDate: new Date().toISOString().split("T")[0],
        status,
        jobUrl,
        notes,
        matchScore: 82,
      });

      setCompanyName("");
      setRoleTitle("");
      setLocation("");
      setSalaryRange("");
      setJobUrl("");
      setNotes("");
      setShowAddForm(false);
    } catch {
      toast.error("Failed to add application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.roleTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.location.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === "ALL") return matchesSearch;
    return matchesSearch && app.status === statusFilter;
  });

  const stats = {
    total: applications.length,
    applied: applications.filter((a) => a.status === "APPLIED").length,
    interview: applications.filter((a) => a.status === "INTERVIEW").length,
    offer: applications.filter((a) => a.status === "OFFER").length,
    rejected: applications.filter((a) => a.status === "REJECTED").length,
  };

  const getStatusSelectClass = (st: JobApplication["status"]) => {
    switch (st) {
      case "OFFER":
        return "border-success-border bg-success-bg text-success-fg";
      case "INTERVIEW":
        return "border-brand/30 bg-brand-soft text-brand";
      case "REJECTED":
        return "border-danger-border bg-danger-bg text-danger-fg";
      default:
        return "border-info-border bg-info-bg text-info-fg";
    }
  };

  const filterTabItems: TabItem<string>[] = [
    { id: "ALL", label: "All", badge: stats.total },
    { id: "APPLIED", label: "Applied", badge: stats.applied },
    { id: "INTERVIEW", label: "Interview", badge: stats.interview },
    { id: "OFFER", label: "Offer", badge: stats.offer },
    { id: "REJECTED", label: "Rejected", badge: stats.rejected },
  ];

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Database className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink-primary sm:text-2xl">
              Job Application Tracker
            </h2>
            {isMockMode && <Badge variant="warning">Session Demo</Badge>}
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Stored securely in AWS DynamoDB table{" "}
            <code className="rounded border border-line-default bg-subtle px-1.5 py-0.5 font-mono text-xs text-brand">
              CareerCopilotTracker
            </code>
          </p>
        </div>

        <Button
          variant={showAddForm ? "secondary" : "primary"}
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showAddForm ? "Cancel Add" : "Log New Application"}</span>
        </Button>
      </Card>

      {/* Statistics Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Card className="p-3.5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Total
          </div>
          <div className="mt-1 text-xl font-bold text-ink-primary">{stats.total}</div>
        </Card>
        <div className="rounded-2xl border border-info-border bg-info-bg p-3.5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-info-fg">
            Applied
          </div>
          <div className="mt-1 text-xl font-bold text-info-fg">{stats.applied}</div>
        </div>
        <div className="rounded-2xl border border-brand/25 bg-brand-soft p-3.5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-brand">
            Interview
          </div>
          <div className="mt-1 text-xl font-bold text-brand">{stats.interview}</div>
        </div>
        <div className="rounded-2xl border border-success-border bg-success-bg p-3.5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-success-fg">
            Offer
          </div>
          <div className="mt-1 text-xl font-bold text-success-fg">{stats.offer}</div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-danger-border bg-danger-bg p-3.5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-danger-fg">
            Rejected
          </div>
          <div className="mt-1 text-xl font-bold text-danger-fg">{stats.rejected}</div>
        </div>
      </div>

      {/* Add New Application Form */}
      {showAddForm && (
        <Card className="border-brand/30 p-5 sm:p-6">
          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-default pb-3">
              <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-ink-primary">
                <Plus className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Add Application to AWS DynamoDB</span>
              </h3>
              <span className="text-xs text-ink-muted">
                Linked automatically to your Clerk account
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Input
                label="Company Name *"
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Amazon / CloudScale"
              />
              <Input
                label="Role Title *"
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g. Software Engineer"
              />
              <Input
                label="Location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru / Remote"
              />
              <Select
                label="Status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as JobApplication["status"])
                }
              >
                <option value="APPLIED">APPLIED</option>
                <option value="INTERVIEW">INTERVIEW</option>
                <option value="OFFER">OFFER</option>
                <option value="REJECTED">REJECTED</option>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Salary Range / Package"
                type="text"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                placeholder="e.g. ₹8L - ₹11L / yr"
              />
              <Input
                label="Job Link / URL"
                type="url"
                value={jobUrl}
                onChange={(e) => setJobUrl(e.target.value)}
                placeholder="https://company.com/careers/job-123"
              />
            </div>

            <Input
              label="Notes / Referral details"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Spoke with recruiter via LinkedIn..."
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Application"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Status Filter Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search applications by company, role, or location"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, role, or location..."
            className="w-full rounded-lg border border-line-default bg-surface pl-9 pr-4 py-2 text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:border-brand"
          />
        </div>

        <Tabs
          items={filterTabItems}
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter applications by status"
          variant="segmented"
        />
      </div>

      {/* Applications Content: Skeleton, EmptyState, Desktop Table + Mobile Cards */}
      {isLoading ? (
        <Card className="p-5 space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </Card>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<Inbox className="h-7 w-7" aria-hidden="true" />}
          title="No applications yet"
          description="Start tracking your placement and SDE job applications by adding your first entry."
          action={
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Application</span>
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-line-default bg-subtle/60 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-5 py-3.5">Company &amp; Role</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Salary</th>
                    <th className="px-5 py-3.5">Applied Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-default">
                  {filteredApps.map((app) => (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-subtle/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-default bg-brand-soft font-bold text-sm text-brand">
                            {app.companyName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 font-semibold text-ink-primary">
                              <span>{app.companyName}</span>
                              {app.jobUrl && (
                                <a
                                  href={app.jobUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Open ${app.companyName} job posting`}
                                  className="rounded p-0.5 text-ink-muted hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                            <div className="text-xs text-ink-secondary">{app.roleTitle}</div>
                            {app.notes && (
                              <div className="mt-0.5 text-xs text-ink-muted italic">
                                &ldquo;{app.notes}&rdquo;
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs text-ink-secondary">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                          <span>{app.location}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs">
                        <span className="font-mono text-ink-primary">
                          {app.salaryRange || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-ink-muted">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{formatDate(app.appliedDate)}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          aria-label={`Update status for ${app.companyName} ${app.roleTitle}`}
                          value={app.status}
                          onChange={(e) =>
                            onUpdateStatus(
                              app.id,
                              e.target.value as JobApplication["status"]
                            )
                          }
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer ${getStatusSelectClass(
                            app.status
                          )}`}
                        >
                          <option value="APPLIED" className="bg-surface text-ink-primary">
                            APPLIED
                          </option>
                          <option value="INTERVIEW" className="bg-surface text-ink-primary">
                            INTERVIEW
                          </option>
                          <option value="OFFER" className="bg-surface text-ink-primary">
                            OFFER
                          </option>
                          <option value="REJECTED" className="bg-surface text-ink-primary">
                            REJECTED
                          </option>
                        </select>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteApplication(app.id)}
                          aria-label={`Delete ${app.companyName} application`}
                          title="Delete Application"
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-bg hover:text-danger-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredApps.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-xs sm:text-sm text-ink-muted"
                      >
                        No applications match the current filter or search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Card List (Zero Horizontal Scroll) */}
          <div className="space-y-3 md:hidden">
            {filteredApps.map((app) => (
              <Card key={app.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-default bg-brand-soft font-bold text-sm text-brand">
                      {app.companyName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-sm text-ink-primary">
                        <span className="truncate">{app.companyName}</span>
                        {app.jobUrl && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${app.companyName} job posting`}
                            className="shrink-0 text-ink-muted hover:text-brand"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                      <div className="truncate text-xs text-ink-secondary">
                        {app.roleTitle}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteApplication(app.id)}
                    aria-label={`Delete ${app.companyName} application`}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-bg hover:text-danger-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {app.notes && (
                  <p className="text-xs text-ink-muted italic">
                    &ldquo;{app.notes}&rdquo;
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-default pt-3 text-xs text-ink-secondary">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                      {app.location}
                    </span>
                    <span className="font-mono text-ink-primary">
                      {app.salaryRange || "N/A"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-ink-muted">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(app.appliedDate)}
                    </span>
                  </div>

                  <select
                    aria-label={`Update status for ${app.companyName} ${app.roleTitle}`}
                    value={app.status}
                    onChange={(e) =>
                      onUpdateStatus(
                        app.id,
                        e.target.value as JobApplication["status"]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand cursor-pointer ${getStatusSelectClass(
                      app.status
                    )}`}
                  >
                    <option value="APPLIED" className="bg-surface text-ink-primary">
                      APPLIED
                    </option>
                    <option value="INTERVIEW" className="bg-surface text-ink-primary">
                      INTERVIEW
                    </option>
                    <option value="OFFER" className="bg-surface text-ink-primary">
                      OFFER
                    </option>
                    <option value="REJECTED" className="bg-surface text-ink-primary">
                      REJECTED
                    </option>
                  </select>
                </div>
              </Card>
            ))}

            {filteredApps.length === 0 && (
              <Card className="p-8 text-center text-xs text-ink-muted">
                No applications match the current filter or search criteria.
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
};
