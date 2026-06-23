import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_ENDPOINT: z.string().url("NEXT_PUBLIC_ENDPOINT must be a URL"),
  NEXT_PUBLIC_APPWRITE_PROJECT_ID: z
    .string()
    .min(1, "NEXT_PUBLIC_APPWRITE_PROJECT_ID is required"),
});

const parsedClientEnv = clientEnvSchema.safeParse({
  NEXT_PUBLIC_ENDPOINT: process.env.NEXT_PUBLIC_ENDPOINT,
  NEXT_PUBLIC_APPWRITE_PROJECT_ID:
    process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID,
});

if (!parsedClientEnv.success) {
  const details = parsedClientEnv.error.issues
    .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid client environment configuration:\n${details}`);
}

export const clientEnv = parsedClientEnv.data;
