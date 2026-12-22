/** An emailed code as IAM wants it back: its two groups of four, joined by the dash the email shows. */
export function emailedCode(characters: string): string {
  return `${characters.slice(0, 4)}-${characters.slice(4)}`;
}

/** The authenticator app's key in groups of four, as a person types it into the app. */
export function keyGroups(secret: string): readonly string[] {
  return secret.replace(/\s/g, "").match(/.{1,4}/g) ?? [];
}
