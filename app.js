(function () {
  "use strict";

  // 1. Sticky Header Scroll State & Mobile Menu
  var header = document.getElementById("site-header");
  var navToggle = document.getElementById("nav-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function syncHeader() {
    if (!header) return;
    if (window.scrollY > 36) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      navToggle.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileMenu.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Catch Wall Category Filtering
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var allCards = Array.prototype.slice.call(document.querySelectorAll(".catch-card"));
  var activeFilter = "all";

  function getVisibleCards() {
    return allCards.filter(function (card) {
      return !card.classList.contains("is-hidden");
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      allCards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var show = activeFilter === "all" || cat === activeFilter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // 3. Fullscreen Lightbox (Keyboard + Touch Swipe + Filtered Navigation)
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbTag = document.getElementById("lb-tag");
  var lbText = document.getElementById("lb-text");
  var lbCounter = document.getElementById("lb-counter");
  var lbClose = document.getElementById("lb-close");
  var lbPrev = document.getElementById("lb-prev");
  var lbNext = document.getElementById("lb-next");

  var currentList = [];
  var currentIndex = 0;
  var touchStartX = 0;
  var touchStartY = 0;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function renderLightbox(idx) {
    if (!currentList.length) return;
    currentIndex = (idx + currentList.length) % currentList.length;
    var card = currentList[currentIndex];
    var img = card.querySelector("img");
    if (lbImg && img) {
      lbImg.src = img.getAttribute("src") || "";
      lbImg.alt = img.getAttribute("alt") || "";
    }
    if (lbTag) lbTag.textContent = card.getAttribute("data-tag") || "CATCH";
    if (lbText) lbText.textContent = card.getAttribute("data-caption") || "";
    if (lbCounter) lbCounter.textContent = pad2(currentIndex + 1) + " / " + pad2(currentList.length);
  }

  function openLightbox(card) {
    if (!lightbox) return;
    currentList = getVisibleCards();
    var idx = currentList.indexOf(card);
    if (idx < 0) idx = 0;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  allCards.forEach(function (card) {
    var trigger = card.querySelector(".catch-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      openLightbox(card);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { renderLightbox(currentIndex - 1); });
  if (lbNext) lbNext.addEventListener("click", function () { renderLightbox(currentIndex + 1); });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener("touchstart", function (e) {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        renderLightbox(currentIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  document.addEventListener("keydown", function (e) {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") renderLightbox(currentIndex + 1);
  });

  // 4. Live SMS Booking Builder
  var tripEl = document.getElementById("trip-focus");
  var groupEl = document.getElementById("group-size");
  var dateEl = document.getElementById("target-date");
  var notesEl = document.getElementById("trip-notes");
  var smsPreview = document.getElementById("sms-preview-text");
  var smsLaunch = document.getElementById("sms-launch");
  var copyBtn = document.getElementById("sms-copy");

  function buildSmsText() {
    var trip = tripEl ? tripEl.value : "Wade Fishing (Artificials)";
    var group = groupEl ? groupEl.value : "2 anglers";
    var date = dateEl ? dateEl.value.trim() : "";
    var notes = notesEl ? notesEl.value.trim() : "";

    var msg = "Hey Capt. Cade, looking to book a " + trip + " trip for " + group;
    if (date) msg += " around " + date;
    msg += ". What open dates and rates do you have?";
    if (notes) msg += " Notes: " + notes;
    return msg;
  }

  function syncSms() {
    var msg = buildSmsText();
    if (smsPreview) smsPreview.textContent = msg;
    if (smsLaunch) {
      smsLaunch.href = "sms:+13617463528?&body=" + encodeURIComponent(msg);
    }
  }

  [tripEl, groupEl, dateEl, notesEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", syncSms);
    el.addEventListener("change", syncSms);
  });
  syncSms();

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var msg = buildSmsText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy Text"; }, 1800);
        }).catch(function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy Text"; }, 1800);
        });
      }
    });
  }
})();
