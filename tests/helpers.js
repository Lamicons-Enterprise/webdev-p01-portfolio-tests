// Shared helpers for the Portfolio Page tests. Not a test file.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Window } from "happy-dom";

const ROOT = join(import.meta.dir, "..");

// Read a file from the project root. A missing file gives "" so tests fail
// with a clear assertion instead of crashing the whole run.
export function readProjectFile(name) {
  try {
    return readFileSync(join(ROOT, name), "utf8").replace(/^﻿/, "");
  } catch {
    return "";
  }
}

// Parse HTML text into a document. Scripts are not run and no files are loaded.
export function parseHtml(html) {
  const window = new Window({
    settings: {
      disableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
      handleDisabledFileLoadingAsSuccess: true,
    },
  });
  const doc = new window.DOMParser().parseFromString(html, "text/html");
  return { window, doc };
}

export const text = (el) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

// CSS text without comments, so commented-out code never counts.
export function cleanCss(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// Innermost rules as { selector, body }. Works for rules inside @media too.
export function cssRules(css) {
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(css)) !== null) {
    rules.push({ selector: m[1].trim(), body: m[2] });
  }
  return rules;
}
