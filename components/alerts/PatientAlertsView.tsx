"use client";

import { Models } from "appwrite";
import { AlertCircle, BellRing, RefreshCw, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getPatientAlerts,
  updatePatientAlertStatus,
} from "@/lib/actions/alert.actions";
import { appwriteClient } from "@/lib/appwrite.client";
import {
  AlertStatus,
  PatientAlert,
} from "@/types/appwrite.types";

import { CreatePatientAlertForm } from "./CreatePatientAlertForm";
import { PatientAlertsTable } from "./PatientAlertsTable";

const ALERT_REQUEST_TIMEOUT_MS = 12000;

const withTimeout = async <T,>(
  request: Promise<T>,
  timeoutMs: number
): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("The patient alert request timed out."));
    }, timeoutMs);
  });

  try {
    return await Promise.race([request, timeout]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};

export const PatientAlertsView = ({
  databaseId,
  patientAlertCollectionId,
}: {
  databaseId?: string;
  patientAlertCollectionId?: string;
}) => {
  const [alerts, setAlerts] = useState<PatientAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadAlerts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await withTimeout(
        getPatientAlerts(),
        ALERT_REQUEST_TIMEOUT_MS
      );

      if (result.success) {
        setAlerts(result.alerts);
      } else {
        setAlerts([]);
        setError(result.error);
      }
    } catch (requestError) {
      console.error("Patient alert request failed:", requestError);
      setAlerts([]);
      setError(
        "The Appwrite request timed out. Check the endpoint, project, database, API key permissions, and network connection."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  useEffect(() => {
    if (!appwriteClient || !databaseId || !patientAlertCollectionId) {
      return;
    }

    const channel = `databases.${databaseId}.collections.${patientAlertCollectionId}.documents`;
    const unsubscribe = appwriteClient.subscribe<Models.Document>(
      channel,
      (response) => {
        const alert = response.payload as unknown as PatientAlert;
        const isDeleteEvent = response.events.some((event) =>
          event.endsWith(".delete")
        );

        if (isDeleteEvent) {
          setAlerts((currentAlerts) =>
            currentAlerts.filter(
              (currentAlert) => currentAlert.$id !== alert.$id
            )
          );
          return;
        }

        setAlerts((currentAlerts) => {
          const nextAlerts = currentAlerts.filter(
            (currentAlert) => currentAlert.$id !== alert.$id
          );

          return [alert, ...nextAlerts].sort(
            (firstAlert, secondAlert) =>
              new Date(secondAlert.$createdAt).getTime() -
              new Date(firstAlert.$createdAt).getTime()
          );
        });
        setError(null);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [databaseId, patientAlertCollectionId]);

  const handleAlertCreated = (alert: PatientAlert) => {
    setAlerts((currentAlerts) => [
      alert,
      ...currentAlerts.filter((currentAlert) => currentAlert.$id !== alert.$id),
    ]);
    setError(null);
  };

  const handleStatusChange = async (
    alertId: string,
    status: AlertStatus
  ) => {
    const previousAlert = alerts.find((alert) => alert.$id === alertId);

    if (!previousAlert || previousAlert.status === status) {
      return { success: true };
    }

    setAlerts((currentAlerts) =>
      currentAlerts.map((alert) =>
        alert.$id === alertId ? { ...alert, status } : alert
      )
    );

    const result = await updatePatientAlertStatus(alertId, status);

    if (result.success) {
      setAlerts((currentAlerts) =>
        currentAlerts.map((alert) =>
          alert.$id === alertId ? result.alert : alert
        )
      );
      return { success: true };
    }

    setAlerts((currentAlerts) =>
      currentAlerts.map((alert) =>
        alert.$id === alertId ? previousAlert : alert
      )
    );

    return { success: false, error: result.error };
  };

  const filteredAlerts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return alerts.filter((alert) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        alert.patientName.toLowerCase().includes(normalizedSearch);
      const matchesSeverity =
        severityFilter === "all" || alert.severity === severityFilter;
      const matchesStatus =
        statusFilter === "all" || alert.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [alerts, searchQuery, severityFilter, statusFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    severityFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSeverityFilter("all");
    setStatusFilter("all");
  };

  const pageActions = (
    <div className="flex justify-end">
      <CreatePatientAlertForm onAlertCreated={handleAlertCreated} />
    </div>
  );

  const filterControls = (
    <div className="rounded-lg border border-dark-400 bg-dark-200 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dark-600" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by patient name"
            aria-label="Search alerts by patient name"
            className="shad-input pl-9"
          />
        </div>

        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger
            className="shad-select-trigger w-full lg:w-44"
            aria-label="Filter alerts by severity"
          >
            <SelectValue placeholder="All severities" />
          </SelectTrigger>
          <SelectContent className="shad-select-content">
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger
            className="shad-select-trigger w-full lg:w-44"
            aria-label="Filter alerts by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent className="shad-select-content">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="shad-gray-btn gap-2"
          >
            <X className="size-4" />
            Clear
          </Button>
        )}
      </div>

      <p className="text-12-regular mt-3 text-dark-600" aria-live="polite">
        Showing {filteredAlerts.length} of {alerts.length} alerts
      </p>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-5">
        {pageActions}
        <div
          className="flex min-h-64 items-center justify-center gap-3 rounded-lg border border-dark-400 bg-dark-200 text-dark-700"
          role="status"
        >
          <RefreshCw className="size-5 animate-spin text-green-500" />
          <span>Loading patient alerts...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-5">
        {pageActions}
        <div
          className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-lg border border-red-600 bg-dark-200 p-6 text-center"
          role="alert"
        >
          <AlertCircle className="size-9 text-red-500" />
          <div>
            <h2 className="text-18-bold">Patient alerts could not be loaded</h2>
            <p className="text-14-regular mt-2 text-dark-700">{error}</p>
          </div>
          <Button onClick={() => void loadAlerts()} className="shad-primary-btn">
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="space-y-5">
        {pageActions}
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-dark-500 bg-dark-200 p-6 text-center">
          <BellRing className="size-10 text-dark-600" />
          <h2 className="text-18-bold">No patient alerts</h2>
          <p className="text-14-regular max-w-md text-dark-700">
            New patient alerts will appear here after they are created.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {pageActions}
      {filterControls}
      {filteredAlerts.length === 0 ? (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-dark-500 bg-dark-200 p-6 text-center">
          <Search className="size-9 text-dark-600" />
          <h2 className="text-18-bold">No matching alerts</h2>
          <p className="text-14-regular max-w-md text-dark-700">
            No patient alerts match the current search and filters.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className="shad-gray-btn"
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <PatientAlertsTable
          alerts={filteredAlerts}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
};
