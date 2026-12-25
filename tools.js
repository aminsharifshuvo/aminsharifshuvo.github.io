/* Amin Sharif Shuvo — Online Tools (client-side only, files never leave the device) */
(function () {
  "use strict";

  /* ================= Pure functions (exported for Node tests) ================= */

  var UNIT_FACTORS = {
    length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
    weight: { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.028349523125, lb: 0.45359237 },
    area: { cm2: 0.0001, m2: 1, km2: 1000000, ft2: 0.09290304, acre: 4046.8564224, ha: 10000 },
    speed: { ms: 1, kmh: 1 / 3.6, mph: 0.44704, kn: 0.5144444444444445 }
  };
  var UNIT_ALIASES = {
    millimeter: "mm", millimeters: "mm", millimetre: "mm", millimetres: "mm",
    centimeter: "cm", centimeters: "cm", centimetre: "cm", centimetres: "cm",
    meter: "m", meters: "m", metre: "m", metres: "m",
    kilometer: "km", kilometers: "km", kilometre: "km", kilometres: "km",
    inch: "in", inches: "in", foot: "ft", feet: "ft", yard: "yd", yards: "yd",
    mile: "mi", miles: "mi",
    milligram: "mg", milligrams: "mg", gram: "g", grams: "g",
    kilogram: "kg", kilograms: "kg", tonne: "t", tonnes: "t", ton: "t", tons: "t",
    ounce: "oz", ounces: "oz", pound: "lb", pounds: "lb", lbs: "lb",
    sqcm: "cm2", "cm²": "cm2", sqm: "m2", "m²": "m2", sqkm: "km2", "km²": "km2",
    sqft: "ft2", "ft²": "ft2", acres: "acre", hectare: "ha", hectares: "ha",
    "m/s": "ms", mps: "ms", "km/h": "kmh", kmph: "kmh", knot: "kn", knots: "kn",
    c: "c", celsius: "c", "°c": "c", f: "f", fahrenheit: "f", "°f": "f",
    k: "k", kelvin: "k"
  };
  function normalizeUnit(u) {
    var key = String(u == null ? "" : u).trim().toLowerCase();
    return UNIT_ALIASES[key] || key;
  }
  function unitCategory(unit) {
    var u = normalizeUnit(unit);
    if (u === "c" || u === "f" || u === "k") return "temperature";
    for (var cat in UNIT_FACTORS) {
      if (Object.prototype.hasOwnProperty.call(UNIT_FACTORS[cat], u)) return cat;
    }
    return null;
  }
  /* convertUnit(value, from, to) — or convertUnit(category, value, from, to) */
  function convertUnit(a, b, c, d) {
    var value, from, to, category = null;
    if (d !== undefined) { category = String(a).toLowerCase(); value = Number(b); from = c; to = d; }
    else { value = Number(a); from = b; to = c; }
    from = normalizeUnit(from); to = normalizeUnit(to);
    if (!isFinite(value)) throw new Error("Value must be a number.");
    var catFrom = unitCategory(from), catTo = unitCategory(to);
    if (!catFrom) throw new Error("Unknown unit: " + from);
    if (!catTo) throw new Error("Unknown unit: " + to);
    if (catFrom !== catTo) throw new Error("Cannot convert " + catFrom + " to " + catTo + ".");
    if (category && category !== catFrom) throw new Error("Units do not belong to category: " + category);
    if (catFrom === "temperature") {
      var celsius = from === "c" ? value : from === "f" ? (value - 32) * 5 / 9 : value - 273.15;
      return to === "c" ? celsius : to === "f" ? celsius * 9 / 5 + 32 : celsius + 273.15;
    }
    return value * UNIT_FACTORS[catFrom][from] / UNIT_FACTORS[catFrom][to];
  }

  function countWords(text) {
    var t = String(text == null ? "" : text);
    var trimmed = t.trim();
    var words = trimmed ? trimmed.split(/\s+/).length : 0;
    var sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+/g) || []).length : 0;
    if (trimmed && sentences === 0) sentences = 1;
    var paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length : 0;
    var readingSeconds = Math.round(words / 200 * 60);
    return {
      words: words,
      chars: t.length,
      characters: t.length,
      charsNoSpace: t.replace(/\s/g, "").length,
      charactersNoSpace: t.replace(/\s/g, "").length,
      sentences: sentences,
      paragraphs: paragraphs,
      readingTimeSeconds: readingSeconds,
      readingTimeMinutes: words / 200
    };
  }

  function factorial(n) {
    if (n < 0 || Math.floor(n) !== n) throw new Error("Factorial needs a non-negative whole number.");
    if (n > 170) throw new Error("Factorial result is too large.");
    var r = 1;
    for (var i = 2; i <= n; i++) r *= i;
    return r;
  }

  /* Safe calculator: hand-written tokenizer + recursive-descent parser. No eval. */
  function calcEvaluate(expr, angleMode) {
    var input = String(expr == null ? "" : expr).trim()
      .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")
      .replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/,/g, "");
    if (!input) throw new Error("Enter an expression first.");
    var deg = String(angleMode || "deg").toLowerCase() !== "rad";
    var tokens = [], i = 0;
    while (i < input.length) {
      var ch = input[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        var num = "";
        while (i < input.length && /[0-9.]/.test(input[i])) num += input[i++];
        if ((num.match(/\./g) || []).length > 1 || num === ".") throw new Error("Invalid number: " + num);
        tokens.push({ type: "num", value: parseFloat(num) });
        continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        var name = "";
        while (i < input.length && /[a-zA-Z]/.test(input[i])) name += input[i++];
        tokens.push({ type: "name", value: name.toLowerCase() });
        continue;
      }
      if ("+-*/%^!()".indexOf(ch) !== -1) { tokens.push({ type: "op", value: ch }); i++; continue; }
      throw new Error("Unexpected character: " + ch);
    }
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function expectOp(op) {
      var t = next();
      if (!t || t.type !== "op" || t.value !== op) throw new Error("Expected '" + op + "'.");
    }
    function toRad(x) { return deg ? x * Math.PI / 180 : x; }
    function fromRad(x) { return deg ? x * 180 / Math.PI : x; }
    var FUNCS = {
      sin: function (x) { return Math.sin(toRad(x)); },
      cos: function (x) { return Math.cos(toRad(x)); },
      tan: function (x) { return Math.tan(toRad(x)); },
      asin: function (x) { return fromRad(Math.asin(x)); },
      acos: function (x) { return fromRad(Math.acos(x)); },
      atan: function (x) { return fromRad(Math.atan(x)); },
      log: function (x) { return Math.log10(x); },
      ln: function (x) { return Math.log(x); },
      sqrt: function (x) { return Math.sqrt(x); },
      abs: function (x) { return Math.abs(x); },
      exp: function (x) { return Math.exp(x); }
    };
    var CONSTS = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };
    function parsePrimary() {
      var t = next();
      if (!t) throw new Error("Expression ended unexpectedly.");
      if (t.type === "num") return t.value;
      if (t.type === "op" && t.value === "(") {
        var v = parseExpression();
        expectOp(")");
        return v;
      }
      if (t.type === "name") {
        if (Object.prototype.hasOwnProperty.call(CONSTS, t.value)) return CONSTS[t.value];
        if (Object.prototype.hasOwnProperty.call(FUNCS, t.value)) {
          expectOp("(");
          var arg = parseExpression();
          expectOp(")");
          return FUNCS[t.value](arg);
        }
        throw new Error("Unknown name: " + t.value);
      }
      throw new Error("Unexpected token: " + t.value);
    }
    function parsePostfix() {
      var v = parsePrimary();
      while (peek() && peek().type === "op" && peek().value === "!") { next(); v = factorial(v); }
      if (peek() && peek().type === "op" && peek().value === "%") { next(); v = v / 100; }
      return v;
    }
    function parsePower() {
      var base = parsePostfix();
      if (peek() && peek().type === "op" && peek().value === "^") {
        next();
        return Math.pow(base, parseUnary());
      }
      return base;
    }
    function parseUnary() {
      var t = peek();
      if (t && t.type === "op" && t.value === "-") { next(); return -parseUnary(); }
      if (t && t.type === "op" && t.value === "+") { next(); return parseUnary(); }
      return parsePower();
    }
    function parseTerm() {
      var v = parseUnary();
      for (;;) {
        var t = peek();
        if (t && t.type === "op" && (t.value === "*" || t.value === "/")) {
          next();
          var rhs = parseUnary();
          v = t.value === "*" ? v * rhs : v / rhs;
        } else if (t && (t.type === "num" || t.type === "name" || (t.type === "op" && t.value === "("))) {
          v = v * parseUnary(); /* implicit multiplication: 2pi, 2(3+1) */
        } else break;
      }
      return v;
    }
    function parseExpression() {
      var v = parseTerm();
      for (;;) {
        var t = peek();
        if (t && t.type === "op" && (t.value === "+" || t.value === "-")) {
          next();
          var rhs = parseTerm();
          v = t.value === "+" ? v + rhs : v - rhs;
        } else break;
      }
      return v;
    }
    var result = parseExpression();
    if (pos < tokens.length) throw new Error("Unexpected extra input near: " + tokens[pos].value);
    if (typeof result !== "number" || isNaN(result)) throw new Error("That expression has no real-number result.");
    if (!isFinite(result)) throw new Error("Result is too large (or division by zero).");
    return result;
  }

  function formatJSON(text, indent) {
    try {
      var parsed = JSON.parse(String(text == null ? "" : text));
      return { ok: true, valid: true, formatted: JSON.stringify(parsed, null, indent == null ? 2 : indent), value: parsed };
    } catch (err) {
      return { ok: false, valid: false, error: err.message, formatted: "" };
    }
  }
  function minifyJSON(text) {
    var r = formatJSON(text, 0);
    return r.ok ? { ok: true, valid: true, formatted: JSON.stringify(r.value) } : r;
  }

  function encodeHtmlEntities(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function decodeHtmlEntities(text) {
    var named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
    return String(text == null ? "" : text).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, function (m, body) {
      if (body[0] === "#") {
        var code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
        return isNaN(code) ? m : String.fromCodePoint(code);
      }
      return Object.prototype.hasOwnProperty.call(named, body) ? named[body] : m;
    });
  }

  function clamp255(n) { return Math.max(0, Math.min(255, Math.round(n))); }
  function rgbToHex(r, g, b) {
    function h(n) { var s = clamp255(n).toString(16); return s.length === 1 ? "0" + s : s; }
    return ("#" + h(r) + h(g) + h(b)).toUpperCase();
  }
  function hexToRgb(hex) {
    var m = String(hex == null ? "" : hex).trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(m)) m = m.split("").map(function (c) { return c + c; }).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(m)) throw new Error("Enter a HEX color such as #0A3D2E.");
    return { r: parseInt(m.slice(0, 2), 16), g: parseInt(m.slice(2, 4), 16), b: parseInt(m.slice(4, 6), 16) };
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
  }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360; s /= 100; l /= 100;
    function hue(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    if (s === 0) { var v = clamp255(l * 255); return { r: v, g: v, b: v }; }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return { r: clamp255(hue(p, q, h + 1 / 3) * 255), g: clamp255(hue(p, q, h) * 255), b: clamp255(hue(p, q, h - 1 / 3) * 255) };
  }
  function parseRgb(text) {
    var m = String(text).match(/(\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)/);
    if (!m) throw new Error("Enter RGB such as rgb(10, 61, 46).");
    return { r: clamp255(+m[1]), g: clamp255(+m[2]), b: clamp255(+m[3]) };
  }
  function parseHsl(text) {
    var m = String(text).match(/(-?\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)\s*%?\D+(\d+(?:\.\d+)?)\s*%?/);
    if (!m) throw new Error("Enter HSL such as hsl(163, 72%, 14%).");
    return { h: +m[1], s: Math.max(0, Math.min(100, +m[2])), l: Math.max(0, Math.min(100, +m[3])) };
  }
  function convertColor(rgb) {
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return {
      hex: rgbToHex(rgb.r, rgb.g, rgb.b),
      rgb: "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")",
      hsl: "hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)"
    };
  }

  /* Harmonious palette: analogous + complementary accents around a base hue. */
  function generatePalette(baseHue) {
    var hue = baseHue == null ? Math.floor(Math.random() * 360) : ((baseHue % 360) + 360) % 360;
    var scheme = [
      { h: hue, s: 68, l: 24 },
      { h: hue + 28, s: 62, l: 38 },
      { h: hue - 28, s: 58, l: 52 },
      { h: hue + 180, s: 72, l: 48 },
      { h: hue + 150, s: 55, l: 66 }
    ];
    return scheme.map(function (c) {
      var rgb = hslToRgb(c.h, c.s, c.l);
      return rgbToHex(rgb.r, rgb.g, rgb.b);
    });
  }

  function formatBytes(bytes) {
    if (!isFinite(bytes) || bytes == null) return "—";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }
  function formatNumber(n) {
    if (!isFinite(n)) return String(n);
    var rounded = Math.round(n * 1e10) / 1e10;
    if (Math.abs(rounded) !== 0 && (Math.abs(rounded) >= 1e12 || Math.abs(rounded) < 1e-7)) {
      return rounded.toExponential(6).replace(/\.?0+e/, "e");
    }
    return String(rounded);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      convertUnit: convertUnit, unitCategory: unitCategory, countWords: countWords,
      calcEvaluate: calcEvaluate, factorial: factorial, formatJSON: formatJSON,
      minifyJSON: minifyJSON, encodeHtmlEntities: encodeHtmlEntities,
      decodeHtmlEntities: decodeHtmlEntities, hexToRgb: hexToRgb, rgbToHex: rgbToHex,
      rgbToHsl: rgbToHsl, hslToRgb: hslToRgb, parseRgb: parseRgb, parseHsl: parseHsl,
      convertColor: convertColor, generatePalette: generatePalette,
      formatBytes: formatBytes, formatNumber: formatNumber
    };
  }

  /* ================= Browser UI (guarded) ================= */
  if (typeof document === "undefined") return;

  function $(id) { return document.getElementById(id); }
  function show(el, message, isError) {
    if (!el) return;
    el.textContent = message || "";
    el.classList.toggle("error", !!isError);
  }
  function copyText(text, statusEl, label) {
    function done() { show(statusEl, (label || "Text") + " copied to clipboard."); }
    function fail() { show(statusEl, "Copy was blocked by the browser — select the text and copy it manually.", true); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? done() : fail(); } catch (e) { fail(); }
      document.body.removeChild(ta);
    }
  }
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  var CDN_MSG = "This tool needs a small library from a CDN, and it could not be loaded (network or blocker). Check your connection and reload the page — your files were not uploaded anywhere.";

  /* ---------- 1. PDF Converter ---------- */
  var pdfMakeBtn = $("pdf-make");
  if (pdfMakeBtn) pdfMakeBtn.addEventListener("click", function () {
    var status = $("pdf-make-result");
    var files = Array.prototype.slice.call($("pdf-images").files || []);
    if (!files.length) { show(status, "Choose at least one image first.", true); return; }
    if (!window.jspdf || !window.jspdf.jsPDF) { show(status, CDN_MSG, true); return; }
    show(status, "Building your PDF from " + files.length + " image(s)…");
    var loaded = files.map(function (file) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () { resolve({ img: img, dataUrl: reader.result, type: file.type }); };
          img.onerror = function () { reject(new Error("Could not read image: " + file.name)); };
          img.src = reader.result;
        };
        reader.onerror = function () { reject(new Error("Could not read file: " + file.name)); };
        reader.readAsDataURL(file);
      });
    });
    Promise.all(loaded).then(function (items) {
      var JsPDF = window.jspdf.jsPDF;
      var doc = null;
      items.forEach(function (item, idx) {
        var w = item.img.naturalWidth, h = item.img.naturalHeight;
        var orientation = w >= h ? "landscape" : "portrait";
        if (idx === 0) doc = new JsPDF({ orientation: orientation, unit: "px", format: [w, h], hotfix: "px_scaling" });
        else doc.addPage([w, h], orientation);
        var fmt = item.type === "image/png" ? "PNG" : item.type === "image/webp" ? "WEBP" : "JPEG";
        doc.addImage(item.dataUrl, fmt, 0, 0, w, h);
      });
      doc.save("images.pdf");
      show(status, "Done — images.pdf downloaded with " + items.length + " page(s).");
    }).catch(function (err) { show(status, err.message || "Something went wrong while building the PDF.", true); });
  });

  var pdfExtractBtn = $("pdf-extract");
  if (pdfExtractBtn) pdfExtractBtn.addEventListener("click", function () {
    var status = $("pdf-extract-result");
    var file = ($("pdf-file").files || [])[0];
    if (!file) { show(status, "Choose a PDF file first.", true); return; }
    if (!window.pdfjsLib) { show(status, CDN_MSG, true); return; }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    show(status, "Reading " + file.name + "…");
    file.arrayBuffer().then(function (buf) {
      return window.pdfjsLib.getDocument({ data: buf }).promise;
    }).then(function (pdf) {
      var pages = [];
      var chain = Promise.resolve();
      for (var p = 1; p <= pdf.numPages; p++) {
        (function (pageNum) {
          chain = chain.then(function () {
            return pdf.getPage(pageNum).then(function (page) { return page.getTextContent(); })
              .then(function (tc) {
                var lines = [], line = "", lastY = null;
                tc.items.forEach(function (item) {
                  var y = item.transform ? Math.round(item.transform[5]) : null;
                  if (lastY !== null && y !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ""; }
                  line += item.str + (item.hasEOL ? "\n" : " ");
                  lastY = y;
                });
                if (line.trim()) lines.push(line);
                pages.push("----- Page " + pageNum + " -----\n" + lines.join("\n").replace(/[ \t]+\n/g, "\n").trim());
              });
          });
        })(p);
      }
      return chain.then(function () { return { numPages: pdf.numPages, text: pages.join("\n\n") }; });
    }).then(function (res) {
      $("pdf-text").value = res.text;
      var chars = res.text.replace(/-----[^\n]*/g, "").trim().length;
      show(status, chars
        ? "Extracted text from " + res.numPages + " page(s). You can copy it or download a .txt file."
        : "No text layer found in this PDF — it may be scanned page images, which need OCR (not included here).", !chars);
    }).catch(function (err) {
      show(status, "Could not read that PDF: " + (err && err.message ? err.message : "unknown error"), true);
    });
  });
  if ($("pdf-copy")) $("pdf-copy").addEventListener("click", function () {
    var text = $("pdf-text").value;
    if (!text.trim()) { show($("pdf-extract-result"), "Extract text first, then copy it.", true); return; }
    copyText(text, $("pdf-extract-result"), "PDF text");
  });
  if ($("pdf-download-txt")) $("pdf-download-txt").addEventListener("click", function () {
    var text = $("pdf-text").value;
    if (!text.trim()) { show($("pdf-extract-result"), "Extract text first, then download it.", true); return; }
    downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "extracted-text.txt");
    show($("pdf-extract-result"), "extracted-text.txt downloaded.");
  });

  /* ---------- 2. Image Compressor ---------- */
  var imgState = { file: null, blob: null, url: null };
  function updateQualityLabel() {
    var q = $("img-quality");
    if (q && $("img-quality-label")) $("img-quality-label").textContent = q.value + "%";
  }
  if ($("img-quality")) { $("img-quality").addEventListener("input", updateQualityLabel); updateQualityLabel(); }
  if ($("img-file")) $("img-file").addEventListener("change", function () {
    imgState.file = (this.files || [])[0] || null;
    if (imgState.file) {
      $("img-before").textContent = formatBytes(imgState.file.size);
      show($("img-result"), "Selected " + imgState.file.name + " (" + formatBytes(imgState.file.size) + "). Press Compress.");
    }
  });
  if ($("img-compress")) $("img-compress").addEventListener("click", function () {
    var status = $("img-result");
    var file = imgState.file || ($("img-file").files || [])[0];
    if (!file) { show(status, "Choose an image first.", true); return; }
    var maxWidth = Math.max(16, parseInt($("img-maxwidth").value, 10) || 1200);
    var quality = Math.max(0.05, Math.min(1, (parseInt($("img-quality").value, 10) || 80) / 100));
    var format = $("img-format").value;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      var scale = Math.min(1, maxWidth / img.naturalWidth);
      var w = Math.max(1, Math.round(img.naturalWidth * scale));
      var h = Math.max(1, Math.round(img.naturalHeight * scale));
      var canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      var ctx = canvas.getContext("2d");
      if (format === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(function (blob) {
        if (!blob) { show(status, "Your browser could not encode that format — try JPEG.", true); return; }
        if (imgState.url) URL.revokeObjectURL(imgState.url);
        imgState.blob = blob;
        imgState.url = URL.createObjectURL(blob);
        var preview = $("img-preview");
        preview.src = imgState.url; preview.classList.add("show");
        var ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
        var dl = $("img-download");
        dl.href = imgState.url; dl.download = "compressed." + ext; dl.hidden = false;
        $("img-before").textContent = formatBytes(file.size);
        $("img-after").textContent = formatBytes(blob.size);
        var saved = file.size ? Math.round((1 - blob.size / file.size) * 100) : 0;
        $("img-saved").textContent = (saved >= 0 ? saved + "%" : "+" + Math.abs(saved) + "%");
        show(status, "Compressed to " + w + " × " + h + " px — " + formatBytes(file.size) + " → " + formatBytes(blob.size) +
          (saved < 0 ? ". This setting made the file larger; lower the quality or width." : "."));
      }, format, quality);
    };
    img.onerror = function () { URL.revokeObjectURL(url); show(status, "Could not read that image file.", true); };
    img.src = url;
  });

  /* ---------- 3. QR Generator ---------- */
  function makeQr() {
    var status = $("qr-result"), box = $("qr-box");
    var text = $("qr-text").value.trim();
    if (!text) { show(status, "Enter text or a URL first.", true); return; }
    if (typeof window.QRCode === "undefined") { show(status, CDN_MSG, true); return; }
    var size = parseInt($("qr-size").value, 10) || 288;
    box.innerHTML = "";
    try {
      new window.QRCode(box, { text: text, width: size, height: size, correctLevel: window.QRCode.CorrectLevel.M });
      show(status, "QR code ready — scan it to test, then download the PNG.");
    } catch (err) {
      show(status, "That text is too long for one QR code. Shorten it and try again.", true);
    }
  }
  if ($("qr-make")) $("qr-make").addEventListener("click", makeQr);
  if ($("qr-download")) $("qr-download").addEventListener("click", function () {
    var status = $("qr-result"), box = $("qr-box");
    var canvas = box.querySelector("canvas"), img = box.querySelector("img");
    var href = canvas ? canvas.toDataURL("image/png") : (img && img.src ? img.src : "");
    if (!href) { show(status, "Generate a QR code first, then download it.", true); return; }
    var a = document.createElement("a");
    a.href = href; a.download = "qr-code.png";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    show(status, "qr-code.png downloaded.");
  });

  /* ---------- 4. Calculator ---------- */
  var calcInput = $("calc-input"), angleMode = "deg", justEvaluated = false;
  function calcEquals() {
    var expr = calcInput.value.trim();
    if (!expr) return;
    try {
      var value = calcEvaluate(expr, angleMode);
      $("calc-history").textContent = expr + " =";
      calcInput.value = formatNumber(value);
      show($("calc-result"), "");
      justEvaluated = true;
    } catch (err) {
      show($("calc-result"), err.message, true);
    }
  }
  if (calcInput) {
    $("calc-grid").addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      if (btn.dataset.action === "clear") {
        calcInput.value = ""; $("calc-history").textContent = ""; show($("calc-result"), "");
      } else if (btn.dataset.action === "back") {
        calcInput.value = calcInput.value.slice(0, -1);
      } else if (btn.dataset.action === "equals") {
        calcEquals();
      } else if (btn.dataset.insert != null) {
        var ins = btn.dataset.insert;
        if (justEvaluated && /[0-9.(]|sin|cos|tan|log|ln|sqrt|pi/.test(ins)) calcInput.value = "";
        justEvaluated = false;
        calcInput.value += ins;
      }
      calcInput.focus();
    });
    calcInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === "=") { e.preventDefault(); calcEquals(); }
      else if (e.key === "Escape") { calcInput.value = ""; $("calc-history").textContent = ""; }
      else justEvaluated = false;
    });
    function setAngle(mode) {
      angleMode = mode;
      $("calc-deg").classList.toggle("active", mode === "deg");
      $("calc-rad").classList.toggle("active", mode === "rad");
      $("calc-deg").setAttribute("aria-pressed", mode === "deg" ? "true" : "false");
      $("calc-rad").setAttribute("aria-pressed", mode === "rad" ? "true" : "false");
    }
    $("calc-deg").addEventListener("click", function () { setAngle("deg"); });
    $("calc-rad").addEventListener("click", function () { setAngle("rad"); });
  }

  /* ---------- 5. Word Counter ---------- */
  function updateWordCount() {
    var stats = countWords($("wc-text").value);
    $("wc-words").textContent = stats.words;
    $("wc-chars").textContent = stats.chars;
    $("wc-chars-nospace").textContent = stats.charsNoSpace;
    $("wc-sentences").textContent = stats.sentences;
    $("wc-paragraphs").textContent = stats.paragraphs;
    var s = stats.readingTimeSeconds;
    $("wc-reading").textContent = s < 60 ? s + "s" : Math.floor(s / 60) + "m " + (s % 60) + "s";
  }
  if ($("wc-text")) { $("wc-text").addEventListener("input", updateWordCount); updateWordCount(); }
  if ($("wc-clear")) $("wc-clear").addEventListener("click", function () { $("wc-text").value = ""; updateWordCount(); $("wc-text").focus(); });

  /* ---------- 6. Unit Converter ---------- */
  var UNIT_LABELS = {
    length: [["mm", "Millimeters (mm)"], ["cm", "Centimeters (cm)"], ["m", "Meters (m)"], ["km", "Kilometers (km)"], ["in", "Inches (in)"], ["ft", "Feet (ft)"], ["yd", "Yards (yd)"], ["mi", "Miles (mi)"]],
    weight: [["mg", "Milligrams (mg)"], ["g", "Grams (g)"], ["kg", "Kilograms (kg)"], ["t", "Tonnes (t)"], ["oz", "Ounces (oz)"], ["lb", "Pounds (lb)"]],
    temperature: [["c", "Celsius (°C)"], ["f", "Fahrenheit (°F)"], ["k", "Kelvin (K)"]],
    area: [["cm2", "Square cm (cm²)"], ["m2", "Square meters (m²)"], ["km2", "Square km (km²)"], ["ft2", "Square feet (ft²)"], ["acre", "Acres"], ["ha", "Hectares (ha)"]],
    speed: [["ms", "Meters/sec (m/s)"], ["kmh", "Kilometers/hour (km/h)"], ["mph", "Miles/hour (mph)"], ["kn", "Knots (kn)"]]
  };
  var UNIT_DEFAULTS = { length: ["km", "m"], weight: ["kg", "lb"], temperature: ["c", "f"], area: ["m2", "ft2"], speed: ["kmh", "mph"] };
  function fillUnits() {
    var cat = $("unit-category").value;
    ["unit-from", "unit-to"].forEach(function (id, idx) {
      var sel = $(id);
      sel.innerHTML = "";
      UNIT_LABELS[cat].forEach(function (pair) {
        var opt = document.createElement("option");
        opt.value = pair[0]; opt.textContent = pair[1];
        sel.appendChild(opt);
      });
      sel.value = UNIT_DEFAULTS[cat][idx];
    });
    updateUnit();
  }
  function unitLabel(cat, code) {
    var found = UNIT_LABELS[cat].filter(function (p) { return p[0] === code; })[0];
    return found ? found[1] : code;
  }
  function updateUnit() {
    var status = $("unit-result");
    var cat = $("unit-category").value;
    var value = parseFloat($("unit-value").value);
    if (!isFinite(value)) { show(status, "Enter a number to convert.", true); return; }
    try {
      var result = convertUnit(value, $("unit-from").value, $("unit-to").value);
      show(status, formatNumber(value) + " " + unitLabel(cat, $("unit-from").value) +
        "  =  " + formatNumber(result) + " " + unitLabel(cat, $("unit-to").value));
    } catch (err) { show(status, err.message, true); }
  }
  if ($("unit-category")) {
    $("unit-category").addEventListener("change", fillUnits);
    ["unit-value", "unit-from", "unit-to"].forEach(function (id) {
      $(id).addEventListener("input", updateUnit);
      $(id).addEventListener("change", updateUnit);
    });
    $("unit-swap").addEventListener("click", function () {
      var from = $("unit-from").value;
      $("unit-from").value = $("unit-to").value;
      $("unit-to").value = from;
      updateUnit();
    });
    fillUnits();
  }

  /* ---------- 7. To-Do & Notes (localStorage) ---------- */
  var todos = [];
  try { todos = JSON.parse(localStorage.getItem("ass-todos") || "[]"); if (!Array.isArray(todos)) todos = []; }
  catch (e) { todos = []; }
  function saveTodos() { try { localStorage.setItem("ass-todos", JSON.stringify(todos)); } catch (e) { /* storage unavailable */ } }
  function renderTodos() {
    var list = $("todo-list");
    if (!list) return;
    list.innerHTML = "";
    $("todo-empty").style.display = todos.length ? "none" : "";
    todos.forEach(function (todo, idx) {
      var li = document.createElement("li");
      if (todo.done) li.className = "done";
      var box = document.createElement("input");
      box.type = "checkbox"; box.checked = !!todo.done;
      box.setAttribute("aria-label", "Mark task done: " + todo.text);
      box.addEventListener("change", function () { todos[idx].done = box.checked; saveTodos(); renderTodos(); });
      var span = document.createElement("span");
      span.className = "todo-text"; span.textContent = todo.text;
      var del = document.createElement("button");
      del.type = "button"; del.className = "todo-del"; del.textContent = "✕";
      del.setAttribute("aria-label", "Delete task: " + todo.text);
      del.addEventListener("click", function () { todos.splice(idx, 1); saveTodos(); renderTodos(); });
      li.appendChild(box); li.appendChild(span); li.appendChild(del);
      list.appendChild(li);
    });
  }
  if ($("todo-form")) {
    $("todo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var text = $("todo-input").value.trim();
      if (!text) return;
      todos.push({ text: text, done: false });
      $("todo-input").value = "";
      saveTodos(); renderTodos();
    });
    renderTodos();
  }
  if ($("notes-text")) {
    try { $("notes-text").value = localStorage.getItem("ass-notes") || ""; } catch (e) { /* storage unavailable */ }
    var notesTimer = null;
    $("notes-text").addEventListener("input", function () {
      $("notes-saved").textContent = "Saving…";
      clearTimeout(notesTimer);
      notesTimer = setTimeout(function () {
        try {
          localStorage.setItem("ass-notes", $("notes-text").value);
          $("notes-saved").textContent = "Saved in this browser ✓";
        } catch (e) {
          $("notes-saved").textContent = "Could not save — browser storage is unavailable.";
        }
      }, 400);
    });
    $("notes-clear").addEventListener("click", function () {
      $("notes-text").value = "";
      try { localStorage.removeItem("ass-notes"); } catch (e) { /* ignore */ }
      $("notes-saved").textContent = "Note cleared.";
    });
  }

  /* ---------- 8. Developer tools ---------- */
  function runJson(minify) {
    var status = $("json-result");
    var text = $("json-input").value;
    if (!text.trim()) { show(status, "Paste some JSON first.", true); return; }
    var r = minify ? minifyJSON(text) : formatJSON(text, 2);
    if (r.ok) {
      $("json-output").value = r.formatted;
      show(status, "Valid JSON ✓ " + (minify ? "Minified." : "Formatted with 2-space indent."));
    } else {
      $("json-output").value = "";
      show(status, "Invalid JSON: " + r.error, true);
    }
  }
  if ($("json-format")) $("json-format").addEventListener("click", function () { runJson(false); });
  if ($("json-minify")) $("json-minify").addEventListener("click", function () { runJson(true); });
  if ($("json-copy")) $("json-copy").addEventListener("click", function () {
    if (!$("json-output").value) { show($("json-result"), "Format or minify JSON first, then copy the result.", true); return; }
    copyText($("json-output").value, $("json-result"), "JSON");
  });
  if ($("entity-encode")) $("entity-encode").addEventListener("click", function () {
    $("entity-output").value = encodeHtmlEntities($("entity-input").value);
  });
  if ($("entity-decode")) $("entity-decode").addEventListener("click", function () {
    $("entity-output").value = decodeHtmlEntities($("entity-input").value);
  });
  if ($("entity-copy")) $("entity-copy").addEventListener("click", function () {
    if (!$("entity-output").value) return;
    copyText($("entity-output").value, $("json-result"), "Result");
  });

  function setColor(rgb, sourceId) {
    var c = convertColor(rgb);
    if (sourceId !== "color-hex") $("color-hex").value = c.hex;
    if (sourceId !== "color-rgb") $("color-rgb").value = c.rgb;
    if (sourceId !== "color-hsl") $("color-hsl").value = c.hsl;
    if (sourceId !== "color-picker") $("color-picker").value = c.hex.toLowerCase();
    $("color-swatch").style.background = c.hex;
    show($("color-result"), c.hex + "  •  " + c.rgb + "  •  " + c.hsl);
  }
  if ($("color-hex")) {
    $("color-hex").addEventListener("input", function () {
      try { setColor(hexToRgb(this.value), "color-hex"); }
      catch (e) { show($("color-result"), e.message, true); }
    });
    $("color-rgb").addEventListener("input", function () {
      try { setColor(parseRgb(this.value), "color-rgb"); }
      catch (e) { show($("color-result"), e.message, true); }
    });
    $("color-hsl").addEventListener("input", function () {
      try { var hsl = parseHsl(this.value); setColor(hslToRgb(hsl.h, hsl.s, hsl.l), "color-hsl"); }
      catch (e) { show($("color-result"), e.message, true); }
    });
    $("color-picker").addEventListener("input", function () {
      try { setColor(hexToRgb(this.value), "color-picker"); } catch (e) { /* picker always valid */ }
    });
    try { setColor(hexToRgb($("color-hex").value), null); } catch (e) { /* defaults are valid */ }
  }

  /* ---------- 9. Design: palette ---------- */
  function renderPalette() {
    var box = $("palette");
    if (!box) return;
    box.innerHTML = "";
    generatePalette().forEach(function (hex) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "swatch";
      btn.setAttribute("aria-label", "Copy color " + hex);
      var fill = document.createElement("i");
      fill.style.background = hex;
      var label = document.createElement("span");
      label.textContent = hex;
      btn.appendChild(fill); btn.appendChild(label);
      btn.addEventListener("click", function () { copyText(hex, $("palette-result"), hex); });
      box.appendChild(btn);
    });
  }
  if ($("palette")) { renderPalette(); $("palette-new").addEventListener("click", renderPalette); }

  /* Generate a starter QR once libraries have had a chance to load. */
  if ($("qr-box")) {
    if (typeof window.QRCode !== "undefined") makeQr();
    else window.addEventListener("load", function () {
      if (typeof window.QRCode !== "undefined") makeQr();
    });
  }
})();
