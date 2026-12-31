/**
 * Fixes vertical text orientation issues for html2canvas.
 * it finds elements with 'writing-mode: vertical-*' and replaces them with
 * a horizontal container + a rotated inner wrapper to ensure correct rendering
 * in the screenshot.
 *
 * @param {HTMLElement} originalRoot - The original element being captured.
 * @param {Document} clonedDoc - The cloned document from html2canvas onclone callback.
 */
export const fixVerticalLabels = (originalRoot, clonedDoc) => {
  if (!clonedDoc) return;
  const clonedRoot = clonedDoc.getElementById(originalRoot.id);
  if (!clonedRoot) return;

  // Target Typography components which are the primary users of vertical writing mode
  const originalTypos = originalRoot.querySelectorAll(".MuiTypography-root");
  const clonedTypos = clonedRoot.querySelectorAll(".MuiTypography-root");

  originalTypos.forEach((orgEl, i) => {
    const style = window.getComputedStyle(orgEl);
    if (style.writingMode && style.writingMode.includes("vertical")) {
      const clonedEl = clonedTypos[i];
      if (clonedEl) {
        const rect = orgEl.getBoundingClientRect();
        const content = clonedEl.innerHTML;

        // Force the cloned container to be horizontal but lock it to original physical dimensions
        clonedEl.style.setProperty(
          "writing-mode",
          "horizontal-tb",
          "important",
        );
        clonedEl.style.setProperty("display", "flex", "important");
        clonedEl.style.setProperty("align-items", "center", "important");
        clonedEl.style.setProperty("justify-content", "center", "important");
        clonedEl.style.setProperty("width", rect.width + "px", "important");
        clonedEl.style.setProperty("height", rect.height + "px", "important");
        clonedEl.style.setProperty("transform", "none", "important");
        clonedEl.style.setProperty("padding", "0", "important");
        clonedEl.style.setProperty("margin", style.margin, "important");

        // Rotated inner wrapper.
        // Swap width/height so that when rotated 90deg it fits the vertical space.
        clonedEl.innerHTML = `<div style="
          display: flex;
          align-items: center;
          justify-content: center;
          width: ${rect.height}px;
          height: ${rect.width}px;
          transform: rotate(-90deg);
          transform-origin: center;
          white-space: nowrap;
        ">${content}</div>`;
      }
    }
  });
};

/**
 * Expands compact PC header description area in the cloned DOM so exports
 * preserve more text and avoid clipped description blocks.
 *
 * @param {HTMLElement} originalRoot
 * @param {Document} clonedDoc
 */
export const expandCompactHeaderForExport = (originalRoot, clonedDoc) => {
  if (!clonedDoc || !originalRoot) return;
  const clonedRoot = clonedDoc.getElementById(originalRoot.id);
  if (!clonedRoot) return;

  const body = clonedRoot.querySelector('[data-pc-compact-header-body="true"]');
  if (body) {
    // Keep compact, predictable header proportions in export.
    body.style.setProperty("height", "228px", "important");
    body.style.setProperty("max-height", "228px", "important");
    body.style.setProperty("min-height", "228px", "important");
    body.style.setProperty("align-items", "stretch", "important");
  }

  const wrap = clonedRoot.querySelector(
    '[data-pc-compact-description-wrap="true"]',
  );
  if (wrap) {
    wrap.style.setProperty("overflow", "visible", "important");
    wrap.style.setProperty("flex", "1 1 auto", "important");
  }

  const text = clonedRoot.querySelector(
    '[data-pc-compact-description-text="true"]',
  );
  if (text) {
    // Allow enough description, but preserve space for traits.
    text.style.setProperty("overflow", "hidden", "important");
    text.style.setProperty("display", "-webkit-box", "important");
    text.style.setProperty("-webkit-box-orient", "vertical", "important");
    text.style.setProperty("-webkit-line-clamp", "6", "important");
  }

  const paragraphs = clonedRoot.querySelectorAll(
    '[data-pc-compact-description-text="true"] p',
  );
  paragraphs.forEach((p) => {
    p.style.setProperty("display", "block", "important");
    p.style.setProperty("overflow", "visible", "important");
    p.style.removeProperty("-webkit-line-clamp");
    p.style.removeProperty("-webkit-box-orient");
  });

  const traits = clonedRoot.querySelector(
    '[data-pc-compact-traits-wrap="true"]',
  );
  if (traits) {
    traits.style.setProperty("display", "flex", "important");
    traits.style.setProperty("align-items", "center", "important");
    traits.style.setProperty("overflow", "hidden", "important");
    traits.style.setProperty("min-height", "84px", "important");
    traits.style.setProperty("flex", "0 0 auto", "important");
  }
};

/**
 * Forces all MUI Accordion / Collapse panels to fully expand in the cloned DOM
 *
 * @param {HTMLElement} originalRoot
 * @param {Document} clonedDoc
 */
export const expandAccordionsForExport = (originalRoot, clonedDoc) => {
  if (!clonedDoc || !originalRoot) return;
  const clonedRoot = clonedDoc.getElementById(originalRoot.id);
  if (!clonedRoot) return;

  // MUI emotion sets height/visibility as inline styles; !important overrides beat them.
  clonedRoot
    .querySelectorAll(".MuiCollapse-root, .MuiCollapse-hidden")
    .forEach((el) => {
      el.style.setProperty("height", "auto", "important");
      el.style.setProperty("min-height", "0", "important");
      el.style.setProperty("overflow", "visible", "important");
      el.style.setProperty("visibility", "visible", "important");
      el.style.setProperty("display", "block", "important");
    });

  clonedRoot
    .querySelectorAll(".MuiCollapse-wrapper, .MuiCollapse-wrapperInner")
    .forEach((el) => {
      el.style.setProperty("height", "auto", "important");
      el.style.setProperty("overflow", "visible", "important");
      el.style.setProperty("visibility", "visible", "important");
    });
};

/**
 * Adjusts the cloned DOM for print/export mode by hiding edit controls and
 * forcing a white background.
 *
 * @param {Document} clonedDoc
 * @param {string} rootId
 */
export const hideEditControlsInClone = (clonedDoc, rootId) => {
  if (!clonedDoc) return;
  const root = clonedDoc.getElementById(rootId);
  if (!root) return;
  const hide = (el) => el.style.setProperty("display", "none", "important");
  root.querySelectorAll("[data-edit-control]").forEach(hide);
  const actionBar = clonedDoc.getElementById("sheet-action-bar");
  if (actionBar) hide(actionBar);
};

export const applyPrintModeToClone = (clonedDoc, rootId) => {
  if (!clonedDoc) return;
  const root = clonedDoc.getElementById(rootId);
  if (!root) return;

  hideEditControlsInClone(clonedDoc, rootId);

  root.style.backgroundColor = "#ffffff";
  root.querySelectorAll(".MuiPaper-root").forEach((el) => {
    el.style.backgroundColor = "#ffffff";
  });
};

const COLOR_FN_RE = /(?<![\w-])(?:color-mix|color|oklch|oklab|lab|lch)\(/i;

const COLOR_PROPS = [
  "background-color",
  "background-image",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "box-shadow",
  "color",
  "list-style-image",
  "text-decoration-color",
  "text-shadow",
  "-webkit-text-stroke-color",
];

const formatRgba = (r, g, b, a) =>
  a >= 0.9995
    ? `rgb(${r}, ${g}, ${b})`
    : `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(4))})`;

const parseUnit = (token) => {
  if (!token || token.toLowerCase() === "none") return 0;
  const n = parseFloat(token);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(1, token.endsWith("%") ? n / 100 : n));
};

// Converts CSS Color 4 `color(srgb r g b [/ a])` to `rgb()`/`rgba()`.
export const parseSrgbColorFunction = (value) => {
  if (typeof value !== "string") return null;
  const m = value
    .trim()
    .match(
      /^color\(\s*srgb\s+([^\s/]+)\s+([^\s/]+)\s+([^\s/]+)(?:\s*\/\s*([^\s)]+))?\s*\)$/i,
    );
  if (!m) return null;
  const r = parseUnit(m[1]);
  const g = parseUnit(m[2]);
  const b = parseUnit(m[3]);
  const a = m[4] !== undefined ? parseUnit(m[4]) : 1;
  if (r === null || g === null || b === null || a === null) return null;
  return formatRgba(
    Math.round(r * 255),
    Math.round(g * 255),
    Math.round(b * 255),
    a,
  );
};

// Replaces balanced CSS Color 4 function calls (including nested `color-mix()`).
export const replaceUnsupportedColorFunctions = (value, resolver) => {
  if (typeof value !== "string" || !COLOR_FN_RE.test(value)) return value;

  let out = "";
  let cursor = 0;
  const finder = new RegExp(COLOR_FN_RE.source, "gi");

  while (cursor < value.length) {
    finder.lastIndex = cursor;
    const match = finder.exec(value);
    if (!match) {
      out += value.slice(cursor);
      break;
    }

    const start = match.index;
    out += value.slice(cursor, start);

    let depth = 1;
    let i = start + match[0].length;
    while (i < value.length && depth > 0) {
      if (value[i] === "(") depth += 1;
      else if (value[i] === ")") depth -= 1;
      i += 1;
    }

    out += resolver(value.slice(start, i));
    cursor = i;
  }

  return out;
};

let sharedCanvasCtx = null;

function resolveColorViaCanvas(cssColor) {
  try {
    if (!sharedCanvasCtx && typeof document !== "undefined") {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      sharedCanvasCtx = canvas.getContext("2d", { willReadFrequently: true });
    }
    const ctx = sharedCanvasCtx;
    if (!ctx) return null;

    const sentinel = "#010203";
    ctx.fillStyle = sentinel;
    ctx.fillStyle = cssColor;
    const serialized = ctx.fillStyle;
    if (
      typeof serialized !== "string" ||
      (serialized === sentinel && cssColor.trim().toLowerCase() !== sentinel)
    ) {
      return null;
    }
    if (/^(?:#[0-9a-f]{3,8}|rgba?\()/i.test(serialized)) return serialized;
    const parsedSrgb = parseSrgbColorFunction(serialized);
    if (parsedSrgb) return parsedSrgb;

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return formatRgba(r, g, b, a / 255);
  } catch {
    return null;
  }
}

// Resolves CSS Color 4 values in html2canvas's cloned DOM so html2canvas v1.4.1 can parse them.
export const sanitizeColorsForHtml2Canvas = (clonedDoc, clonedRoot = null) => {
  if (!clonedDoc) return;

  const cache = new Map();
  const resolveExpr = (expr) => {
    let resolved = cache.get(expr);
    if (resolved === undefined) {
      resolved =
        parseSrgbColorFunction(expr) ||
        resolveColorViaCanvas(expr) ||
        "transparent";
      cache.set(expr, resolved);
    }
    return resolved;
  };

  for (const host of [clonedDoc.documentElement, clonedDoc.body]) {
    const style = host?.style;
    if (!style) continue;
    const updates = [];
    for (let i = 0; i < style.length; i += 1) {
      const prop = style[i];
      if (!prop.startsWith("--")) continue;
      const val = style.getPropertyValue(prop);
      if (COLOR_FN_RE.test(val)) {
        updates.push([
          prop,
          replaceUnsupportedColorFunctions(val, resolveExpr),
        ]);
      }
    }
    for (const [prop, resolved] of updates) {
      style.setProperty(prop, resolved);
    }
  }

  const view = clonedDoc.defaultView || window;
  if (!view?.getComputedStyle) return;

  const elements = new Set();
  if (clonedDoc.documentElement) elements.add(clonedDoc.documentElement);
  if (clonedDoc.body) elements.add(clonedDoc.body);

  const root = clonedRoot || clonedDoc.body;
  if (root) {
    for (let el = root; el?.nodeType === 1; el = el.parentElement) {
      elements.add(el);
    }
    root.querySelectorAll("*").forEach((el) => elements.add(el));
  }

  elements.forEach((el) => {
    if (!el.style) return;
    const computed = view.getComputedStyle(el);
    for (const prop of COLOR_PROPS) {
      const val = computed.getPropertyValue(prop);
      if (val && COLOR_FN_RE.test(val)) {
        el.style.setProperty(
          prop,
          replaceUnsupportedColorFunctions(val, resolveExpr),
          "important",
        );
      }
    }
  });
};

export const captureElementToCanvas = async (element, options = {}) => {
  const { default: html2canvas } = await import("html2canvas");
  const { onclone, ...rest } = options;
  return html2canvas(element, {
    logging: false,
    useCORS: true,
    allowTaint: true,
    ...rest,
    onclone: (clonedDoc, clonedEl) => {
      if (onclone) onclone(clonedDoc, clonedEl);
      sanitizeColorsForHtml2Canvas(clonedDoc, clonedEl);
    },
  });
};
