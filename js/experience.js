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

  /* Lash lines: one in the page header, one above the closing invitation */
  function lashLine(cls) {
    var n = 15, d = '<path pathLength="1" d="M10 14 Q110 74 210 14"/>';
    for (var i = 0; i < n; i++) {
      var t = 0.06 + 0.88 * i / (n - 1), u = t * 2 - 1;
      var x = 10 + 200 * t, y = 14 + 120 * t * (1 - t);
      var len = 20 + 16 * (1 - u * u) + 5 * Math.max(0, u);
      var ex = x + u * len * 0.95, ey = y + len * (1 - 0.35 * Math.abs(u));
      d += '<path class="lash" pathLength="1" style="--i:' + i + ";--d:" + (4 + Math.abs(i - (n - 1) / 2)) +
        ";transform-origin:" + x.toFixed(1) + "px " + y.toFixed(1) + 'px" d="M' + x.toFixed(1) + " " + y.toFixed(1) +
        " Q" + (x + u * len * 0.25).toFixed(1) + " " + (y + len * 0.7).toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1) + '"/>';
    }
    return '<svg class="lash-line ' + cls + '" viewBox="0 0 220 88" aria-hidden="true" focusable="false">' + d + "</svg>";
  }
  var pageHero = document.querySelector(".page-hero");
  if (pageHero) pageHero.insertAdjacentHTML("beforeend", lashLine("lash-line--hero"));
  var close = document.querySelector("main .section--dark:last-of-type .center");
  if (close) close.insertAdjacentHTML("afterbegin", lashLine(""));
  document.querySelectorAll(".lash-line").forEach(function (lash) {
    if (!hasIO) { lash.classList.add("is-drawn"); return; }
    var lo = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { lo.disconnect(); lash.classList.add("is-drawn"); }
    }, { threshold: 0.4 });
    lo.observe(lash);
  });

  /* Always-moving layer */
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (footer) {
    var names = ["Classic", "Hybrid", "Volume", "Mega Volume", "Lash Lift &amp; Tint", "Brow Lamination", "Head Spa"];
    var run = "<span>" + names.join("</span><span>") + "</span>";
    var ribbon = make("div", "ribbon", '<div class="ribbon__track">' + run + run + run + run + "</div>");
    ribbon.setAttribute("aria-hidden", "true");
    var photoHero = document.querySelector(".hero");
    if (photoHero) photoHero.insertAdjacentElement("afterend", ribbon);
    else footer.insertAdjacentElement("beforebegin", ribbon);
  }

  if (!calm) {
    var off = false;
    try { off = localStorage.getItem("nora-motion") === "off"; } catch (err) { /* storage blocked */ }
    var toggle = make("button", "motion-toggle",
      '<svg class="pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>' +
      '<svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>');
    toggle.type = "button";
    var canvas = make("canvas", "drift");
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    document.body.appendChild(toggle);

    /* Loose gold lashes and glints rising up the page; scrolling stirs them */
    var ctx = canvas.getContext("2d"), W = 0, H = 0, bits = [], raf = 0, last = 0, lastY = window.scrollY, wind = 0;
    var seed = function (anywhere) {
      var lash = Math.random() < 0.6;
      return {
        lash: lash, x: Math.random() * W, y: anywhere ? Math.random() * H : H + 40,
        size: lash ? 16 + Math.random() * 22 : 1.2 + Math.random() * 1.8,
        fall: 12 + Math.random() * 22, sway: 10 + Math.random() * 22, phase: Math.random() * 6.28,
        rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.8, alpha: 0.4 + Math.random() * 0.35
      };
    };
    var fit = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5), oldW = W;
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (W !== oldW) {
        bits = [];
        for (var i = 0, n = W < 700 ? 16 : 34; i < n; i++) bits.push(seed(true));
      }
      draw(0);
    };
    var draw = function (dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      bits.forEach(function (b, i) {
        b.phase += dt * 0.9; b.rot += b.spin * dt;
        b.y -= (b.fall + wind) * dt;
        var x = b.x + Math.sin(b.phase) * b.sway;
        if (b.y < -40) b = bits[i] = seed(false);
        else if (b.y > H + 60) b.y = -30;
        if (b.lash) {
          ctx.save();
          ctx.translate(x, b.y); ctx.rotate(b.rot);
          ctx.globalAlpha = b.alpha; ctx.strokeStyle = "#C9A22E"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-b.size / 2, 0); ctx.quadraticCurveTo(0, -b.size * 0.45, b.size / 2, -b.size * 0.1); ctx.stroke();
          ctx.restore();
        } else {
          ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(b.phase * 1.7)); ctx.fillStyle = "#D4AF37";
          ctx.beginPath(); ctx.arc(x, b.y, b.size, 0, 6.283); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };
    var tick = function (now) {
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      var y = window.scrollY;
      wind += (Math.max(-400, Math.min(400, (y - lastY) * 14)) - wind) * 0.08; lastY = y;
      draw(dt);
      raf = requestAnimationFrame(tick);
    };
    var apply = function () {
      root.classList.toggle("motion-off", off);
      toggle.setAttribute("aria-label", off ? "Play background motion" : "Pause background motion");
      cancelAnimationFrame(raf);
      if (!off) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    toggle.addEventListener("click", function () {
      off = !off;
      try { localStorage.setItem("nora-motion", off ? "off" : "on"); } catch (err) { /* storage blocked */ }
      apply();
    });
    window.addEventListener("resize", fit);
    fit();
    apply();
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
