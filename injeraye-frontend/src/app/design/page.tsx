import { notFound } from "next/navigation";
import { Catalogue } from "@/ui/catalogue";
import { requestLanguage } from "../language";

/**
 * The design system's catalogue, for staff and developers. It runs in development only: a production build answers
 * 404, so nobody outside meets a page of invented candidates.
 */
export default async function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Catalogue language={await requestLanguage()} />;
}
