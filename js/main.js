/* ==========================================================================
   Valentin LILLIÉ — Portfolio Interactions & Technical Premium Motion
   Zero dependencies, GPU-accelerated, progressive enhancement (JS-safe)
   ========================================================================== */
(function () {
  "use strict";

  var isFr = (document.documentElement.lang || "").toLowerCase().startsWith("fr");
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar & Header Scroll Elevation (rAF GPU-composited)
     ------------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  var progressBar = null;
  if (header) {
    progressBar = document.createElement("div");
    progressBar.className = "scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");
    header.appendChild(progressBar);
  }

  var scrollCue = document.querySelector(".scroll-cue");
  var ticking = false;

  var updateScrollUI = function () {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle("is-scrolled", y > 14);
    }
    if (progressBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    if (scrollCue) {
      scrollCue.style.opacity = y > 90 ? "0" : "";
      scrollCue.style.pointerEvents = y > 90 ? "none" : "";
    }
  };

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    var closeMenu = function () {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (navLinks.classList.contains("is-open") && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLinks.classList.contains("is-open")) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Language Switcher Hash Preservation
     ------------------------------------------------------------------------ */
  document.querySelectorAll("a.lang-option").forEach(function (link) {
    link.addEventListener("click", function () {
      if (window.location.hash) {
        var base = link.getAttribute("href").split("#")[0];
        link.setAttribute("href", base + window.location.hash);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Progressive-Enhancement Scroll & Hero Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  if (!reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-anim");

    // Staggered hero entrance (immediate on load)
    var heroParts = document.querySelectorAll(
      ".hero-greeting, .hero-name, .hero-card .meta-line, .hero-bio, .hero-card .internship-banner, .hero-actions, .hero-profile"
    );
    heroParts.forEach(function (el, idx) {
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", idx * 55 + "ms");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          el.classList.add("is-visible");
        });
      });
    });

    // Staggered groups (metrics, featured cards, CV cards, sustainability cards)
    var staggerGroups = [".metrics-strip .metric-card", ".featured-grid .featured-card", ".cv-grid .cv-link-card", ".sustainability-grid .sust-card"];
    staggerGroups.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el, idx) {
        el.classList.add("reveal");
        el.style.setProperty("--reveal-delay", (idx % 4) * 75 + "ms");
      });
    });

    // General sections, project cards, media figures & signal traces
    var generalTargets = document.querySelectorAll(
      ".page-intro, .home-section-head, .category-divider, .card:not(.hero-card):not(.sust-card), .media-figure, .signal-trace-wrap"
    );
    generalTargets.forEach(function (el) {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
      }
      if (el.classList.contains("media-figure")) {
        el.classList.add("reveal--scale");
      }
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    var aboveFoldIdx = 0;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        if (!el.style.getPropertyValue("--reveal-delay")) {
          el.style.setProperty("--reveal-delay", Math.min(aboveFoldIdx, 5) * 65 + "ms");
        }
        aboveFoldIdx += 1;
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            el.classList.add("is-visible");
          });
        });
      } else {
        observer.observe(el);
      }
    });
  }

  /* Smooth page-exit transition on internal navigation links */
  if (!reducedMotion) {
    window.addEventListener("pageshow", function () {
      document.body.classList.remove("is-leaving");
    });

    document.addEventListener("click", function (e) {
      var link = e.target.closest("a[href]");
      if (!link) return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      var href = link.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (href.toLowerCase().indexOf(".pdf") !== -1) return;
      try {
        var dest = new URL(link.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;
        e.preventDefault();
        document.body.classList.add("is-leaving");
        window.setTimeout(function () {
          window.location.href = dest.href;
        }, 140);
      } catch (err) {
        // Fallback to native navigation
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filters & Hover-Dropdown Menu (engineering.html)
     ------------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  if (filterBtns.length > 0) {
    var filterItems = document.querySelectorAll("[data-category]");
    var applyFilter = function (target) {
      filterBtns.forEach(function (b) {
        var active = b.getAttribute("data-filter") === target;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      filterItems.forEach(function (el) {
        var show = target === "all" || el.getAttribute("data-category") === target;
        el.classList.toggle("is-hidden", !show);
        if (show) {
          el.classList.add("is-visible");
          el.querySelectorAll(".reveal").forEach(function (child) {
            child.classList.add("is-visible");
          });
        }
      });
    };

    var isMobileMenu = function () {
      return window.matchMedia && window.matchMedia("(max-width: 900px)").matches;
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-filter");
        applyFilter(target);
        var item = btn.closest(".proj-cat-item");
        if (item && isMobileMenu()) {
          var hasDropdown = !!item.querySelector(".proj-dropdown-wrap");
          var wasOpen = item.classList.contains("is-open");
          document.querySelectorAll(".proj-cat-item.is-open").forEach(function (openItem) {
            openItem.classList.remove("is-open");
          });
          if (hasDropdown && !wasOpen) {
            item.classList.add("is-open");
          }
        }
      });
    });

    document.querySelectorAll(".proj-dd-link").forEach(function (link) {
      link.addEventListener("click", function () {
        var parentBtn = link.closest(".proj-cat-item") && link.closest(".proj-cat-item").querySelector(".filter-btn[data-filter]");
        var activeBtn = document.querySelector(".filter-btn.active[data-filter]");
        if (activeBtn && parentBtn && activeBtn.getAttribute("data-filter") !== "all" && activeBtn.getAttribute("data-filter") !== parentBtn.getAttribute("data-filter")) {
          applyFilter("all");
        }
        document.querySelectorAll(".proj-cat-item.is-open").forEach(function (openItem) {
          openItem.classList.remove("is-open");
        });
        if (document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
      });
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".proj-menu-bar")) {
        document.querySelectorAll(".proj-cat-item.is-open").forEach(function (openItem) {
          openItem.classList.remove("is-open");
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5b. Click-to-Play Inline YouTube Player (avoids Error 153 on file://)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("a.youtube-card[data-yt-id]").forEach(function (card) {
    card.addEventListener("click", function (e) {
      if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
        return; // On file://, open directly on YouTube to avoid Error 153
      }
      e.preventDefault();
      var id = card.getAttribute("data-yt-id");
      var wrap = document.createElement("div");
      wrap.className = "youtube-card";
      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube.com/embed/" +
        encodeURIComponent(id) +
        "?autoplay=1&rel=0&origin=" +
        encodeURIComponent(window.location.origin);
      iframe.title = card.getAttribute("aria-label") || "YouTube video player";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      wrap.appendChild(iframe);
      card.parentNode.replaceChild(wrap, card);
    });
  });

  /* ------------------------------------------------------------------------
     6. Smooth Lightbox for Technical & Gallery Photos
     ------------------------------------------------------------------------ */
  var zoomImages = Array.prototype.slice.call(
    document.querySelectorAll(
      ".media-figure > img, .mobility-photo, .sust-card > img, .tent-gallery img, .running-map, .cycling-photo"
    )
  );

  if (zoomImages.length > 0) {
    var lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", isFr ? "Aperçu agrandi de l'image" : "Enlarged image preview");
    lightbox.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="' + (isFr ? "Fermer" : "Close") + '">&times;</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="' + (isFr ? "Image précédente" : "Previous image") + '">&#8249;</button>' +
      '<figure class="lightbox-stage">' +
      '  <img class="lightbox-img" src="" alt="">' +
      '  <figcaption class="lightbox-caption"></figcaption>' +
      '</figure>' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="' + (isFr ? "Image suivante" : "Next image") + '">&#8250;</button>';

    document.body.appendChild(lightbox);

    var lbImg = lightbox.querySelector(".lightbox-img");
    var lbCaption = lightbox.querySelector(".lightbox-caption");
    var lbClose = lightbox.querySelector(".lightbox-close");
    var lbPrev = lightbox.querySelector(".lightbox-prev");
    var lbNext = lightbox.querySelector(".lightbox-next");
    var currentIndex = -1;
    var lastFocused = null;

    var getVisibleImages = function () {
      return zoomImages.filter(function (img) {
        return !img.closest(".is-hidden");
      });
    };

    var showAt = function (idx, animateSwitch) {
      var list = getVisibleImages();
      if (!list.length) return;
      currentIndex = (idx + list.length) % list.length;
      var img = list[currentIndex];
      var applyContent = function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
        var fig = img.closest("figure");
        var cap = fig ? fig.querySelector("figcaption") : null;
        lbCaption.textContent = cap ? cap.textContent.trim() : img.alt || "";
        lbPrev.style.display = list.length > 1 ? "" : "none";
        lbNext.style.display = list.length > 1 ? "" : "none";
        lbImg.classList.remove("is-switching");
      };
      if (animateSwitch && !reducedMotion) {
        lbImg.classList.add("is-switching");
        window.setTimeout(applyContent, 110);
      } else {
        applyContent();
      }
    };

    var openLightbox = function (img) {
      var list = getVisibleImages();
      var idx = list.indexOf(img);
      if (idx === -1) return;
      lastFocused = document.activeElement;
      showAt(idx, false);
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lbClose.focus();
    };

    var closeLightbox = function () {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    zoomImages.forEach(function (img) {
      img.classList.add("zoomable-img");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", (isFr ? "Agrandir : " : "Zoom: ") + (img.alt || "image"));
      img.addEventListener("click", function () {
        openLightbox(img);
      });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(img);
        }
      });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", function (e) {
      e.stopPropagation();
      showAt(currentIndex - 1, true);
    });
    lbNext.addEventListener("click", function (e) {
      e.stopPropagation();
      showAt(currentIndex + 1, true);
    });

    // Keyboard focus trap inside modal lightbox
    lightbox.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !lightbox.classList.contains("is-open")) return;
      var focusables = [lbClose, lbPrev, lbNext].filter(function (el) {
        return el && el.style.display !== "none";
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Mobile swipe left/right navigation
    var touchStartX = 0;
    lightbox.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      function (e) {
        if (!lightbox.classList.contains("is-open") || !e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) {
          showAt(currentIndex + (dx < 0 ? 1 : -1), true);
        }
      },
      { passive: true }
    );
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showAt(currentIndex - 1, true);
      else if (e.key === "ArrowRight") showAt(currentIndex + 1, true);
    });
  }

  /* ------------------------------------------------------------------------
     7. Floating Back-to-Top Button
     ------------------------------------------------------------------------ */
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fab-top";
  fab.setAttribute("aria-label", isFr ? "Retour en haut de la page" : "Back to top");
  fab.innerHTML = "&#8593;";
  document.body.appendChild(fab);

  var onFabScroll = function () {
    fab.classList.toggle("is-visible", window.scrollY > 450);
  };
  window.addEventListener("scroll", onFabScroll, { passive: true });
  onFabScroll();

  fab.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
})();
