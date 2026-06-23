import { describe, expect, it } from "vitest";

import {
  CreatePatientAlertSchema,
  UpdatePatientAlertStatusSchema,
} from "@/lib/validation";

describe("patient alert validation", () => {
  const validAlert = {
    patientName: "Ada Lovelace",
    alertType: "Medication",
    severity: "high" as const,
    description: "Possible adverse medication reaction.",
  };

  it("accepts a valid alert", () => {
    expect(CreatePatientAlertSchema.safeParse(validAlert).success).toBe(true);
  });

  it.each(["patientName", "alertType", "severity", "description"] as const)(
    "requires %s",
    (field) => {
      const invalidAlert = { ...validAlert };
      delete invalidAlert[field];

      expect(CreatePatientAlertSchema.safeParse(invalidAlert).success).toBe(
        false
      );
    }
  );

  it("rejects unsupported severity values", () => {
    expect(
      CreatePatientAlertSchema.safeParse({
        ...validAlert,
        severity: "critical",
      }).success
    ).toBe(false);
  });

  it("accepts supported status updates", () => {
    expect(
      UpdatePatientAlertStatusSchema.safeParse({
        alertId: "alert-1",
        status: "resolved",
      }).success
    ).toBe(true);
  });

  it("rejects unsupported status updates", () => {
    expect(
      UpdatePatientAlertStatusSchema.safeParse({
        alertId: "alert-1",
        status: "closed",
      }).success
    ).toBe(false);
  });
});
