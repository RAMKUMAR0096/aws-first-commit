import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft, Cpu } from "lucide-react";

const clerkAppearance = {
  variables: {
    colorPrimary: "var(--brand-primary)",
    colorBackground: "var(--bg-surface)",
    colorText: "var(--text-primary)",
    colorTextSecondary: "var(--text-secondary)",
    colorInputBackground: "var(--bg-surface)",
    colorInputText: "var(--text-primary)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full max-w-md",
    card: "bg-surface border border-line-default shadow-[var(--shadow-elevated)] rounded-2xl",
    headerTitle: "text-ink-primary font-bold",
    headerSubtitle: "text-ink-secondary",
    socialButtonsBlockButton:
      "border border-line-default bg-surface text-ink-primary hover:bg-subtle",
    formFieldLabel: "text-ink-secondary font-medium",
    formFieldInput:
      "border border-line-default bg-surface text-ink-primary focus:ring-2 focus:ring-brand",
    formButtonPrimary:
      "bg-brand hover:bg-brand-hover text-white font-semibold shadow-sm",
    footerActionLink: "text-brand hover:underline font-semibold",
    dividerLine: "bg-line-default",
    dividerText: "text-ink-muted",
  },
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-subtle hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Copilot</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-white">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-bold text-ink-primary">
            AI Career Copilot
          </span>
        </div>
      </div>

      <SignUp appearance={clerkAppearance} />
    </div>
  );
}
