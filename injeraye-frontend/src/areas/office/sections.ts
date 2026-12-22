import { OFFICE_HOME } from "@/shared/session";
import type { IconName } from "@/ui/icon";

type Words = "office.home";

export interface OfficeSection {
  readonly href: string;
  readonly icon: IconName;
  readonly words: Words;
}

/**
 * The office's sections, in the order the rail shows them. A section is added with the screen that brings it, and
 * shows only to the roles that may use it; today there is the first page alone.
 */
export const OFFICE_SECTIONS: readonly OfficeSection[] = [{ href: OFFICE_HOME, icon: "home", words: "office.home" }];

/** IAM's staff roles, each with its words. A role this list does not know is not shown. */
const ROLE_WORDS = {
  ADMINISTRATOR: "office.role.administrator",
  OPERATIONS_LEAD: "office.role.operations-lead",
  ACCOUNT_MANAGER: "office.role.account-manager",
  RECRUITER: "office.role.recruiter",
  DESK_OFFICER: "office.role.desk-officer",
  FINANCE_OFFICER: "office.role.finance-officer",
} as const;

type RoleWords = (typeof ROLE_WORDS)[keyof typeof ROLE_WORDS];

/** The words for each role the person holds, in IAM's order. */
export function roleWords(roles: readonly string[]): readonly RoleWords[] {
  return roles.flatMap((role) => (Object.hasOwn(ROLE_WORDS, role) ? [ROLE_WORDS[role as keyof typeof ROLE_WORDS]] : []));
}
