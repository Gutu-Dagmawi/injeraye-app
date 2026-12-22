import type { Metadata } from "next";
import { OfficeHome, officeHomeTitle } from "@/areas/office";
import { requestLanguage } from "../../language";

export async function generateMetadata(): Promise<Metadata> {
  return { title: officeHomeTitle(await requestLanguage()) };
}

export default async function OfficePage() {
  return <OfficeHome language={await requestLanguage()} />;
}
