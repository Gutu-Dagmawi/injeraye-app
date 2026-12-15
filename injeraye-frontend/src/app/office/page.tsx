import { OfficeHome } from "@/areas/office";
import { requestLanguage } from "../language";

export default async function OfficePage() {
  return <OfficeHome language={await requestLanguage()} />;
}
