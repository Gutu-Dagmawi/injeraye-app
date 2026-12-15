import { defineMessages } from "@/shared/i18n";
import am from "./messages/am.json";
import en from "./messages/en.json";

/** The words of the route files themselves: the site's name and its one-line description. */
export const appMessages = defineMessages("app", en, { am });
