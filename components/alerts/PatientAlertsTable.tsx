"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatDateTime } from "@/lib/utils";
import {
  AlertStatus,
  PatientAlert,
} from "@/types/appwrite.types";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import {
  AlertBadge,
  getAlertStatusStyles,
} from "./AlertBadge";

export const PatientAlertsTable = ({
  alerts,
  onStatusChange,
}: {
  alerts: PatientAlert[];
  onStatusChange: (
    alertId: string,
    status: AlertStatus
  ) => Promise<{ success: boolean; error?: string }>;
}) => {
  const [updatingAlertId, setUpdatingAlertId] = useState<string | null>(null);

  const handleStatusChange = async (
    alertId: string,
    status: AlertStatus
  ) => {
    setUpdatingAlertId(alertId);

    const result = await onStatusChange(alertId, status);

    if (result.success) {
      toast.success("Alert status updated successfully.");
    } else {
      toast.error(result.error ?? "Unable to update the alert status.");
    }

    setUpdatingAlertId(null);
  };

  return (
    <div className="data-table">
      <Table className="shad-table">
        <TableHeader className="bg-dark-200">
          <TableRow className="shad-table-row-header">
            <TableHead>Alert ID</TableHead>
            <TableHead>Patient Name</TableHead>
            <TableHead>Alert Type</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alerts.map((alert) => {
            const isUpdating = updatingAlertId === alert.$id;

            return (
              <TableRow key={alert.$id} className="shad-table-row">
                <TableCell
                  className="max-w-36 truncate font-mono text-xs"
                  title={alert.$id}
                >
                  {alert.$id}
                </TableCell>
                <TableCell className="font-medium">
                  {alert.patientName}
                </TableCell>
                <TableCell>{alert.alertType}</TableCell>
                <TableCell>
                  <AlertBadge type="severity" value={alert.severity} />
                </TableCell>
                <TableCell className="min-w-44">
                  <div className="flex items-center gap-2">
                    <Select
                      value={alert.status}
                      disabled={isUpdating || updatingAlertId !== null}
                      onValueChange={(value: AlertStatus) =>
                        void handleStatusChange(alert.$id, value)
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          "h-9 w-36 border-0 focus:ring-0 focus:ring-offset-0",
                          getAlertStatusStyles(alert.status)
                        )}
                        aria-label={`Status for ${alert.patientName}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="shad-select-content">
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">
                          In Progress
                        </SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    {isUpdating && (
                      <Loader2
                        className="size-4 animate-spin text-green-500"
                        aria-label="Updating alert status"
                      />
                    )}
                  </div>
                </TableCell>
                <TableCell className="min-w-44">
                  {formatDateTime(alert.$createdAt).dateTime}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
