/* Nora Beauty Lounge: keeps the booking confirmation page for people who just booked.
   Runs in the <head>, before the page paints. A visitor is let in when ANY of these is true:
   - they arrive from vagaro.com (the booking page sends them here), or
   - the link has the booking code (?b=...), which is what the Vagaro redirect address should include, or
   - they were already let in earlier in this browser session (so a reload still works).
   Everyone else is sent to the home page. This is a front-door check only: this is a static site, so the
   code is visible in the page source and the page cannot confirm that a booking was actually made. */
(function () {
  "use strict";
  var CODE = "nb-dfde1acac4", FLAG = "nora-booking-access", ok = false;

  try { ok = sessionStorage.getItem(FLAG) === "1"; } catch (err) { /* storage blocked */ }

  if (!ok) {
    try {
      var ref = document.referrer && new URL(document.referrer).hostname;
      if (ref && /(^|\.)vagaro\.com$/i.test(ref)) ok = true;
    } catch (err) { /* ignore malformed referrer */ }
    try {
      if (new URLSearchParams(location.search).get("b") === CODE) ok = true;
    } catch (err) { /* ignore malformed query string */ }
    if (ok) { try { sessionStorage.setItem(FLAG, "1"); } catch (err) { /* ignore */ } }
  }

  if (!ok) {
    document.documentElement.style.display = "none"; /* nothing flashes before the redirect */
    location.replace("./");
  }
})();
