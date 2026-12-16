/* Pageant Atlas contact page: topic picker and the contact form (same service and fields as before). */
(function () {
  "use strict";
  var ENDPOINT = "https://iomlvngtcsjkyjgggoxf.supabase.co/functions/v1/pageant-atlas-contact";
  var form = document.getElementById("contactForm");
  if (!form) return;
  var submit = document.getElementById("submitBtn");
  var status = document.getElementById("formStatus");
  var topic = document.getElementById("topic");
  var chips = document.querySelectorAll(".chip");
  var cards = document.querySelectorAll(".hcard");
  var small = window.matchMedia("(max-width: 900px)");

  function setTopic(value) {
    topic.value = value;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-topic") === value ? "true" : "false"); });
    cards.forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-pick") === value ? "true" : "false"); });
  }
  chips.forEach(function (c) { c.addEventListener("click", function () { setTopic(c.getAttribute("data-topic")); }); });
  cards.forEach(function (c) {
    c.addEventListener("click", function () {
      setTopic(c.getAttribute("data-pick"));
      if (small.matches) document.getElementById("message-form").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  function showStatus(message, type) { status.textContent = message; status.className = "status " + type; }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    status.className = "status";
    if (!form.reportValidity()) return;

    var turnstileInput = form.querySelector('input[name="cf-turnstile-response"]');
    var turnstileToken = turnstileInput ? turnstileInput.value : "";
    if (!turnstileToken) {
      showStatus("Please complete the security check before sending your message.", "err");
      return;
    }

    submit.disabled = true;
    submit.textContent = "Sending…";

    var payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      topic: topic.value,
      message: document.getElementById("message").value.trim(),
      website: document.getElementById("website").value.trim(),
      turnstileToken: turnstileToken
    };

    try {
      var response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify(payload)
      });
      var data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok || data.ok !== true) throw new Error(data.error || "We could not send your message right now.");
      showStatus(data.message || "Your message has been sent to Pageant Atlas.", "ok");
      form.reset();
      setTopic(chips[0].getAttribute("data-topic"));
      if (window.turnstile) { try { window.turnstile.reset(); } catch (_) {} }
    } catch (error) {
      showStatus(error && error.message ? error.message : "We could not send your message right now. Please try again.", "err");
      if (window.turnstile) { try { window.turnstile.reset(); } catch (_) {} }
    } finally {
      submit.disabled = false;
      submit.textContent = "Send Message";
    }
  });
})();
