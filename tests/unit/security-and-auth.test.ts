import { describe, expect, it } from "vitest";
import { hasPermission } from "@/lib/auth/permissions";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth/session";
import { checkRateLimit, isDuplicateSubmission } from "@/lib/security/rate-limit";
import { enquiryInputSchema } from "@/lib/validation/schemas";

describe("Security, Auth, RBAC & Validation", () => {
  it("hashes passwords with scrypt and verifies correctly", () => {
    const hash = hashPassword("AkAdmin@2026!");
    expect(verifyPassword("AkAdmin@2026!", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("signs session tokens and rejects tampered payloads", () => {
    const token = signSessionToken({
      id: "usr-1",
      email: "test@example.com",
      full_name: "Test User",
      role: "admin",
      preferred_language: "en",
    });
    const verified = verifySessionToken(token);
    expect(verified?.email).toBe("test@example.com");
    expect(verified?.role).toBe("admin");

    const tampered = `${token.slice(0, -3)}xxx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("enforces granular RBAC permissions per staff role", () => {
    expect(hasPermission("super_admin", "team:manage")).toBe(true);
    expect(hasPermission("admin", "properties:publish")).toBe(true);
    expect(hasPermission("admin", "team:manage")).toBe(false);
    expect(hasPermission("sales_executive", "leads:update")).toBe(true);
    expect(hasPermission("sales_executive", "properties:publish")).toBe(false);
    expect(hasPermission("content_manager", "blog:manage")).toBe(true);
    expect(hasPermission("content_manager", "leads:read")).toBe(false);
    expect(hasPermission("customer", "admin:access")).toBe(false);
  });

  it("validates enquiry inputs, rejects bad phone/consent/honeypot", () => {
    const badPhone = enquiryInputSchema.safeParse({
      full_name: "Ravi",
      phone: "12345",
      consent_accepted: true,
    });
    expect(badPhone.success).toBe(false);

    const noConsent = enquiryInputSchema.safeParse({
      full_name: "Ravi Kumar",
      phone: "+91-9848012345",
      consent_accepted: false,
    });
    expect(noConsent.success).toBe(false);

    const honeypotTriggered = enquiryInputSchema.safeParse({
      full_name: "Bot",
      phone: "9848012345",
      consent_accepted: true,
      website_url: "https://spam.invalid",
    });
    expect(honeypotTriggered.success).toBe(false);

    const valid = enquiryInputSchema.safeParse({
      full_name: "Ravi Kumar",
      phone: "+91 9848012345",
      consent_accepted: true,
      message: "<script>alert(1)</script>Hello",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.message).not.toContain("<script>");
    }
  });

  it("enforces rate limiting and duplicate submission cooldown", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);

    const dupKey = `test-dup-${Date.now()}`;
    expect(isDuplicateSubmission(dupKey, 10_000)).toBe(false);
    expect(isDuplicateSubmission(dupKey, 10_000)).toBe(true);
  });
});
