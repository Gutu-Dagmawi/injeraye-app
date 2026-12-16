import type { Metadata } from "next";
import { OfficeSignIn, officeSignInTitle } from "@/areas/office";
import { requestLanguage } from "../../language";

export async function generateMetadata(): Promise<Metadata> {
  return { title: officeSignInTitle(await requestLanguage()) };
}

export default async function OfficeSignInPage() {
  return <OfficeSignIn language={await requestLanguage()} />;
}
