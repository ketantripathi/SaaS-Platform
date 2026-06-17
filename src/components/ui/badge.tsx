import { cn } from "@/lib/utils";
import { LeadStatus, CallStatus } from "@/lib/types";

const leadStatusStyles: Record<LeadStatus, string> = {
  New: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Contacted: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  Qualified: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Lost: "bg-red-500/20 text-red-400 border-red-500/30",
};

const callStatusStyles: Record<CallStatus, string> = {
  Answered: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Missed: "bg-red-500/20 text-red-400 border-red-500/30",
  Voicemail: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: LeadStatus | CallStatus | "default" | "success" | "warning" | "danger";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const styles: Record<string, string> = {
    default: "bg-secondary text-muted-foreground border-border",
    success: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    danger: "bg-red-500/20 text-red-400 border-red-500/30",
    ...leadStatusStyles,
    ...callStatusStyles,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[variant] || styles.default,
        className
      )}
    >
      {children}
    </span>
  );
}
