import { describe, test, expect, afterAll } from "bun:test";
import { readProjectFile, parseHtml, text } from "./helpers.js";

const html = readProjectFile("index.html");
const { window, doc } = parseHtml(html);

afterAll(async () => {
  await window.happyDOM.close();
});

const SECTION_IDS = ["about", "skills", "projects", "contact"];
const section = (id) => doc.querySelector(`main section#${id}`);
const projectCards = () => [...doc.querySelectorAll("#projects article")];

// A field is labelled if a <label for="id"> with text exists, or the field is inside a <label> with text.
function hasLabel(field) {
  if (!field) return false;
  const id = field.getAttribute("id");
  const byFor = id
    ? [...doc.querySelectorAll("label")].find((l) => l.getAttribute("for") === id && text(l) !== "")
    : null;
  const wrapping = field.closest("label");
  return Boolean(byFor || (wrapping && text(wrapping) !== ""));
}

describe("Document setup", () => {
  test("index.html starts with <!DOCTYPE html>", () => {
    expect(html).toMatch(/^\s*(<!--[\s\S]*?-->\s*)*<!doctype\s+html\s*>/i);
  });

  test("the <html> tag has a lang attribute", () => {
    expect((doc.documentElement.getAttribute("lang") ?? "").trim()).not.toBe("");
  });

  test("the page has <meta charset> set to UTF-8", () => {
    const meta = doc.querySelector("head meta[charset]");
    expect(meta).not.toBeNull();
    expect(meta.getAttribute("charset").trim().toLowerCase()).toBe("utf-8");
  });

  test("the page has a viewport meta tag with width=device-width and initial-scale=1", () => {
    const meta = doc.querySelector('head meta[name="viewport"]');
    expect(meta).not.toBeNull();
    const content = (meta.getAttribute("content") ?? "").replace(/\s+/g, "").toLowerCase();
    expect(content).toContain("width=device-width");
    expect(content).toMatch(/initial-scale=1(\.0+)?(,|$)/);
  });

  test("the page has a <title> that is not empty", () => {
    expect(text(doc.querySelector("head title"))).not.toBe("");
  });

  test("styles.css is linked with <link rel=\"stylesheet\">", () => {
    const links = [...doc.querySelectorAll("head link")].filter(
      (l) => (l.getAttribute("rel") ?? "").toLowerCase().split(/\s+/).includes("stylesheet"),
    );
    const hrefs = links.map((l) => (l.getAttribute("href") ?? "").trim());
    expect(hrefs.some((h) => h === "styles.css" || h === "./styles.css")).toBe(true);
  });
});

describe("Page structure", () => {
  test("the page has a <header>, exactly one <main> and a <footer>", () => {
    expect(doc.querySelectorAll("header").length).toBeGreaterThanOrEqual(1);
    expect(doc.querySelectorAll("main").length).toBe(1);
    expect(doc.querySelectorAll("footer").length).toBeGreaterThanOrEqual(1);
  });

  test("the <nav> is inside the <header>", () => {
    expect(doc.querySelector("header nav")).not.toBeNull();
  });

  test("the page has exactly one <h1> and it has text", () => {
    const h1s = doc.querySelectorAll("h1");
    expect(h1s.length).toBe(1);
    expect(text(h1s[0])).not.toBe("");
  });

  test("the nav has links to #about, #skills, #projects and #contact", () => {
    const hrefs = [...doc.querySelectorAll("nav a")].map((a) => (a.getAttribute("href") ?? "").trim());
    for (const id of SECTION_IDS) {
      expect(hrefs).toContain(`#${id}`);
    }
  });

  test("<main> has <section> elements with ids about, skills, projects and contact", () => {
    for (const id of SECTION_IDS) {
      expect(section(id)).not.toBeNull();
    }
  });

  test("each of the four sections has an <h2> heading with text", () => {
    for (const id of SECTION_IDS) {
      expect(text(section(id)?.querySelector("h2"))).not.toBe("");
    }
  });
});

describe("About section", () => {
  test("the about section has an <img> with a non-empty src", () => {
    const img = doc.querySelector("#about img");
    expect(img).not.toBeNull();
    expect((img.getAttribute("src") ?? "").trim()).not.toBe("");
  });

  test("every <img> in the about section has non-empty alt text", () => {
    const imgs = [...doc.querySelectorAll("#about img")];
    expect(imgs.length).toBeGreaterThanOrEqual(1);
    for (const img of imgs) {
      expect((img.getAttribute("alt") ?? "").trim()).not.toBe("");
    }
  });

  test("the about section has a <p> with text about you", () => {
    const paras = [...doc.querySelectorAll("#about p")].filter((p) => text(p) !== "");
    expect(paras.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Skills section", () => {
  test("the skills section has a list with at least 6 <li> items", () => {
    const items = doc.querySelectorAll("#skills ul > li, #skills ol > li");
    expect(items.length).toBeGreaterThanOrEqual(6);
  });

  test("no skill <li> is empty", () => {
    const items = [...doc.querySelectorAll("#skills ul > li, #skills ol > li")];
    expect(items.length).toBeGreaterThanOrEqual(1);
    for (const li of items) {
      expect(text(li)).not.toBe("");
    }
  });
});

describe("Projects section", () => {
  test("the projects section has at least 3 project cards (<article>)", () => {
    expect(projectCards().length).toBeGreaterThanOrEqual(3);
  });

  test("every project card has an <h3> title and a <p> description with text", () => {
    const cards = projectCards();
    expect(cards.length).toBeGreaterThanOrEqual(1);
    for (const card of cards) {
      expect(text(card.querySelector("h3"))).not.toBe("");
      expect(text(card.querySelector("p"))).not.toBe("");
    }
  });

  test("every project card has a link with a real href (not empty, not #)", () => {
    const cards = projectCards();
    expect(cards.length).toBeGreaterThanOrEqual(1);
    for (const card of cards) {
      const hrefs = [...card.querySelectorAll("a")].map((a) => (a.getAttribute("href") ?? "").trim());
      expect(hrefs.some((h) => h !== "" && h !== "#")).toBe(true);
    }
  });

  test('every link in a project card has target="_blank" and rel with noopener', () => {
    const links = projectCards().flatMap((card) => [...card.querySelectorAll("a")]);
    expect(links.length).toBeGreaterThanOrEqual(1);
    for (const a of links) {
      expect((a.getAttribute("target") ?? "").trim()).toBe("_blank");
      const rel = (a.getAttribute("rel") ?? "").toLowerCase().split(/\s+/);
      expect(rel).toContain("noopener");
    }
  });
});

describe("Contact form", () => {
  test("the contact section has a <form>", () => {
    expect(doc.querySelector("#contact form")).not.toBeNull();
  });

  test('the form has a required text input with id="name"', () => {
    const input = doc.querySelector("#contact form input#name");
    expect(input).not.toBeNull();
    expect((input.getAttribute("type") ?? "text").trim().toLowerCase()).toBe("text");
    expect(input.hasAttribute("required")).toBe(true);
  });

  test('the form has a required input with id="email" and type="email"', () => {
    const input = doc.querySelector("#contact form input#email");
    expect(input).not.toBeNull();
    expect((input.getAttribute("type") ?? "").trim().toLowerCase()).toBe("email");
    expect(input.hasAttribute("required")).toBe(true);
  });

  test('the form has a required <textarea> with id="message"', () => {
    const textarea = doc.querySelector("#contact form textarea#message");
    expect(textarea).not.toBeNull();
    expect(textarea.hasAttribute("required")).toBe(true);
  });

  test("the name, email and message fields each have a <label> with text", () => {
    for (const id of ["name", "email", "message"]) {
      const field = doc.querySelector(`#contact form #${id}`);
      expect(hasLabel(field)).toBe(true);
    }
  });

  test("the form has a submit button", () => {
    const form = doc.querySelector("#contact form");
    expect(form).not.toBeNull();
    const buttons = [...form.querySelectorAll("button")].filter(
      (b) => (b.getAttribute("type") ?? "submit").trim().toLowerCase() === "submit",
    );
    const inputs = [...form.querySelectorAll("input")].filter(
      (i) => (i.getAttribute("type") ?? "").trim().toLowerCase() === "submit",
    );
    expect(buttons.length + inputs.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Footer", () => {
  test("the footer shows the © symbol and a year like 2026", () => {
    const footerText = [...doc.querySelectorAll("footer")].map(text).join(" ");
    expect(footerText).toContain("©");
    expect(footerText).toMatch(/\b20\d\d\b/);
  });
});

describe("Clean HTML", () => {
  test("no element uses an inline style attribute", () => {
    expect(doc.querySelectorAll("[style]").length).toBe(0);
  });

  test("index.html has no <style> block (all CSS is in styles.css)", () => {
    expect(doc.querySelectorAll("style").length).toBe(0);
  });
});
