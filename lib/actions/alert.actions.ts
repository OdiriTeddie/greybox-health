"use server";

import { ID, Query } from "node-appwrite";

import {
  CreatePatientAlertSchema,
  UpdatePatientAlertStatusSchema,
} from "@/lib/validation";
import { AlertStatus, PatientAlert } from "@/types/appwrite.types";

import { requireAdmin } from "../admin-auth";
import {
  DATABASE_ID,
  PATIENT_ALERT_COLLECTION_ID,
  databases,
} from "../appwrite.config";
import { parseStringify } from "../utils";

type AlertListResult =
  | { success: true; alerts: PatientAlert[] }
  | { success: false; error: string };

type CreateAlertResult =
  | { success: true; alert: PatientAlert }
  | { success: false; error: string };

type UpdateAlertStatusResult =
  | { success: true; alert: PatientAlert }
  | { success: false; error: string };

export type CreatePatientAlertInput = {
  patientName: string;
  alertType: string;
  severity: "low" | "medium" | "high";
  description: string;
};

export const getPatientAlerts = async (): Promise<AlertListResult> => {
  try {
    requireAdmin();
  } catch {
    return { success: false, error: "Admin authentication is required." };
  }

  try {
    const response = await databases.listDocuments(
      DATABASE_ID,
      PATIENT_ALERT_COLLECTION_ID,
      [Query.orderDesc("$createdAt")]
    );

    return {
      success: true,
      alerts: parseStringify(response.documents) as PatientAlert[],
    };
  } catch (error) {
    console.error("Failed to retrieve patient alerts:", error);

    return {
      success: false,
      error: "Unable to load patient alerts. Please try again.",
    };
  }
};

export const createPatientAlert = async (
  input: CreatePatientAlertInput
): Promise<CreateAlertResult> => {
  try {
    requireAdmin();
  } catch {
    return { success: false, error: "Admin authentication is required." };
  }

  const validation = CreatePatientAlertSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      error: "The alert details are invalid. Please review the form.",
    };
  }

  try {
    const alert = await databases.createDocument(
      DATABASE_ID,
      PATIENT_ALERT_COLLECTION_ID,
      ID.unique(),
      {
        ...validation.data,
        status: "open",
      }
    );

    return {
      success: true,
      alert: parseStringify(alert) as PatientAlert,
    };
  } catch (error) {
    console.error("Failed to create patient alert:", error);

    return {
      success: false,
      error: "Unable to create the patient alert. Please try again.",
    };
  }
};

export const updatePatientAlertStatus = async (
  alertId: string,
  status: AlertStatus
): Promise<UpdateAlertStatusResult> => {
  try {
    requireAdmin();
  } catch {
    return { success: false, error: "Admin authentication is required." };
  }

  const validation = UpdatePatientAlertStatusSchema.safeParse({
    alertId,
    status,
  });

  if (!validation.success) {
    return {
      success: false,
      error: "The selected alert status is invalid.",
    };
  }

  try {
    const alert = await databases.updateDocument(
      DATABASE_ID,
      PATIENT_ALERT_COLLECTION_ID,
      validation.data.alertId,
      { status: validation.data.status }
    );

    return {
      success: true,
      alert: parseStringify(alert) as PatientAlert,
    };
  } catch (error) {
    console.error("Failed to update patient alert status:", error);

    return {
      success: false,
      error: "Unable to update the alert status. Please try again.",
    };
  }
};
