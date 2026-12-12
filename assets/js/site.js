(function () {
  "use strict";

  var doc = document;

  function ready(fn) {
    if (doc.readyState !== "loading") fn();
    else doc.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    /* Floating WhatsApp contact button */
    if (!doc.querySelector("[data-whatsapp-chat]")) {
      var whatsappLink = doc.createElement("a");
      whatsappLink.href = "https://wa.me/919841433483";
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener";
      whatsappLink.setAttribute("data-whatsapp-chat", "");
      whatsappLink.setAttribute("aria-label", "Chat with Shan Biotech on WhatsApp");
      whatsappLink.className = "whatsapp-float";
      whatsappLink.innerHTML =
        '<span class="whatsapp-pulse" aria-hidden="true"></span>' +
        '<svg class="whatsapp-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
        '<path fill="currentColor" d="M16.01 3C8.82 3 3 8.82 3 16c0 2.29.59 4.51 1.72 6.48L3 29l6.67-1.68A13 13 0 0 0 16 29c7.18 0 13-5.82 13-13S23.19 3 16.01 3zm7.62 18.37c-.32.9-1.87 1.72-2.59 1.83-.66.1-1.5.14-2.42-.15-.56-.17-1.28-.42-2.2-.82-3.87-1.67-6.4-5.57-6.59-5.83-.19-.26-1.57-2.09-1.57-3.99 0-1.89.99-2.82 1.34-3.21.35-.38.77-.48 1.03-.48h.74c.24.01.56-.09.87.67.32.77 1.09 2.66 1.18 2.85.1.19.16.42.03.67-.13.26-.19.42-.38.64-.19.22-.4.5-.57.67-.19.19-.39.4-.17.77.22.38.98 1.62 2.11 2.62 1.45 1.29 2.67 1.69 3.05 1.88.38.19.61.16.83-.1.22-.26.96-1.12 1.22-1.5.26-.38.51-.32.87-.19.35.13 2.24 1.06 2.62 1.25.38.19.64.29.74.45.1.16.1.93-.22 1.83z"/>' +
        '</svg>';
      doc.body.appendChild(whatsappLink);
    }

    /* Active navigation link */
    function pageSlug(value) {
      if (!value) return "index";
      var clean = value.split("#")[0].split("?")[0].replace(/\/+$/, "");
      var parts = clean.split("/");
      var last = parts[parts.length - 1] || "index";
      return last.replace(/\.html$/i, "") || "index";
    }
    function linkSlug(link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(tel:|mailto:|https?:)/i.test(href)) return null;
      var resolver = doc.createElement("a");
      resolver.href = href;
      return pageSlug(resolver.pathname);
    }
    var slug = pageSlug(window.location.pathname);
    doc.querySelectorAll("[data-nav]").forEach(function (link) {
      if (pageSlug(link.getAttribute("data-nav")) === slug) {
        link.classList.add("nav-link-active");
        link.setAttribute("aria-current", "page");
      }
    });
    var productsBtn = doc.getElementById("productsBtn");
    var productsMenu = doc.getElementById("productsMenu");
    if (productsBtn && productsMenu) {
      var productLinks = Array.prototype.slice.call(productsMenu.querySelectorAll("a[href]"));
      var productPageSlugs = ["robonik", "thermofisher", "biomerieux", "swelab", "invitronix", "transasiabiomedical"];
      var inProducts = productPageSlugs.indexOf(slug) !== -1 || productLinks.some(function (link) {
        return linkSlug(link) === slug;
      });
      if (inProducts) {
        productsBtn.classList.add("nav-link-active");
        productsBtn.setAttribute("aria-current", "page");
      }
      productLinks.forEach(function (link) {
        if (linkSlug(link) === slug) {
          link.classList.add("nav-link-active");
          link.setAttribute("aria-current", "page");
        }
      });
    }
    var mobileNav = doc.getElementById("mobileMenu");
    if (mobileNav) {
      Array.prototype.slice.call(mobileNav.querySelectorAll("a[href]")).forEach(function (link) {
        if (linkSlug(link) === slug) {
          link.classList.add("nav-link-active");
          link.setAttribute("aria-current", "page");
        }
      });
    }

    /* Mobile menu */
    var menuBtn = doc.getElementById("menuBtn");
    var mobileMenu = doc.getElementById("mobileMenu");
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener("click", function () {
        var open = mobileMenu.classList.toggle("hidden") === false;
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.querySelector("[data-icon-open]").classList.toggle("hidden", open);
        menuBtn.querySelector("[data-icon-close]").classList.toggle("hidden", !open);
        var hdr = doc.getElementById("site-header");
        if (hdr && hdr.hasAttribute("data-overlay-header")) {
          hdr.classList.toggle("bg-white", open || window.scrollY > 8);
        }
      });
    }

    /* Directions links: request location, then open Google Maps in directions mode */
    var directionsDest =
      "Shan Biotech & Diagnostics, Shan Tower, 8 Baskara Street, Rangarajapuram, Kodambakkam, Chennai 600024";

    function directionsUrl(origin) {
      var url = "https://www.google.com/maps/dir/?api=1&destination=" +
        encodeURIComponent(directionsDest) + "&travelmode=driving";
      if (origin) url += "&origin=" + origin.lat + "," + origin.lng;
      return url;
    }

    function openDirections(origin, win) {
      var url = directionsUrl(origin);
      if (win && !win.closed) win.location.replace(url);
      else window.location.href = url;
    }

    doc.querySelectorAll("[data-directions]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (!navigator.geolocation) return;
        e.preventDefault();

        var win = window.open("about:blank", "_blank");
        if (win) {
          win.opener = null;
          win.document.write("<!doctype html><title>Opening Google Maps</title><body style=\"font-family:system-ui,sans-serif;padding:1.5rem;color:#334155\">Getting your location and opening directions&hellip;</body>");
          win.document.close();
        }

        var settled = false;
        var timer = window.setTimeout(function () {
          if (settled) return;
          settled = true;
          openDirections(null, win);
        }, 9000);

        navigator.geolocation.getCurrentPosition(
          function (position) {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            openDirections({ lat: position.coords.latitude, lng: position.coords.longitude }, win);
          },
          function () {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            openDirections(null, win);
          },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
        );
      });
    });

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
    }

    /* Sticky header: solid bg for overlay header, shadow for others */
    var header = doc.getElementById("site-header");
    if (header) {
      var isOverlay = header.hasAttribute("data-overlay-header");
      var onScroll = function () {
        var scrolled = window.scrollY > 8;
        if (isOverlay) {
          var menuOpen = mobileMenu && !mobileMenu.classList.contains("hidden");
          header.classList.toggle("bg-white", scrolled || menuOpen);
        } else {
          header.classList.toggle("shadow-soft", scrolled);
        }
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

    /* Product slider */
    doc.querySelectorAll("[data-product-slider]").forEach(function (slider) {
      var track = slider.querySelector("[data-slider-track]");
      if (!track) return;
      var slides = Array.prototype.slice.call(track.querySelectorAll("[data-slide]"));
      if (!slides.length) return;
      var prev = slider.querySelector("[data-slider-prev]");
      var next = slider.querySelector("[data-slider-next]");
      var dotsWrap = slider.querySelector("[data-slider-dots]");
      var dots = [];

      function gap() {
        var styles = window.getComputedStyle(track);
        return parseFloat(styles.columnGap || styles.gap) || 0;
      }

      function step(dir) {
        var amount = slides[0].getBoundingClientRect().width + gap();
        track.scrollBy({ left: dir * amount, behavior: "smooth" });
      }

      function pageCount() {
        return Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth));
      }

      function currentPage() {
        return Math.min(pageCount() - 1, Math.round(track.scrollLeft / track.clientWidth));
      }

      function update() {
        var maxScroll = track.scrollWidth - track.clientWidth;
        if (prev) prev.disabled = track.scrollLeft <= 1;
        if (next) next.disabled = track.scrollLeft >= maxScroll - 1;
        var active = currentPage();
        dots.forEach(function (dot, i) {
          var on = i === active;
          dot.classList.toggle("bg-brand-600", on);
          dot.classList.toggle("w-6", on);
          dot.classList.toggle("bg-slate-300", !on);
          dot.classList.toggle("w-2.5", !on);
          dot.setAttribute("aria-current", on ? "true" : "false");
        });
      }

      function buildDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = "";
        dots = [];
        var pages = pageCount();
        for (var i = 0; i < pages; i++) {
          (function (page) {
            var dot = doc.createElement("button");
            dot.type = "button";
            dot.className = "h-2.5 w-2.5 rounded-full bg-slate-300 transition-all duration-300";
            dot.setAttribute("aria-label", "Go to page " + (page + 1));
            dot.addEventListener("click", function () {
              track.scrollTo({ left: page * track.clientWidth, behavior: "smooth" });
            });
            dotsWrap.appendChild(dot);
            dots.push(dot);
          })(i);
        }
      }

      if (prev) prev.addEventListener("click", function () { step(-1); });
      if (next) next.addEventListener("click", function () { step(1); });
      track.addEventListener("scroll", update, { passive: true });

      var resizeTimer = null;
      window.addEventListener("resize", function () {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { buildDots(); update(); }, 150);
      });

      buildDots();
      update();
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
