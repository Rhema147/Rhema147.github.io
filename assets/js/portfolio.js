/*
  Portfolio extensions: sliders, skills marquee and scroll reveal.
  No dependencies. Markup:

  <div class="slider" data-autoplay="6000">
    <div class="slider-track">
      <div class="slide">...</div>
    </div>
  </div>

  Controls (prev / dots / next) are generated automatically.
*/
(function () {
  "use strict";

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initSlider(root) {
    var track = root.querySelector(".slider-track");
    if (!track) return;
    var slides = Array.prototype.slice.call(track.children);
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;
    var delay = parseInt(root.getAttribute("data-autoplay"), 10) || 0;

    root.setAttribute("tabindex", "0");
    root.setAttribute("role", "region");
    root.setAttribute("aria-roledescription", "carousel");

    // Build controls
    var controls = document.createElement("div");
    controls.className = "slider-controls";

    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "slider-btn icon solid fa-chevron-left";
    prev.setAttribute("aria-label", "Previous slide");

    var next = document.createElement("button");
    next.type = "button";
    next.className = "slider-btn icon solid fa-chevron-right";
    next.setAttribute("aria-label", "Next slide");

    var dotsWrap = document.createElement("div");
    dotsWrap.className = "slider-dots";
    var dots = slides.map(function (_, i) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "slider-dot";
      d.setAttribute("aria-label", "Go to slide " + (i + 1));
      d.addEventListener("click", function () {
        go(i);
        restart();
      });
      dotsWrap.appendChild(d);
      return d;
    });

    controls.appendChild(prev);
    controls.appendChild(dotsWrap);
    controls.appendChild(next);
    root.parentNode.insertBefore(controls, root.nextSibling);

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(" + -index * 100 + "%)";
      dots.forEach(function (d, n) {
        d.classList.toggle("active", n === index);
        d.setAttribute("aria-current", n === index ? "true" : "false");
      });
      slides.forEach(function (s, n) {
        s.setAttribute("aria-hidden", n === index ? "false" : "true");
      });
    }

    function start() {
      if (!delay || reduceMotion) return;
      stop();
      timer = setInterval(function () {
        go(index + 1);
      }, delay);
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }
    function restart() {
      stop();
      start();
    }

    prev.addEventListener("click", function () {
      go(index - 1);
      restart();
    });
    next.addEventListener("click", function () {
      go(index + 1);
      restart();
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(index - 1); restart(); }
      if (e.key === "ArrowRight") { go(index + 1); restart(); }
    });

    // Pause while hovering or focused
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", start);

    // Touch swipe
    var startX = null;
    root.addEventListener(
      "touchstart",
      function (e) {
        startX = e.touches[0].clientX;
        stop();
      },
      { passive: true }
    );
    root.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      startX = null;
      start();
    });

    go(0);
    start();
  }

  // Duplicate marquee content so the loop is seamless
  function initMarquee(root) {
    var track = root.querySelector(".marquee-track");
    if (!track || track.getAttribute("data-cloned")) return;
    var items = Array.prototype.slice.call(track.children);
    items.forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
    track.setAttribute("data-cloned", "true");
  }

  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach(function (el) { io.observe(el); });
  }

  function init() {
    document.querySelectorAll(".slider").forEach(initSlider);
    document.querySelectorAll(".marquee").forEach(initMarquee);
    initReveal();
    var y = document.querySelectorAll("[data-year]");
    y.forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
