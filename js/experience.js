/* Nora Beauty Lounge: experience layer (no dependencies)
   Reading progress, mobile booking bar, section jump bar, gallery viewer, lash line.
   Everything here is an enhancement: pages stay complete without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  var header = document.querySelector(".site-header");
  var footer = document.querySelector(".site-footer");
  var hasIO = "IntersectionObserver" in window;

  function make(tag, cls, html) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html) el.innerHTML = html;
    return el;
  }

  /* Mobile booking bar: after the hero, away again at the footer. Skips pages with their own bar. */
  var bar = null;
  var hero = document.querySelector(".hero, .page-hero");
  if (hero && footer && !document.querySelector(".hol-bar")) {
    bar = make("div", "book-bar",
      '<a class="btn btn--call" href="tel:+16787901706" data-cta="mobile_bar_phone" aria-label="Call Nora Beauty Lounge">Call</a>' +
      '<a class="btn btn--gold" href="https://www.vagaro.com/norabeautylounge" data-cta="mobile_bar_book">Book Now</a>');
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Quick booking");
    document.body.appendChild(bar);
  }

  /* Section jump bar, built from each section's own label */
  var jumpLinks = [], jumpList = null, activeJump = null;
  var main = document.querySelector("main[data-jump]");
  if (main) {
    var nav = make("nav", "jump");
    nav.setAttribute("aria-label", "On this page");
    jumpList = make("ul", "container");
    main.querySelectorAll("section.section:not(.section--dark)").forEach(function (sec, i) {
      var label = sec.querySelector(".eyebrow");
      if (!label) return;
      if (!sec.id) sec.id = "section-" + (i + 1);
      var li = make("li"), a = make("a");
      a.href = "#" + sec.id;
      a.textContent = label.textContent;
      li.appendChild(a);
      jumpList.appendChild(li);
      jumpLinks.push({ a: a, sec: sec });
    });
    nav.appendChild(jumpList);
    main.querySelector(".page-hero").insertAdjacentElement("afterend", nav);
  }

  function markJump() {
    var line = window.innerHeight * 0.35, now = null;
    jumpLinks.forEach(function (j) { if (j.sec.getBoundingClientRect().top <= line) now = j; });
    if (now === activeJump) return;
    if (activeJump) activeJump.a.removeAttribute("aria-current");
    activeJump = now;
    if (!now) return;
    now.a.setAttribute("aria-current", "true");
    jumpList.scrollTo({ left: now.a.offsetLeft - (jumpList.clientWidth - now.a.offsetWidth) / 2, behavior: "auto" });
  }

  /* One scroll handler, one frame */
  var queued = false;
  function update() {
    queued = false;
    var max = root.scrollHeight - window.innerHeight;
    if (header) header.style.setProperty("--read", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 1);
    if (bar) {
      bar.classList.toggle("is-on",
        hero.getBoundingClientRect().bottom < 80 && footer.getBoundingClientRect().top > window.innerHeight - 40);
    }
    if (jumpLinks.length) markJump();
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();

  /* Keep sticky and anchor offsets true to the header's real height */
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(function () { root.style.setProperty("--head-h", header.offsetHeight + "px"); }).observe(header);
  }

  /* Lash line above the closing invitation */
  var close = document.querySelector("main .section--dark:last-of-type .center");
  if (close) {
    var n = 15, d = '<path pathLength="1" d="M10 14 Q110 74 210 14"/>';
    for (var i = 0; i < n; i++) {
      var t = 0.06 + 0.88 * i / (n - 1), u = t * 2 - 1;
      var x = 10 + 200 * t, y = 14 + 120 * t * (1 - t);
      var len = 20 + 16 * (1 - u * u) + 5 * Math.max(0, u);
      var ex = x + u * len * 0.95, ey = y + len * (1 - 0.35 * Math.abs(u));
      d += '<path pathLength="1" style="--d:' + (4 + Math.abs(i - (n - 1) / 2)) + '" d="M' + x.toFixed(1) + " " + y.toFixed(1) +
        " Q" + (x + u * len * 0.25).toFixed(1) + " " + (y + len * 0.7).toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1) + '"/>';
    }
    close.insertAdjacentHTML("afterbegin", '<svg class="lash-line" viewBox="0 0 220 88" aria-hidden="true" focusable="false">' + d + "</svg>");
    var lash = close.querySelector(".lash-line");
    if (hasIO) {
      var lo = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { lo.disconnect(); lash.classList.add("is-drawn"); }
      }, { threshold: 0.6 });
      lo.observe(lash);
    } else { lash.classList.add("is-drawn"); }
  }

  /* Gallery viewer */
  var figs = Array.prototype.slice.call(document.querySelectorAll(".gallery-grid figure"));
  if (figs.length && window.HTMLDialogElement) {
    var icon = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    var dlg = make("dialog", "viewer",
      '<img class="viewer__img" alt="">' +
      '<div class="viewer__bar"><button type="button" class="viewer__prev" aria-label="Previous photo">' + icon("M15 5l-7 7 7 7") + "</button>" +
      '<p class="viewer__cap" aria-live="polite"></p>' +
      '<button type="button" class="viewer__next" aria-label="Next photo">' + icon("M9 5l7 7-7 7") + "</button></div>" +
      '<button type="button" class="viewer__close" aria-label="Close photo">' + icon("M6 6l12 12M18 6L6 18") + "</button>");
    dlg.setAttribute("aria-label", "Gallery photo");
    document.body.appendChild(dlg);
    var big = dlg.querySelector("img"), cap = dlg.querySelector(".viewer__cap"), at = 0, startX = null;

    var show = function (i) {
      at = (i + figs.length) % figs.length;
      var img = figs[at].querySelector("img"), text = figs[at].querySelector("figcaption");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      cap.textContent = (text ? text.textContent + " (" : "(") + (at + 1) + " of " + figs.length + ")";
      big.classList.remove("is-new");
      void big.offsetWidth;
      big.classList.add("is-new");
    };
    figs.forEach(function (f, i) {
      f.style.setProperty("--i", i % 6);
      var text = f.querySelector("figcaption");
      var b = make("button", "gallery-open");
      b.type = "button";
      b.setAttribute("aria-label", "View larger: " + (text ? text.textContent : "photo " + (i + 1)));
      b.addEventListener("click", function () { show(i); dlg.showModal(); });
      f.appendChild(b);
    });
    dlg.querySelector(".viewer__prev").addEventListener("click", function () { show(at - 1); });
    dlg.querySelector(".viewer__next").addEventListener("click", function () { show(at + 1); });
    dlg.querySelector(".viewer__close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { figs[at].querySelector(".gallery-open").focus(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
    dlg.addEventListener("touchstart", function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    dlg.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }
})();
