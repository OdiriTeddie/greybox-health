import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { serverEnv } from "./env.server";

const ADMIN_SESSION_COOKIE = "greybox_admin_session";
const ADMIN_SESSION_VALUE = "admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

const signSession = (value: string) =>
  createHmac("sha256", serverEnv.ADMIN_SESSION_SECRET)
    .update(value)
    .digest("hex");

const sessionToken = `${ADMIN_SESSION_VALUE}.${signSession(
  ADMIN_SESSION_VALUE
)}`;

export const isValidAdminPasskey = (passkey: string) => {
  const supplied = Buffer.from(passkey);
  const expected = Buffer.from(serverEnv.ADMIN_PASSKEY);

  return (
    supplied.length === expected.length &&
    timingSafeEqual(supplied, expected)
  );
};

export const createAdminSession = () => {
  cookies().set(ADMIN_SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
};

export const clearAdminSession = () => {
  cookies().delete(ADMIN_SESSION_COOKIE);
};

export const isAdminAuthenticated = () => {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    return false;
  }

  const [value, signature] = token.split(".");

  if (!value || !signature || value !== ADMIN_SESSION_VALUE) {
    return false;
  }

  const supplied = Buffer.from(signature);
  const expected = Buffer.from(signSession(value));

  return (
    supplied.length === expected.length &&
    timingSafeEqual(supplied, expected)
  );
};

export const requireAdmin = () => {
  if (!isAdminAuthenticated()) {
    throw new Error("UNAUTHORIZED");
  }
};
