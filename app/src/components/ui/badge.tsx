import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "neutral";
  className?: string;
}

const variantClasses = {
  default: "bg-blue-100 text-blue-800",
  success: "bg-emerald-100 text-emerald-800",
  warning: "bg-yellow-100 text-yellow-800",
  danger: "bg-red-100 text-red-800",
  neutral: "bg-gray-100 text-gray-700",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function scoreBadge(score: number) {
  if (score >= 4.5) return <Badge variant="success">Top Quartile</Badge>;
  if (score >= 4.0) return <Badge variant="success">Above Average</Badge>;
  if (score >= 3.5) return <Badge variant="warning">Average</Badge>;
  if (score >= 3.2) return <Badge variant="warning">Below Average</Badge>;
  return <Badge variant="danger">Needs Attention</Badge>;
}
