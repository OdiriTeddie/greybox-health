import { cn } from "@/lib/utils";
import {
  AlertSeverity,
  AlertStatus,
} from "@/types/appwrite.types";

const severityStyles: Record<AlertSeverity, string> = {
  low: "bg-green-600 text-green-500",
  medium: "bg-blue-600 text-blue-500",
  high: "bg-red-600 text-red-500",
};

const statusStyles: Record<AlertStatus, string> = {
  open: "bg-red-600 text-red-500",
  in_progress: "bg-blue-600 text-blue-500",
  resolved: "bg-green-600 text-green-500",
};

const labels: Record<AlertSeverity | AlertStatus, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
};

type AlertBadgeProps =
  | {
      type: "severity";
      value: AlertSeverity;
      className?: string;
    }
  | {
      type: "status";
      value: AlertStatus;
      className?: string;
    };

export const AlertBadge = ({
  type,
  value,
  className,
}: AlertBadgeProps) => {
  const colorClass =
    type === "severity"
      ? severityStyles[value as AlertSeverity]
      : statusStyles[value as AlertStatus];

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1 text-12-semibold",
        colorClass,
        className
      )}
    >
      {labels[value]}
    </span>
  );
};

export const getAlertStatusStyles = (status: AlertStatus) =>
  statusStyles[status];
