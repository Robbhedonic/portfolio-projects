import { describe, expect, it } from "vitest";
import { validateContact } from "@/lib/contact-validation";
import { translate } from "@/lib/i18n";
import en from "@/locales/en.json";

const t = (k: string, p?: Record<string, number>) => translate(en, k, p);
const ok = { name: "Ana", email: "ana@example.com", subject: "Hi", message: "Hello" };

describe("contact form rules", () => {
  it("accepts a complete form", () => expect(validateContact(ok, t)).toEqual({}));
  it("requires every field", () =>
    expect(
      Object.keys(validateContact({ name: "", email: "", subject: "", message: "" }, t)),
    ).toHaveLength(4));
  it("rejects an invalid email", () =>
    expect(validateContact({ ...ok, email: "nope" }, t).email).toBe("E-mail must be valid"));
  it("caps name at 100 characters", () =>
    expect(validateContact({ ...ok, name: "a".repeat(101) }, t).name).toBe(
      "Maximum 100 characters",
    ));
});
