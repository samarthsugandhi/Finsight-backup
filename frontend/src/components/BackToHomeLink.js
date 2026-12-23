import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Shared accessible navigation link returning users from auth views to the home page. */
export default function BackToHomeLink({ className = "" }) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line/60 bg-paper-raised/70 px-3.5 py-2 text-xs font-editorial font-medium text-ink-soft backdrop-blur-md transition-colors hover:border-horizon/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-horizon ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Back to Home</span>
    </Link>
  );
}
