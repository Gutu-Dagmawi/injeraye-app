import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OfficeHome } from "./OfficeHome";
import { roleWords } from "./sections";

describe("the office", () => {
  it("names each of IAM's staff roles, and shows none it does not know", () => {
    expect(roleWords(["ADMINISTRATOR", "RECRUITER"])).toEqual(["office.role.administrator", "office.role.recruiter"]);
    expect(roleWords(["SOMETHING_NEW", "toString"])).toEqual([]);
  });

  it("opens on one heading, in both languages", () => {
    for (const language of ["en", "am"] as const) {
      const markup = renderToStaticMarkup(<OfficeHome language={language} />);
      expect(markup.match(/<h1/g)).toHaveLength(1);
    }
    expect(renderToStaticMarkup(<OfficeHome language="am" />)).toContain("እንኳን ወደ ቢሮው በደህና መጡ");
  });
});
