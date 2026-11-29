const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = { name: 100, email: 254, subject: 200, message: 5000 } as const;

export type ContactField = keyof typeof LIMITS;

export function validateContact(
  form: Record<ContactField, string>,
  t: (key: string, params?: Record<string, number>) => string,
) {
  const errors: Partial<Record<ContactField, string>> = {};

  for (const field of Object.keys(LIMITS) as ContactField[]) {
    const value = form[field].trim();
    if (!value) errors[field] = t("contact.fieldRequired");
    else if (value.length > LIMITS[field]) {
      errors[field] = t("contact.fieldTooLong", { max: LIMITS[field] });
    } else if (field === "email" && !EMAIL_RE.test(value)) {
      errors[field] = t("contact.emailInvalid");
    }
  }

  return errors;
}
