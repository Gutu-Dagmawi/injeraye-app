/** Joins the class names that apply and skips the rest, so a component can add a class only when it holds. */
export function cx(...names: readonly (string | false | null | undefined)[]): string {
  return names.filter((name): name is string => typeof name === "string" && name !== "").join(" ");
}
