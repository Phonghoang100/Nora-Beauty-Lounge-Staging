/* Nora Beauty Lounge: booking confirmation conversion (GA4)
   - Sends one `booking_confirmed` event per browser session when this page loads.
   - Goes through window.noraTrack (js/analytics.js), so nothing is sent unless the visitor accepted analytics cookies.
   - Optional link parameter ?service=Name is recorded as `service_name`. Never put personal details in the link. */
(function () {
  "use strict";
  var KEY = "nora-booking-confirmed";

  function send() {
    if (!window.noraTrack) return; /* analytics.js failed to load (for example, blocked): nothing to send */
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch (err) { /* storage blocked: still send once for this page view */ }

    var params = { page_path: location.pathname };
    try {
      var q = new URLSearchParams(location.search);
      var service = (q.get("service") || "").replace(/[^\w .&'-]/g, "").slice(0, 60);
      if (service) params.service_name = service;
      ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
        var v = (q.get(k) || "").replace(/[^\w .-]/g, "").slice(0, 60);
        if (v) params[k.replace("utm_", "booking_")] = v;
      });
    } catch (err) { /* ignore malformed query strings */ }

    window.noraTrack("booking_confirmed", params);
  }

  /* analytics.js loads async, so wait for the page to finish loading before sending */
  if (document.readyState === "complete") send();
  else window.addEventListener("load", send);
})();
