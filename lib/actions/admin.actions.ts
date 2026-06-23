"use server";

import {
  clearAdminSession,
  createAdminSession,
  isValidAdminPasskey,
} from "../admin-auth";

type AdminLoginResult =
  | { success: true }
  | { success: false; error: string };

export const loginAdmin = async (
  passkey: string
): Promise<AdminLoginResult> => {
  if (!isValidAdminPasskey(passkey)) {
    return { success: false, error: "Invalid passkey. Please try again." };
  }

  createAdminSession();
  return { success: true };
};

export const logoutAdmin = async () => {
  clearAdminSession();
};
