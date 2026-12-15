import { EmployerHome } from "@/areas/employer";
import { requestLanguage } from "../language";

export default async function EmployerPage() {
  return <EmployerHome language={await requestLanguage()} />;
}
