import type { ReactNode } from "react";
import { OfficeShell } from "@/areas/office";
import { requestLanguage } from "../../language";

/** Every office page but sign-in sits in the office's frame. */
export default async function OfficeLayout({ children }: { readonly children: ReactNode }) {
  return <OfficeShell language={await requestLanguage()}>{children}</OfficeShell>;
}
