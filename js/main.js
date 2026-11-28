/* ==========================================================================
   Valentin LILLIÉ — Portfolio Interactions (Vanilla JS, zero dependencies)
   - Mobile hamburger navigation drawer
   - Language switcher hash preservation
   - Technical photo Lightbox (click to zoom, Esc / Arrow keys)
   - Project category filter on Engineering page
   - Floating Back-to-Top button
   ========================================================================== */
(function () {
  "use strict";

  var isFr = (document.documentElement.lang || "").toLowerCase().startsWith("fr");

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer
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
     2. Language Switcher Hash Preservation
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
     3. Project Category Filters (engineering.html)
     ------------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  if (filterBtns.length > 0) {
    var filterItems = document.querySelectorAll("[data-category]");
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        filterItems.forEach(function (el) {
          var show = target === "all" || el.getAttribute("data-category") === target;
          el.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Lightbox for Technical & Gallery Photos
     ------------------------------------------------------------------------ */
  var zoomImages = Array.prototype.slice.call(
    document.querySelectorAll(
      ".media-figure img, .mobility-photo, .sust-card > img, .tent-gallery img, .running-map, .cycling-photo, .snake-full"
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

    var showAt = function (idx) {
      var list = getVisibleImages();
      if (!list.length) return;
      currentIndex = (idx + list.length) % list.length;
      var img = list[currentIndex];
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      var fig = img.closest("figure");
      var cap = fig ? fig.querySelector("figcaption") : null;
      lbCaption.textContent = cap ? cap.textContent.trim() : img.alt || "";
      lbPrev.style.display = list.length > 1 ? "" : "none";
      lbNext.style.display = list.length > 1 ? "" : "none";
    };

    var openLightbox = function (img) {
      var list = getVisibleImages();
      var idx = list.indexOf(img);
      if (idx === -1) return;
      lastFocused = document.activeElement;
      showAt(idx);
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
      img.setAttribute(
        "aria-label",
        (isFr ? "Agrandir : " : "Zoom: ") + (img.alt || (isFr ? "image" : "image"))
      );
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
      showAt(currentIndex - 1);
    });
    lbNext.addEventListener("click", function (e) {
      e.stopPropagation();
      showAt(currentIndex + 1);
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showAt(currentIndex - 1);
      else if (e.key === "ArrowRight") showAt(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     5. Floating Back-to-Top Button
     ------------------------------------------------------------------------ */
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fab-top";
  fab.setAttribute("aria-label", isFr ? "Retour en haut de la page" : "Back to top");
  fab.innerHTML = "&#8593;";
  document.body.appendChild(fab);

  var onScroll = function () {
    fab.classList.toggle("is-visible", window.scrollY > 450);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  fab.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
