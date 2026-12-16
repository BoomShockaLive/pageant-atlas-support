/* Pageant Atlas homepage: effects, interactions and the beta application form. */
(function () {
  "use strict";
  var page = document.getElementById("page");
  var small = window.matchMedia("(max-width: 700px)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- falling confetti ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var golds = ["#f3d58c", "#e8c87e", "#fff1c9", "#c99a43", "#f3c7d3", "#b8862f"];
  document.querySelectorAll("[data-confetti]").forEach(function (box) {
    if (reduce) return;
    var n = parseInt(box.getAttribute("data-confetti"), 10) || 0;
    if (small) n = Math.round(n * 0.45);
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var w = 5 + rnd() * 8, round = rnd() > 0.6, s = document.createElement("span");
      s.className = "cf";
      s.style.cssText = "left:" + (rnd() * 100).toFixed(2) + "%;width:" + w.toFixed(1) + "px;height:" + (round ? w : w * 0.45).toFixed(1) +
        "px;background:" + golds[Math.floor(rnd() * golds.length)] + ";border-radius:" + (round ? "50%" : "1px") +
        ";animation-duration:" + (7 + rnd() * 9).toFixed(1) + "s;animation-delay:" + (-rnd() * 16).toFixed(1) + "s;opacity:" + (0.55 + rnd() * 0.45).toFixed(2) +
        ";--dx:" + ((rnd() - 0.5) * 160).toFixed(0) + "px;--rot:" + ((rnd() > 0.5 ? 1 : -1) * (360 + rnd() * 720)).toFixed(0) + "deg";
      frag.appendChild(s);
    }
    box.appendChild(frag);
  });

  /* ---------- hero: curtains, spotlight, video ---------- */
  var hero = document.getElementById("top");
  var encore = document.querySelector("[data-encore]");
  if (encore) encore.addEventListener("click", function () {
    var a = hero.classList.contains("cA");
    hero.classList.toggle("cA", !a); hero.classList.toggle("cB", a);
  });
  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
    hero.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
  });
  var video = document.querySelector(".stagevid");
  if (video) {
    video.muted = true;
    if (reduce) { video.removeAttribute("autoplay"); video.pause(); }
    else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  /* ---------- pause effects ---------- */
  var pauseBtns = document.querySelectorAll("[data-pause]");
  function setPaused(on) {
    page.classList.toggle("still", on);
    pauseBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.querySelector("i").textContent = on ? "▶" : "❚❚";
      b.querySelector("span").textContent = on ? "Play effects" : "Pause effects";
    });
    if (video) { if (on) video.pause(); else if (!reduce) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } }
  }
  pauseBtns.forEach(function (b) { b.addEventListener("click", function () { setPaused(!page.classList.contains("still")); }); });

  /* ---------- crown: drag or arrow keys to turn ---------- */
  var box = document.querySelector("[data-crown]");
  if (box) {
    var crown = box.querySelector(".crown"), hint = box.querySelector(".crownhint");
    var frame = 0, drag = null, resume = null;
    function show(f) { frame = ((f % 36) + 36) % 36; box.style.setProperty("--fx", frame % 6); box.style.setProperty("--fy", Math.floor(frame / 6)); box.setAttribute("aria-valuenow", frame + 1); }
    function manual(on) { crown.classList.toggle("spin", !on); hint.textContent = on ? "Spinning by hand" : "Drag to spin the crown"; }
    box.addEventListener("pointerdown", function (e) {
      clearTimeout(resume); drag = { x: e.clientX, f: frame }; manual(true);
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
    });
    box.addEventListener("pointermove", function (e) { if (drag) show(drag.f + Math.round((e.clientX - drag.x) / 12)); });
    function up(e) {
      if (!drag) return; drag = null;
      if (e.pointerType !== "mouse") { clearTimeout(resume); resume = setTimeout(function () { manual(false); }, 4000); }
    }
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", function (e) { if (!drag && e.pointerType === "mouse") manual(false); });
    box.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); manual(true); show(frame + (e.key === "ArrowRight" ? 1 : -1));
    });
    box.addEventListener("blur", function () { manual(false); });
  }

  /* ---------- journey jewels ---------- */
  var stops = [
    { name: "Discover", line: "Find your stage", screen: "Home", desc: "Find pageants by location, date, division and system as coverage grows, and save the searches you come back to." },
    { name: "Plan", line: "Every deadline in view", screen: "Home", desc: "Checklists, deadlines and a calendar for every event, so nothing slips the week before you compete." },
    { name: "Prepare", line: "From gown to binder", screen: "My Journey", desc: "Wardrobe, journal, notes and your binder, with the details for each look and each event kept together." },
    { name: "Practice", line: "Find your voice", screen: "My Journey", desc: "Interview and speaking tools in the Speech Studio, built around what pageant stages actually ask of you." },
    { name: "Compete", line: "Walk with confidence", screen: "My Journey", desc: "Results, scorecards and earned titles in one record of your journey, season after season." }
  ];
  var gemBtns = document.querySelectorAll(".gembtn");
  var photos = document.querySelectorAll(".jphoto img");
  var screens = document.querySelectorAll(".jphone .scr img");
  function j(k) { return document.querySelector('[data-j="' + k + '"]'); }
  gemBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var i = parseInt(btn.getAttribute("data-stop"), 10), s = stops[i];
      gemBtns.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      photos.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      screens[0].classList.toggle("on", s.screen === "Home"); screens[1].classList.toggle("on", s.screen !== "Home");
      j("num").textContent = "0" + (i + 1); j("name").textContent = s.name; j("line").textContent = s.line;
      j("desc").textContent = s.desc; j("screen").textContent = s.screen;
    });
  });

  /* ---------- strike a pose ---------- */
  var flashBtn = document.querySelector("[data-flash]"), flash = document.querySelector(".flash");
  if (flashBtn && flash) flashBtn.addEventListener("click", function () {
    var a = flash.classList.contains("fa"); flash.classList.remove("fa", "fb"); void flash.offsetWidth; flash.classList.add(a ? "fb" : "fa");
  });

  /* ---------- judge's scorecard (just for fun) ---------- */
  document.querySelectorAll(".marks").forEach(function (group) {
    var marks = group.querySelectorAll(".mark");
    marks.forEach(function (m, idx) {
      m.addEventListener("click", function () { marks.forEach(function (x, k) { x.setAttribute("aria-pressed", k <= idx ? "true" : "false"); }); });
    });
  });

  /* ---------- VIP pass tilt ---------- */
  var pass = document.querySelector("[data-pass]");
  if (pass && !reduce) {
    pass.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = pass.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      pass.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
      pass.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
      pass.style.setProperty("--hx", (x * 100).toFixed(0) + "%");
    });
    pass.addEventListener("pointerleave", function () { pass.style.setProperty("--rx", "0deg"); pass.style.setProperty("--ry", "0deg"); });
  }

  /* ---------- confetti burst on a successful application ---------- */
  function burst() {
    var host = document.querySelector("[data-burst]");
    if (!host || reduce) return;
    host.innerHTML = "";
    var b = 3;
    function br() { b = (b * 48271) % 2147483647; return b / 2147483647; }
    for (var i = 0; i < 40; i++) {
      var a = br() * Math.PI * 2, d = 160 + br() * 260, w = 6 + br() * 9, round = br() > 0.5, s = document.createElement("span");
      s.style.cssText = "width:" + w.toFixed(0) + "px;height:" + (round ? w : w * 0.45).toFixed(0) + "px;border-radius:" + (round ? "50%" : "1px") +
        ";background:" + golds[i % golds.length] + ";--tx:" + (Math.cos(a) * d).toFixed(0) + "px;--ty:" + (Math.sin(a) * d - 60).toFixed(0) + "px;--rot:" + (br() * 900).toFixed(0) + "deg";
      host.appendChild(s);
    }
    setTimeout(function () { host.innerHTML = ""; }, 1800);
  }

  /* ---------- beta application form (same service and fields as before) ---------- */
  var ENDPOINT = "https://iomlvngtcsjkyjgggoxf.supabase.co/functions/v1/pageant-atlas-beta-application";
  var FORM_VERSION = "2026-09-09.3";
  var form = document.getElementById("betaForm");
  if (!form) return;
  var role = document.getElementById("role");
  var otherWrap = document.getElementById("otherRoleWrap");
  var roleOther = document.getElementById("roleOther");
  var status = document.getElementById("formStatus");
  var submit = document.getElementById("submitBtn");

  role.addEventListener("change", function () {
    var other = role.value === "other";
    otherWrap.hidden = !other;
    roleOther.required = other;
    if (!other) roleOther.value = "";
  });

  function showStatus(message, type) { status.className = "status " + type; status.textContent = message; }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    status.className = "status";
    if (!form.reportValidity()) return;

    var turnstileInput = form.querySelector('input[name="cf-turnstile-response"]');
    var turnstileToken = turnstileInput ? turnstileInput.value : "";
    if (!turnstileToken) {
      showStatus("Please complete the security check before submitting your application.", "err");
      return;
    }

    submit.disabled = true;
    submit.textContent = "Submitting…";

    var payload = {
      fullName: document.getElementById("fullName").value.trim(),
      googlePlayEmail: document.getElementById("email").value.trim(),
      state: document.getElementById("state").value,
      pageantRole: role.value,
      roleOther: roleOther.value.trim() || null,
      androidDevice: document.getElementById("device").value.trim() || null,
      androidVersion: document.getElementById("androidVersion").value.trim() || null,
      testingInterests: document.getElementById("interests").value.trim() || null,
      age18Confirmed: document.getElementById("age18").checked,
      contactConsent: document.getElementById("contactConsent").checked,
      website: document.getElementById("website").value,
      formVersion: FORM_VERSION,
      turnstileToken: turnstileToken
    };

    try {
      var response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify(payload)
      });
      var data = null;
      try { data = await response.json(); } catch (e) {}
      if (!response.ok || !data || data.ok !== true) {
        throw new Error((data && data.error) || "We could not submit your application. Please try again.");
      }
      showStatus(data.message || "Thanks! Your beta application has been received. If approved, we will contact you by email.", "ok");
      form.reset();
      otherWrap.hidden = true;
      roleOther.required = false;
      burst();
      if (window.turnstile) { try { window.turnstile.reset(); } catch (e) {} }
      status.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      showStatus((error && error.message) || "We could not submit your application. Please try again or email bigboomcreations@gmail.com.", "err");
      if (window.turnstile) { try { window.turnstile.reset(); } catch (e) {} }
    } finally {
      submit.disabled = false;
      submit.textContent = "Submit My Beta Application";
    }
  });
})();
