import type { MetadataRoute } from "next";
import { appMessages } from "./messages";

/** The installable app's card. Its name is the code name until the brand name is chosen (O-02). */
export default function manifest(): MetadataRoute.Manifest {
  const t = appMessages.translator("en");
  return {
    name: t("site.name"),
    short_name: t("site.name"),
    description: t("site.description"),
    start_url: "/",
    display: "standalone",
  };
}
