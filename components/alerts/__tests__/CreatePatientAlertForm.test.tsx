import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CreatePatientAlertForm } from "@/components/alerts/CreatePatientAlertForm";
import { PatientAlert } from "@/types/appwrite.types";

const createPatientAlert = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("@/lib/actions/alert.actions", () => ({
  createPatientAlert: (...args: unknown[]) => createPatientAlert(...args),
}));

vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => toastSuccess(...args),
    error: (...args: unknown[]) => toastError(...args),
  },
}));

const createdAlert = {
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

const completeForm = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Patient Name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Alert Type"), "Medication");
  await user.click(screen.getByLabelText("Severity"));
  await user.click(await screen.findByText("High"));
  await user.type(
    screen.getByLabelText("Description"),
    "Possible adverse medication reaction."
  );
  return user;
};

describe("CreatePatientAlertForm", () => {
  beforeEach(() => {
    createPatientAlert.mockReset();
  });

  it("shows validation errors when required fields are empty", async () => {
    const user = userEvent.setup();
    render(<CreatePatientAlertForm onAlertCreated={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Create Alert" }));
    await user.click(screen.getByRole("button", { name: "Create Alert" }));

    expect(
      await screen.findByText("Patient name must be at least 2 characters")
    ).toBeInTheDocument();
    expect(createPatientAlert).not.toHaveBeenCalled();
  });

  it("creates an alert, calls the callback and shows success", async () => {
    const onAlertCreated = vi.fn();
    createPatientAlert.mockResolvedValue({
      success: true,
      alert: createdAlert,
    });
    render(<CreatePatientAlertForm onAlertCreated={onAlertCreated} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Create Alert" })
    );
    const user = await completeForm();
    await user.click(screen.getByRole("button", { name: "Create Alert" }));

    await waitFor(() =>
      expect(createPatientAlert).toHaveBeenCalledWith({
        patientName: "Ada Lovelace",
        alertType: "Medication",
        severity: "high",
        description: "Possible adverse medication reaction.",
      })
    );
    expect(onAlertCreated).toHaveBeenCalledWith(createdAlert);
    expect(toastSuccess).toHaveBeenCalledWith(
      "Patient alert created successfully."
    );
    expect(
      screen.queryByRole("dialog", { name: "Create Patient Alert" })
    ).not.toBeInTheDocument();
  });

  it("keeps the form open and shows an error when creation fails", async () => {
    createPatientAlert.mockResolvedValue({
      success: false,
      error: "Unable to create the patient alert.",
    });
    render(<CreatePatientAlertForm onAlertCreated={vi.fn()} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Create Alert" })
    );
    const user = await completeForm();
    await user.click(screen.getByRole("button", { name: "Create Alert" }));

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        "Unable to create the patient alert."
      )
    );
    expect(
      screen.getByRole("dialog", { name: "Create Patient Alert" })
    ).toBeInTheDocument();
  });
});
