/* Amin Sharif Shuvo — Explore page widgets: budgeting calculator, BMI,
   shopping comparison links and a Pomodoro timer. Weather lives in portal.js.
   Pure helpers (bmi, budgetTotals) are exported for Node testing. */
(function () {
  "use strict";

  /* ---------- Pure helpers ---------- */
  function bmi(weightKg, heightCm) {
    var w = Number(weightKg), h = Number(heightCm) / 100;
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return null;
    var value = w / (h * h);
    var category =
      value < 18.5 ? "Underweight" :
      value < 25 ? "Healthy weight" :
      value < 30 ? "Overweight" : "Obese";
    return { value: Math.round(value * 10) / 10, category: category };
  }

  function budgetTotals(income, expenses) {
    var inc = Number(income) || 0;
    var total = (expenses || []).reduce(function (sum, n) {
      var v = Number(n);
      return sum + (isFinite(v) && v > 0 ? v : 0);
    }, 0);
    var savings = inc - total;
    return {
      income: inc,
      expenses: total,
      savings: savings,
      savingsRate: inc > 0 ? Math.round((savings / inc) * 1000) / 10 : 0
    };
  }

  function shoppingLinks(query) {
    var q = encodeURIComponent(String(query || "").trim());
    return [
      { name: "Daraz", url: "https://www.daraz.com.bd/catalog/?q=" + q },
      { name: "Google Shopping", url: "https://www.google.com/search?tbm=shop&q=" + q },
      { name: "Amazon", url: "https://www.amazon.com/s?k=" + q }
    ];
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { bmi: bmi, budgetTotals: budgetTotals, shoppingLinks: shoppingLinks };
  }
  if (typeof document === "undefined") return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function taka(n) {
    return "৳" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  }

  /* ---------- Budgeting calculator ---------- */
  function initBudget() {
    var form = document.getElementById("budget-form");
    if (!form) return;
    var rows = document.getElementById("budget-rows");
    var result = document.getElementById("budget-result");

    function addRow(label) {
      var wrap = document.createElement("div");
      wrap.className = "field";
      wrap.innerHTML = "<label>" + esc(label) +
        ' (BDT)<input class="input" type="number" min="0" step="any" inputmode="decimal" data-expense placeholder="0"></label>';
      rows.appendChild(wrap);
    }
    ["Rent / housing", "Food", "Transport", "Bills & mobile", "Other"].forEach(addRow);

    var addBtn = document.getElementById("budget-add");
    if (addBtn) addBtn.addEventListener("click", function () { addRow("Extra expense"); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var income = document.getElementById("budget-income").value;
      var expenses = Array.prototype.map.call(
        rows.querySelectorAll("[data-expense]"), function (i) { return i.value; });
      var t = budgetTotals(income, expenses);
      result.innerHTML =
        "Income: <b>" + taka(t.income) + "</b> &nbsp;•&nbsp; Expenses: <b>" + taka(t.expenses) +
        "</b><br>Savings: <b>" + taka(t.savings) + "</b> (" + t.savingsRate + "% of income)" +
        (t.savings < 0 ? "<br>Your expenses are higher than your income — look for one cost to reduce first."
          : t.savingsRate >= 20 ? "<br>Excellent — saving 20% or more is a strong habit."
          : "<br>Try to grow savings toward 20% of income, step by step.");
    });
  }

  /* ---------- BMI calculator ---------- */
  function initBmi() {
    var form = document.getElementById("bmi-form");
    if (!form) return;
    var result = document.getElementById("bmi-result");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = bmi(document.getElementById("bmi-weight").value,
                  document.getElementById("bmi-height").value);
      result.innerHTML = r
        ? "Your BMI is <b>" + r.value + "</b> — <b>" + r.category + "</b> (healthy range: 18.5–24.9)."
        : "Please enter a valid weight (kg) and height (cm).";
    });
  }

  /* ---------- Shopping comparison ---------- */
  function initShopping() {
    var form = document.getElementById("shop-form");
    if (!form) return;
    var input = document.getElementById("shop-input");
    var box = document.getElementById("shop-results");
    function render() {
      var q = input.value.trim();
      if (!q) { box.innerHTML = ""; return; }
      box.innerHTML = shoppingLinks(q).map(function (s) {
        return '<a class="search-hit" href="' + s.url + '" target="_blank" rel="noopener">' +
          "<span><b>" + esc(s.name) + '</b><span>“' + esc(q) + '” — opens in a new tab</span></span>' +
          '<span class="arrow" aria-hidden="true">↗</span></a>';
      }).join("");
    }
    input.addEventListener("input", render);
    form.addEventListener("submit", function (e) { e.preventDefault(); render(); });
  }

  /* ---------- Pomodoro timer ---------- */
  function initPomodoro() {
    var display = document.getElementById("pomo-time");
    if (!display) return;
    var modeLabel = document.getElementById("pomo-mode");
    var MODES = { focus: 25 * 60, break: 5 * 60 };
    var mode = "focus", remaining = MODES.focus, timer = null;

    function draw() {
      var m = Math.floor(remaining / 60), s = remaining % 60;
      display.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      modeLabel.textContent = mode === "focus" ? "Focus" : "Break";
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function setMode(next) { stop(); mode = next; remaining = MODES[next]; draw(); }

    document.getElementById("pomo-start").addEventListener("click", function () {
      if (timer) return;
      timer = setInterval(function () {
        remaining -= 1;
        if (remaining <= 0) {
          var finished = mode;
          setMode(finished === "focus" ? "break" : "focus");
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("Pomodoro", {
                body: finished === "focus" ? "Focus session done — take a 5 minute break."
                                           : "Break over — back to focus."
              });
            } catch (e) { /* ignore */ }
          }
          return;
        }
        draw();
      }, 1000);
    });
    document.getElementById("pomo-pause").addEventListener("click", stop);
    document.getElementById("pomo-reset").addEventListener("click", function () { setMode(mode); });
    document.getElementById("pomo-focus").addEventListener("click", function () { setMode("focus"); });
    document.getElementById("pomo-break").addEventListener("click", function () { setMode("break"); });
    draw();
  }

  function init() { initBudget(); initBmi(); initShopping(); initPomodoro(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
