import { describe, test, expect } from "bun:test";
import { readProjectFile, cleanCss, cssRules } from "./helpers.js";

// Comments are removed first, so commented-out CSS never counts.
const css = cleanCss(readProjectFile("styles.css"));
const rules = cssRules(css);

function rootCustomProperties() {
  const names = new Set();
  for (const rule of rules) {
    if (!rule.selector.includes(":root")) continue;
    for (const m of rule.body.matchAll(/(--[\w-]+)\s*:/g)) names.add(m[1]);
  }
  return names;
}

describe("CSS basics", () => {
  test("styles.css sets box-sizing: border-box", () => {
    expect(css).toMatch(/box-sizing\s*:\s*border-box/i);
  });

  test("styles.css defines at least 3 custom properties inside :root", () => {
    expect(rootCustomProperties().size).toBeGreaterThanOrEqual(3);
  });

  test("styles.css uses at least 3 different :root custom properties with var()", () => {
    const defined = rootCustomProperties();
    const used = new Set();
    for (const m of css.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (defined.has(m[1])) used.add(m[1]);
    }
    expect(used.size).toBeGreaterThanOrEqual(3);
  });

  test("an img rule sets max-width: 100% so images never overflow", () => {
    const imgRule = rules.find(
      (r) => /(^|[\s,>+~(])img(?![\w-])/i.test(r.selector) && /max-width\s*:\s*100%/i.test(r.body),
    );
    expect(imgRule).toBeDefined();
  });
});

describe("CSS layout", () => {
  test("styles.css uses Flexbox (display: flex)", () => {
    expect(css).toMatch(/display\s*:\s*(inline-)?flex\s*(;|}|!|$)/im);
  });

  test("styles.css uses Grid (display: grid)", () => {
    expect(css).toMatch(/display\s*:\s*(inline-)?grid\s*(;|}|!|$)/im);
  });

  test("styles.css has a width media query (min-width or max-width) with at least one rule inside", () => {
    const re = /@media[^{]*(min-width|max-width|\bwidth\s*[<>]|[<>]=?\s*width\b)[^{]*\{\s*[^{}]+\{[^{}]*:[^{}]*\}/i;
    expect(css).toMatch(re);
  });
});

describe("CSS interaction states", () => {
  test("styles.css has a :hover rule", () => {
    expect(css).toMatch(/:hover[^{};]*\{/i);
  });

  test("styles.css has a :focus or :focus-visible rule", () => {
    expect(css).toMatch(/:focus(-visible|-within)?[^{};]*\{/i);
  });
});
