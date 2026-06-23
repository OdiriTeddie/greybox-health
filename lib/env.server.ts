import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_ENDPOINT: z.string().url("NEXT_PUBLIC_ENDPOINT must be a URL"),
  PROJECT_ID: z.string().min(1, "PROJECT_ID is required"),
  API_KEY: z.string().min(1, "API_KEY is required"),
  DATABASE_ID: z.string().min(1, "DATABASE_ID is required"),
  PATIENT_COLLECTION_ID: z.string().min(1, "PATIENT_COLLECTION_ID is required"),
  APPOINTMENT_COLLECTION_ID: z
    .string()
    .min(1, "APPOINTMENT_COLLECTION_ID is required"),
  PATIENT_ALERT_COLLECTION_ID: z
    .string()
    .min(1, "PATIENT_ALERT_COLLECTION_ID is required"),
  NEXT_PUBLIC_BUCKET_ID: z.string().min(1, "NEXT_PUBLIC_BUCKET_ID is required"),
  ADMIN_PASSKEY: z
    .string()
    .length(6, "ADMIN_PASSKEY must contain 6 characters"),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(32, "ADMIN_SESSION_SECRET must contain at least 32 characters"),
  DOCTOR_COLLECTION_ID: z.string().optional(),
});

const parsedServerEnv = serverEnvSchema.safeParse({
  NEXT_PUBLIC_ENDPOINT: process.env.NEXT_PUBLIC_ENDPOINT,
  PROJECT_ID:
    process.env.PROJECT_ID ?? process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID,
  API_KEY: process.env.API_KEY,
  DATABASE_ID: process.env.DATABASE_ID,
  PATIENT_COLLECTION_ID: process.env.PATIENT_COLLECTION_ID,
  APPOINTMENT_COLLECTION_ID: process.env.APPOINTMENT_COLLECTION_ID,
  PATIENT_ALERT_COLLECTION_ID: process.env.PATIENT_ALERT_COLLECTION_ID,
  NEXT_PUBLIC_BUCKET_ID: process.env.NEXT_PUBLIC_BUCKET_ID,
  ADMIN_PASSKEY: process.env.ADMIN_PASSKEY,
  ADMIN_SESSION_SECRET:
    process.env.ADMIN_SESSION_SECRET ?? process.env.API_KEY,
  DOCTOR_COLLECTION_ID: process.env.DOCTOR_COLLECTION_ID,
});

if (!parsedServerEnv.success) {
  const details = parsedServerEnv.error.issues
    .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid server environment configuration:\n${details}`);
}

export const serverEnv = parsedServerEnv.data;
