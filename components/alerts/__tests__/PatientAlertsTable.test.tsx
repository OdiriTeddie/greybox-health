import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PatientAlertsTable } from "@/components/alerts/PatientAlertsTable";
import { PatientAlert } from "@/types/appwrite.types";

const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => toastSuccess(...args),
    error: (...args: unknown[]) => toastError(...args),
  },
}));

const alert = {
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
  description: "Possible adverse medication reaction.",
} as PatientAlert;

describe("PatientAlertsTable", () => {
  beforeEach(() => {
    toastSuccess.mockReset();
    toastError.mockReset();
  });

  it("shows a loading indicator and success toast during a status update", async () => {
    let resolveUpdate:
      | ((result: { success: true }) => void)
      | undefined;
    const onStatusChange = vi.fn(
      () =>
        new Promise<{ success: true }>((resolve) => {
          resolveUpdate = resolve;
        })
    );
    const user = userEvent.setup();

    render(
      <PatientAlertsTable
        alerts={[alert]}
        onStatusChange={onStatusChange}
      />
    );

    await user.click(screen.getByLabelText("Status for Ada Lovelace"));
    await user.click(screen.getByText("Resolved"));

    expect(onStatusChange).toHaveBeenCalledWith("alert-1", "resolved");
    expect(
      screen.getByLabelText("Updating alert status")
    ).toBeInTheDocument();

    resolveUpdate?.({ success: true });

    await waitFor(() =>
      expect(
        screen.queryByLabelText("Updating alert status")
      ).not.toBeInTheDocument()
    );
    expect(toastSuccess).toHaveBeenCalledWith(
      "Alert status updated successfully."
    );
  });

  it("shows an error toast when a status update fails", async () => {
    const onStatusChange = vi.fn().mockResolvedValue({
      success: false,
      error: "Unable to update the alert status.",
    });
    const user = userEvent.setup();

    render(
      <PatientAlertsTable
        alerts={[alert]}
        onStatusChange={onStatusChange}
      />
    );

    await user.click(screen.getByLabelText("Status for Ada Lovelace"));
    await user.click(screen.getByText("In Progress"));

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        "Unable to update the alert status."
      )
    );
  });
});
