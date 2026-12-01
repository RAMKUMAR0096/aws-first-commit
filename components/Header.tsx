"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Cpu, Database, Sun, Moon, ArrowUpRight } from "lucide-react";
import { SignInButton, SignUpButton, UserButton, Show } from "@clerk/nextjs";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface HeaderProps {
  onLoadMockData: () => void;
  isMockMode?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadMockData,
  isMockMode = false,
}) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    document.documentElement.classList.toggle("dark", nextIsDark);
    try {
      localStorage.setItem("theme", nextIsDark ? "dark" : "light");
    } catch {}
  };

  const triggerConfetti = async () => {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.2 },
        colors: ["#6366f1", "#10b981", "#3b82f6", "#ec4899"],
      });
    } catch {}
    onLoadMockData();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line-default bg-glass backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left Brand Identity */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-ink-primary sm:text-lg">
                AI Career Copilot
              </h1>
              <Badge variant="brand" className="hidden xs:inline-flex sm:inline-flex">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Student Edition
              </Badge>
              {isMockMode && (
                <Badge variant="warning" title="Using demo/session fallback data">
                  Demo Mode
                </Badge>
              )}
            </div>
            <p className="hidden truncate text-xs text-ink-muted sm:block">
              Zero-Hallucination Gemini Career Engine &bull; AWS DynamoDB
            </p>
          </div>
        </div>

        {/* Right Actions & Auth */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Compact Status Pills on large screens */}
          <div className="hidden items-center gap-2 xl:flex">
            <Badge variant="neutral">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Gemini AI
            </Badge>
            <Badge variant="neutral">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              AWS DynamoDB
            </Badge>
          </div>

          {/* Load Demo Data */}
          <Button
            variant="secondary"
            size="sm"
            onClick={triggerConfetti}
            title="Instantly load pre-configured student candidate resume & JD for quick demo"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            <span>Load Demo</span>
            <ArrowUpRight className="hidden h-3 w-3 text-ink-muted sm:inline" aria-hidden="true" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="w-8 px-0 border border-line-default"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-warning-fg" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
            )}
          </Button>

          {/* Clerk Auth */}
          <div className="flex items-center gap-2 border-l border-line-default pl-2">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <Button variant="secondary" size="sm">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="primary" size="sm">
                  Sign Up
                </Button>
              </SignUpButton>
            </Show>

            <Show when="signed-in">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 rounded-lg ring-2 ring-brand/30",
                  },
                }}
              />
            </Show>
          </div>
        </div>
      </div>
    </header>
  );
};
