/* ============================================================
   NOVA — storefront demo
   Vanilla JavaScript. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var imgSrc = function (v) { return (window.NOVA_IMAGES && window.NOVA_IMAGES[v]) || v; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── Year ─────────────────────────────────────────────── */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Nav state + scroll progress ──────────────────────── */
  var nav = $("#nav");
  var bar = $("#progressBar");
  var story = $("#story");
  var storyImg = $("#storyImg");
  var storyFill = $("#storyFill");
  var steps = $$("#storySteps .step");
  var rail = $("#collection");
  var track = $("#railTrack");
  var railPin = $(".rail__pin");
  var band = $("#craft");
  var bandImg = $("#bandImg");

  function isNarrow() { return window.innerWidth <= 900; }

  function layoutRail() {
    if (!rail || !track || !railPin) return;
    if (isNarrow()) {
      rail.style.height = "";
      track.style.transform = "";
      return;
    }
    var dist = Math.max(0, track.scrollWidth - railPin.clientWidth);
    rail.style.height = (window.innerHeight + dist) + "px";
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var docH = document.documentElement.scrollHeight - window.innerHeight;

      if (nav) nav.classList.toggle("is-stuck", y > 40);
      if (bar) bar.style.width = (docH > 0 ? clamp(y / docH, 0, 1) * 100 : 0) + "%";

      if (!reduceMotion) {
        // Sticky story
        if (story && storyImg && !isNarrow()) {
          var sRect = story.getBoundingClientRect();
          var sTotal = story.offsetHeight - window.innerHeight;
          var p = clamp(-sRect.top / (sTotal || 1), 0, 1);
          storyImg.style.transform = "scale(" + (1.02 + p * 0.1).toFixed(4) + ") translate3d(0," + (-p * 14).toFixed(2) + "px,0)";
          if (storyFill) storyFill.style.width = (p * 100).toFixed(2) + "%";
          var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
          steps.forEach(function (el, i) { el.classList.toggle("is-active", i === idx); });
        }

        // Horizontal rail
        if (rail && track && railPin && !isNarrow()) {
          var rRect = rail.getBoundingClientRect();
          var rTotal = rail.offsetHeight - window.innerHeight;
          var rp = clamp(-rRect.top / (rTotal || 1), 0, 1);
          var dist = Math.max(0, track.scrollWidth - railPin.clientWidth);
          track.style.transform = "translate3d(" + (-rp * dist).toFixed(2) + "px,0,0)";
        }

        // Band parallax
        if (band && bandImg) {
          var bRect = band.getBoundingClientRect();
          var bProg = clamp((window.innerHeight - bRect.top) / (window.innerHeight + bRect.height), 0, 1);
          bandImg.style.transform = "translate3d(0," + ((bProg - 0.5) * -70).toFixed(2) + "px,0) scale(1.04)";
        }
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { layoutRail(); onScroll(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { layoutRail(); onScroll(); });
  }
  window.addEventListener("load", function () { layoutRail(); onScroll(); });

  /* ── Reveal on scroll ─────────────────────────────────── */
  var revealTargets = $$(".shop__head > *:not(.shop__note), .card, .stat, .band__inner > *, .foot__top > *, .rail__head > *");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (Math.min(i, 6) * 55) + "ms";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ── Counters ─────────────────────────────────────────── */
  var counters = $$(".count");
  function runCount(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var start = performance.now();
    var dur = 1400;
    function tick(now) {
      var t = clamp((now - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* ── Cursor glow + hero tilt (fine pointers only) ─────── */
  var glow = $("#glowFollow");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && glow && !reduceMotion) {
    var gx = 0, gy = 0, cx = 0, cy = 0, glowOn = false;
    window.addEventListener("pointermove", function (e) {
      gx = e.clientX; gy = e.clientY;
      if (!glowOn) { glowOn = true; glow.classList.add("is-on"); cx = gx; cy = gy; }
    }, { passive: true });
    (function loop() {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      requestAnimationFrame(loop);
    })();
  }

  var heroMedia = $("#heroMedia");
  var heroPanel = heroMedia ? $(".hero__panel", heroMedia) : null;
  if (fine && heroPanel && !reduceMotion) {
    heroMedia.addEventListener("pointermove", function (e) {
      var r = heroMedia.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      heroPanel.style.transform = "perspective(1200px) rotateX(" + (-py * 7).toFixed(2) + "deg) rotateY(" + (px * 9).toFixed(2) + "deg)";
    });
    heroMedia.addEventListener("pointerleave", function () {
      heroPanel.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ── Toast ────────────────────────────────────────────── */
  var toastEl = $("#toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove("is-on"); }, 3200);
  }

  /* ── Cart ─────────────────────────────────────────────── */
  var cart = {};
  var cartEl = $("#cart");
  var scrim = $("#scrim");
  var itemsEl = $("#cartItems");
  var emptyEl = $("#cartEmpty");
  var totalEl = $("#cartTotal");
  var bagCount = $("#bagCount");
  var bagBtn = $("#openCart");
  var lastFocus = null;

  function money(n) { return "$" + n.toLocaleString("en-US"); }

  function cartCount() {
    return Object.keys(cart).reduce(function (sum, k) { return sum + cart[k].qty; }, 0);
  }

  function renderCart() {
    if (!itemsEl) return;
    itemsEl.innerHTML = "";
    var keys = Object.keys(cart);
    var total = 0;
    var count = 0;

    keys.forEach(function (key) {
      var item = cart[key];
      total += item.price * item.qty;
      count += item.qty;

      var row = document.createElement("div");
      row.className = "cart-item";

      var img = document.createElement("img");
      img.src = item.img;
      img.alt = item.name;
      img.width = 64;
      img.height = 64;

      var info = document.createElement("div");
      var h = document.createElement("h3");
      h.textContent = item.name;
      var sub = document.createElement("p");
      sub.textContent = item.color ? item.color + " · " + money(item.price) : money(item.price);

      var qty = document.createElement("div");
      qty.className = "qty";
      var minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", "Remove one " + item.name);
      minus.addEventListener("click", function () { changeQty(key, -1); });
      var num = document.createElement("span");
      num.textContent = String(item.qty);
      var plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", "Add one " + item.name);
      plus.addEventListener("click", function () { changeQty(key, 1); });
      qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);

      info.appendChild(h); info.appendChild(sub); info.appendChild(qty);

      var price = document.createElement("span");
      price.className = "cart-item__price";
      price.textContent = money(item.price * item.qty);

      row.appendChild(img); row.appendChild(info); row.appendChild(price);
      itemsEl.appendChild(row);
    });

    if (emptyEl) emptyEl.hidden = keys.length > 0;
    if (totalEl) totalEl.textContent = money(total);
    if (bagCount) bagCount.textContent = String(count);
  }

  function changeQty(key, delta) {
    if (!cart[key]) return;
    cart[key].qty += delta;
    if (cart[key].qty <= 0) delete cart[key];
    renderCart();
  }

  function addToCart(name, price, color, img) {
    var key = name + "|" + (color || "-");
    if (cart[key]) cart[key].qty += 1;
    else cart[key] = { name: name, price: price, color: color, img: img, qty: 1 };
    renderCart();
    if (bagBtn) {
      bagBtn.classList.remove("is-bump");
      void bagBtn.offsetWidth;
      bagBtn.classList.add("is-bump");
    }
    toast((color ? color + " " : "") + name + " added to your bag");
  }

  function openCart() {
    if (!cartEl) return;
    if (toastEl) toastEl.classList.remove("is-on");
    lastFocus = document.activeElement;
    cartEl.classList.add("is-open");
    cartEl.setAttribute("aria-hidden", "false");
    if (scrim) { scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add("is-open"); }); }
    if (bagBtn) bagBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("is-locked");
    var close = $("#closeCart");
    if (close) close.focus();
  }

  function closeCart() {
    if (!cartEl) return;
    cartEl.classList.remove("is-open");
    cartEl.setAttribute("aria-hidden", "true");
    if (scrim) {
      scrim.classList.remove("is-open");
      window.setTimeout(function () { scrim.hidden = true; }, 380);
    }
    if (bagBtn) bagBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("is-locked");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (bagBtn) bagBtn.addEventListener("click", openCart);
  var closeBtn = $("#closeCart");
  if (closeBtn) closeBtn.addEventListener("click", closeCart);
  if (scrim) scrim.addEventListener("click", closeCart);

  $$("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".card");
      if (!card) return;
      var colorEl = $(".card__color", card);
      addToCart(
        card.getAttribute("data-name") || "NOVA",
        parseInt(card.getAttribute("data-price"), 10) || 0,
        colorEl ? colorEl.textContent.trim() : "",
        imgSrc(card.getAttribute("data-img") || "")
      );
    });
  });

  var checkout = $("#checkout");
  if (checkout) {
    checkout.addEventListener("click", function () {
      if (cartCount() === 0) { toast("Your bag is empty."); return; }
      toast("Demo store: checkout isn't connected, nothing was charged.");
    });
  }

  /* ── Swatches ─────────────────────────────────────────── */
  $$(".swatches").forEach(function (group) {
    var card = group.closest(".card");
    var img = card ? $(".card__img", card) : null;
    var label = card ? $(".card__color", card) : null;
    $$(".swatch", group).forEach(function (sw) {
      sw.addEventListener("click", function () {
        $$(".swatch", group).forEach(function (s) {
          s.classList.remove("is-active");
          s.setAttribute("aria-pressed", "false");
        });
        sw.classList.add("is-active");
        sw.setAttribute("aria-pressed", "true");
        var src = sw.getAttribute("data-img");
        var color = sw.getAttribute("data-color") || "";
        if (img && src) {
          img.style.opacity = "0";
          var next = new Image();
          next.onload = function () { img.src = src; img.style.opacity = "1"; };
          next.src = imgSrc(src);
        }
        if (label) label.textContent = color;
        if (card) {
          card.setAttribute("data-img", src || "");
          if (color) card.setAttribute("data-name", "NOVA One");
        }
      });
    });
  });

  /* ── Mobile menu ──────────────────────────────────────── */
  var burger = $("#burger");
  var menu = $("#menu");
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  }
  if (burger) {
    burger.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });
  }
  $$("#menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (cartEl && cartEl.classList.contains("is-open")) closeCart();
    if (menu && menu.classList.contains("is-open")) setMenu(false);
  });

  /* ── Signup (demo only) ───────────────────────────────── */
  var signup = $("#signup");
  if (signup) {
    signup.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("#email");
      var msg = $("#signupMsg");
      var value = input ? input.value.trim() : "";
      if (!value || value.indexOf("@") === -1) {
        if (msg) { msg.style.color = "#ed313e"; msg.textContent = "That address doesn't look right."; }
        return;
      }
      if (msg) { msg.style.color = ""; msg.textContent = "Demo store — nothing was sent, but you'd be on the list."; }
      if (input) input.value = "";
    });
  }

  /* ── Init ─────────────────────────────────────────────── */
  layoutRail();
  onScroll();
  renderCart();
})();
