(function () {
  "use strict";

  var doc = document;

  function ready(fn) {
    if (doc.readyState !== "loading") fn();
    else doc.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    /* Active navigation link */
    var path = window.location.pathname.split("/").pop() || "index.html";
    doc.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === path) {
        link.classList.add("nav-link-active");
        link.setAttribute("aria-current", "page");
      }
    });

    /* Mobile menu */
    var menuBtn = doc.getElementById("menuBtn");
    var mobileMenu = doc.getElementById("mobileMenu");
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener("click", function () {
        var open = mobileMenu.classList.toggle("hidden") === false;
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.querySelector("[data-icon-open]").classList.toggle("hidden", open);
        menuBtn.querySelector("[data-icon-close]").classList.toggle("hidden", !open);
      });
    }

    /* Products dropdown */
    var productsBtn = doc.getElementById("productsBtn");
    var productsMenu = doc.getElementById("productsMenu");
    function setProducts(open) {
      if (!productsBtn || !productsMenu) return;
      productsMenu.classList.toggle("hidden", !open);
      productsBtn.setAttribute("aria-expanded", String(open));
      var chevron = productsBtn.querySelector("[data-chevron]");
      if (chevron) chevron.classList.toggle("rotate-180", open);
    }
    if (productsBtn && productsMenu) {
      productsBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setProducts(productsMenu.classList.contains("hidden"));
      });
      productsMenu.addEventListener("click", function (e) { e.stopPropagation(); });
      doc.addEventListener("click", function () { setProducts(false); });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setProducts(false);
      });
      var wrap = productsBtn.parentElement;
      wrap.addEventListener("mouseenter", function () { setProducts(true); });
      wrap.addEventListener("mouseleave", function () { setProducts(false); });
    }

    /* Sticky header shadow */
    var header = doc.getElementById("site-header");
    if (header) {
      var onScroll = function () {
        header.classList.toggle("shadow-soft", window.scrollY > 8);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    /* Footer year */
    doc.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    /* Hero carousel */
    doc.querySelectorAll("[data-carousel]").forEach(function (carousel) {
      var slides = Array.prototype.slice.call(carousel.querySelectorAll("[data-slide]"));
      if (!slides.length) return;
      var dotsWrap = carousel.querySelector("[data-carousel-dots]");
      var dots = [];
      var index = 0;
      var timer = null;

      function show(i) {
        index = (i + slides.length) % slides.length;
        slides.forEach(function (slide, n) {
          var active = n === index;
          slide.classList.toggle("opacity-100", active);
          slide.classList.toggle("opacity-0", !active);
          slide.classList.toggle("z-10", active);
          slide.setAttribute("aria-hidden", String(!active));
        });
        dots.forEach(function (dot, n) {
          var active = n === index;
          dot.classList.toggle("bg-white", active);
          dot.classList.toggle("w-6", active);
          dot.classList.toggle("bg-white/50", !active);
          dot.classList.toggle("w-2.5", !active);
          dot.setAttribute("aria-current", active ? "true" : "false");
        });
      }

      function restart() {
        if (timer) clearInterval(timer);
        if (slides.length > 1) timer = setInterval(function () { show(index + 1); }, 5000);
      }

      if (dotsWrap) {
        slides.forEach(function (_, i) {
          var dot = doc.createElement("button");
          dot.type = "button";
          dot.className = "h-2.5 w-2.5 rounded-full bg-white/50 transition-all duration-300";
          dot.setAttribute("aria-label", "Go to slide " + (i + 1));
          dot.addEventListener("click", function () { show(i); restart(); });
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }

      var prev = carousel.querySelector("[data-carousel-prev]");
      var next = carousel.querySelector("[data-carousel-next]");
      if (prev) prev.addEventListener("click", function () { show(index - 1); restart(); });
      if (next) next.addEventListener("click", function () { show(index + 1); restart(); });

      carousel.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
      carousel.addEventListener("mouseleave", restart);

      show(0);
      restart();
    });

    /* Gallery filtering */
    var filterButtons = Array.prototype.slice.call(doc.querySelectorAll("[data-filter]"));
    var galleryItems = Array.prototype.slice.call(doc.querySelectorAll("[data-category]"));
    if (filterButtons.length && galleryItems.length) {
      filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var filter = btn.getAttribute("data-filter");
          galleryItems.forEach(function (item) {
            var show = filter === "all" || item.getAttribute("data-category") === filter;
            item.classList.toggle("hidden", !show);
          });
          filterButtons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("bg-brand-600", active);
            b.classList.toggle("text-white", active);
            b.classList.toggle("shadow", active);
            b.classList.toggle("bg-white", !active);
            b.classList.toggle("text-slate-600", !active);
            b.setAttribute("aria-pressed", String(active));
          });
        });
      });
    }

    /* Lightbox */
    var lightboxTriggers = Array.prototype.slice.call(doc.querySelectorAll("[data-lightbox]"));
    if (lightboxTriggers.length) {
      var overlay = doc.createElement("div");
      overlay.className = "fixed inset-0 z-[100] hidden items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "Image preview");
      overlay.innerHTML =
        '<button type="button" data-lb-close class="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white ring-1 ring-white/30 transition hover:bg-white/20" aria-label="Close preview">' +
        '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<figure class="max-h-full max-w-5xl text-center">' +
        '<img data-lb-img class="mx-auto max-h-[80vh] w-auto rounded-xl object-contain" alt="">' +
        '<figcaption data-lb-cap class="mt-4 text-sm text-slate-300"></figcaption>' +
        "</figure>";
      doc.body.appendChild(overlay);
      var lbImg = overlay.querySelector("[data-lb-img]");
      var lbCap = overlay.querySelector("[data-lb-cap]");
      function closeLb() {
        overlay.classList.add("hidden");
        overlay.classList.remove("flex");
        doc.body.style.overflow = "";
      }
      function openLb(src, alt) {
        lbImg.src = src;
        lbImg.alt = alt || "";
        lbCap.textContent = alt || "";
        overlay.classList.remove("hidden");
        overlay.classList.add("flex");
        doc.body.style.overflow = "hidden";
      }
      lightboxTriggers.forEach(function (trigger) {
        trigger.addEventListener("click", function (e) {
          e.preventDefault();
          openLb(trigger.getAttribute("href") || trigger.getAttribute("data-src"), trigger.getAttribute("data-alt") || trigger.querySelector("img") && trigger.querySelector("img").alt);
        });
      });
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay || e.target.closest("[data-lb-close]")) closeLb();
      });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeLb();
      });
    }

    /* Reveal on scroll */
    var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
    if (revealEls.length) {
      if ("IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });
        revealEls.forEach(function (el) { observer.observe(el); });
      } else {
        revealEls.forEach(function (el) { el.classList.add("is-visible"); });
      }
    }
  });
})();
