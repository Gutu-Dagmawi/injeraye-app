import { PublicHome } from "@/areas/public";
import { requestLanguage } from "./language";

export default async function HomePage() {
  return <PublicHome language={await requestLanguage()} />;
}
