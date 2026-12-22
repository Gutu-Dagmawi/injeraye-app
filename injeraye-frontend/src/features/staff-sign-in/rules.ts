/**
 * IAM's rule for a password (its `StrongPassword`), mirrored so a person sees what is still missing while they type.
 * The server still decides: this only says what it will ask for.
 *
 * IAM counts characters as Java does: a capital is any upper-case letter, a small letter any lower-case one, a number
 * any decimal digit, and a sign anything else, which includes a space and an Amharic letter.
 */
export const PASSWORD_LENGTH = { min: 12, max: 128 } as const;

export type PasswordRule = "length" | "capital" | "small" | "number" | "sign";

export const PASSWORD_RULES: readonly PasswordRule[] = ["length", "capital", "small", "number", "sign"];

export function passwordRulesMet(password: string): Readonly<Record<PasswordRule, boolean>> {
  let capital = false;
  let small = false;
  let number = false;
  let sign = false;
  for (const unit of password) {
    if (/\p{Lu}/u.test(unit)) capital = true;
    else if (/\p{Ll}/u.test(unit)) small = true;
    else if (/\p{Nd}/u.test(unit)) number = true;
    else sign = true;
  }
  // Java counts UTF-16 units, as `length` does here.
  const length = password.length >= PASSWORD_LENGTH.min && password.length <= PASSWORD_LENGTH.max;
  return { length, capital, small, number, sign };
}

export function passwordAcceptable(password: string): boolean {
  const met = passwordRulesMet(password);
  return PASSWORD_RULES.every((rule) => met[rule]);
}

/**
 * Whether an email looks like one: something, an @, then a domain. IAM checks it properly; this catches the typo
 * before it is sent, so a missing @ is said under the field rather than as a refused request.
 */
export function looksLikeEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+$/u.test(email.trim());
}

/** What is wrong with the email, once the person has tried to go on: nothing typed, or not an email address. */
export function emailMissingOrInvalid(tried: boolean, email: string): "missing" | "invalid" | undefined {
  if (!tried) return undefined;
  if (email.trim() === "") return "missing";
  return looksLikeEmail(email) ? undefined : "invalid";
}
