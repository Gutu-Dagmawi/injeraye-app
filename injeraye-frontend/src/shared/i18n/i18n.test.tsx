import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { chooseLanguage, defineMessages, LanguageProvider, Message } from ".";

/** The language a request gets, and the React binding drawing a message in it. */

describe("choosing a language", () => {
  it("takes the person's own choice first", () => {
    expect(chooseLanguage({ cookie: "en", acceptLanguage: "am-ET,am;q=0.9" })).toBe("en");
  });

  it("then takes what the browser asks for", () => {
    expect(chooseLanguage({ acceptLanguage: "fr-FR,en;q=0.8" })).toBe("en");
    expect(chooseLanguage({ acceptLanguage: "am-ET" })).toBe("am");
  });

  it("falls back to Amharic when nothing else says", () => {
    expect(chooseLanguage({})).toBe("am");
    expect(chooseLanguage({ cookie: "xx", acceptLanguage: "fr" })).toBe("am");
  });
});

describe("the React binding", () => {
  const demo = defineMessages(
    "demo",
    { "demo.title": { message: "Jobs", description: "A planted heading, for this test alone." } },
    { am: { "demo.title": { message: "ሥራዎች", source: "00000000" } } },
  );

  it("draws a message in the language given above it", () => {
    const html = renderToStaticMarkup(
      <LanguageProvider language="am">
        <Message of={demo} id="demo.title" />
      </LanguageProvider>,
    );
    expect(html).toBe("ሥራዎች");
  });
});
