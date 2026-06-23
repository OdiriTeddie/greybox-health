import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PatientAlertsView } from "@/components/alerts/PatientAlertsView";
import { PatientAlert } from "@/types/appwrite.types";

const getPatientAlerts = vi.fn();
const updatePatientAlertStatus = vi.fn();
const subscribe = vi.fn();
const unsubscribe = vi.fn();

vi.mock("@/lib/actions/alert.actions", () => ({
  getPatientAlerts: (...args: unknown[]) => getPatientAlerts(...args),
  updatePatientAlertStatus: (...args: unknown[]) =>
    updatePatientAlertStatus(...args),
}));

vi.mock("@/lib/appwrite.client", () => ({
  appwriteClient: {
    subscribe: (...args: unknown[]) => subscribe(...args),
  },
}));

vi.mock("@/components/alerts/CreatePatientAlertForm", () => ({
  CreatePatientAlertForm: () => <button>Create Alert</button>,
}));

vi.mock("@/components/alerts/PatientAlertsTable", () => ({
  PatientAlertsTable: ({
    alerts,
  }: {
    alerts: PatientAlert[];
  }) => (
    <ul>
      {alerts.map((alert) => (
        <li key={alert.$id}>
          {alert.patientName} - {alert.severity} - {alert.status}
        </li>
      ))}
    </ul>
  ),
}));

const createAlert = (
  overrides: Partial<PatientAlert> = {}
): PatientAlert =>
  ({
    $id: "alert-1",
    $createdAt: "2026-06-18T10:00:00.000Z",
    $updatedAt: "2026-06-18T10:00:00.000Z",
    $permissions: [],
    $databaseId: "database",
    $collectionId: "alerts",
    patientName: "Ada Lovelace",
    alertType: "Medication",
    severity: "high",
    status: "open",
    description: "Medication reaction.",
    ...overrides,
  }) as PatientAlert;

describe("PatientAlertsView", () => {
  beforeEach(() => {
    subscribe.mockReturnValue(unsubscribe);
  });

  it("shows loading and then an empty state", async () => {
    let resolveRequest:
      | ((value: { success: true; alerts: PatientAlert[] }) => void)
      | undefined;
    getPatientAlerts.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    render(
      <PatientAlertsView
        databaseId="database"
        patientAlertCollectionId="alerts"
      />
    );

    expect(screen.getByText("Loading patient alerts...")).toBeInTheDocument();

    resolveRequest?.({ success: true, alerts: [] });

    expect(await screen.findByText("No patient alerts")).toBeInTheDocument();
  });

  it("shows an error state when loading fails", async () => {
    getPatientAlerts.mockResolvedValue({
      success: false,
      error: "Unable to load patient alerts.",
    });

    render(
      <PatientAlertsView
        databaseId="database"
        patientAlertCollectionId="alerts"
      />
    );

    expect(
      await screen.findByText("Patient alerts could not be loaded")
    ).toBeInTheDocument();
    expect(screen.getByText("Unable to load patient alerts.")).toBeInTheDocument();
  });

  it("renders alerts and applies combined search and filters", async () => {
    getPatientAlerts.mockResolvedValue({
      success: true,
      alerts: [
        createAlert(),
        createAlert({
          $id: "alert-2",
          patientName: "Grace Hopper",
          severity: "low",
          status: "resolved",
        }),
      ],
    });

    render(
      <PatientAlertsView
        databaseId="database"
        patientAlertCollectionId="alerts"
      />
    );

    expect(await screen.findByText(/Ada Lovelace/)).toBeInTheDocument();
    expect(screen.getByText(/Grace Hopper/)).toBeInTheDocument();

    await userEvent.type(
      screen.getByLabelText("Search alerts by patient name"),
      "grace"
    );
    fireEvent.click(screen.getByLabelText("Filter alerts by severity"));
    fireEvent.click(await screen.findByText("Low"));
    fireEvent.click(screen.getByLabelText("Filter alerts by status"));
    fireEvent.click(await screen.findByText("Resolved"));

    expect(screen.queryByText(/Ada Lovelace/)).not.toBeInTheDocument();
    expect(screen.getByText(/Grace Hopper/)).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 alerts")).toBeInTheDocument();
  });

  it("handles realtime create, update, delete and unsubscribes", async () => {
    const initialAlert = createAlert();
    getPatientAlerts.mockResolvedValue({
      success: true,
      alerts: [initialAlert],
    });
    let realtimeHandler:
      | ((response: { events: string[]; payload: PatientAlert }) => void)
      | undefined;
    subscribe.mockImplementation(
      (
        _channel: string,
        handler: (response: {
          events: string[];
          payload: PatientAlert;
        }) => void
      ) => {
        realtimeHandler = handler;
        return unsubscribe;
      }
    );

    const { unmount } = render(
      <PatientAlertsView
        databaseId="database"
        patientAlertCollectionId="alerts"
      />
    );

    expect(await screen.findByText(/Ada Lovelace/)).toBeInTheDocument();
    expect(subscribe).toHaveBeenCalledWith(
      "databases.database.collections.alerts.documents",
      expect.any(Function)
    );

    realtimeHandler?.({
      events: ["databases.*.collections.*.documents.*.create"],
      payload: createAlert({ $id: "alert-2", patientName: "Grace Hopper" }),
    });
    expect(await screen.findByText(/Grace Hopper/)).toBeInTheDocument();

    realtimeHandler?.({
      events: ["databases.*.collections.*.documents.*.update"],
      payload: createAlert({ status: "resolved" }),
    });
    await waitFor(() =>
      expect(screen.getByText(/Ada Lovelace - high - resolved/)).toBeInTheDocument()
    );

    realtimeHandler?.({
      events: ["databases.*.collections.*.documents.*.delete"],
      payload: createAlert({ $id: "alert-2", patientName: "Grace Hopper" }),
    });
    await waitFor(() =>
      expect(screen.queryByText(/Grace Hopper/)).not.toBeInTheDocument()
    );

    unmount();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
