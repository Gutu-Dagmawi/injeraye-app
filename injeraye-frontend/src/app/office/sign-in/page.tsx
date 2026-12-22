import type { Metadata } from "next";
import { OfficeSignIn, officeSignInTitle } from "@/areas/office";
import { requestLanguage } from "../../language";

export async function generateMetadata(): Promise<Metadata> {
  return { title: officeSignInTitle(await requestLanguage()) };
}

type Query = Promise<Readonly<Record<string, string | string[] | undefined>>>;

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

export default async function OfficeSignInPage({ searchParams }: { readonly searchParams: Query }) {
  const query = await searchParams;
  return <OfficeSignIn language={await requestLanguage()} next={one(query.next)} reason={one(query.reason)} />;
}
