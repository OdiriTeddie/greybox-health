"use client";

import { Client } from "appwrite";

import { clientEnv } from "./env.client";

export const appwriteClient = new Client()
  .setEndpoint(clientEnv.NEXT_PUBLIC_ENDPOINT)
  .setProject(clientEnv.NEXT_PUBLIC_APPWRITE_PROJECT_ID);
