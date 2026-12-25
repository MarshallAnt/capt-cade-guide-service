(function () {
  "use strict";

  // 1. Sticky header solidification on scroll
  var bar = document.getElementById("cc-bar");
  function syncBar() {
    if (!bar) return;
    bar.classList.toggle("cc-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", syncBar, { passive: true });
  syncBar();

  // 2. Horizontal filmstrip arrow controls
  var strip = document.getElementById("cc-filmstrip");
  var prevBtn = document.querySelector(".cc-arrow-prev");
  var nextBtn = document.querySelector(".cc-arrow-next");
  if (strip && prevBtn && nextBtn) {
    function scrollStrip(dir) {
      var step = Math.max(260, Math.round(strip.clientWidth * 0.72));
      strip.scrollBy({ left: dir * step, behavior: "smooth" });
    }
    prevBtn.addEventListener("click", function () { scrollStrip(-1); });
    nextBtn.addEventListener("click", function () { scrollStrip(1); });
  }

  // 3. Fullscreen Lightbox (#cc-lb) with keyboard + touch swipe
  var lb = document.getElementById("cc-lb");
  var lbImg = document.getElementById("cc-lb-img");
  var lbCap = document.getElementById("cc-lb-caption");
  var lbCount = document.getElementById("cc-lb-count");
  var figures = Array.prototype.slice.call(document.querySelectorAll("[data-lb]"));
  var items = figures.map(function (fig) {
    var img = fig.querySelector("img");
    var cap = fig.querySelector("figcaption");
    return {
      img: img,
      src: img ? img.getAttribute("src") : "",
      alt: img ? img.getAttribute("alt") || "" : "",
      caption: cap ? cap.textContent.trim() : (img ? img.getAttribute("alt") || "" : "")
    };
  }).filter(function (it) { return Boolean(it.src); });

  var currentIndex = 0;
  var lastFocused = null;

  function renderLightbox(idx) {
    if (!items.length || !lbImg || !lbCap || !lbCount) return;
    currentIndex = (idx + items.length) % items.length;
    var item = items[currentIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCap.textContent = item.caption;
    lbCount.textContent = (currentIndex + 1) + " / " + items.length;
  }

  function openLightbox(idx) {
    if (!lb) return;
    lastFocused = document.activeElement;
    renderLightbox(idx);
    lb.classList.add("cc-open");
    lb.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("cc-lb-open");
    var closeBtn = lb.querySelector(".cc-lb-x");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("cc-open");
    lb.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("cc-lb-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  items.forEach(function (item, idx) {
    if (!item.img) return;
    item.img.setAttribute("tabindex", "0");
    item.img.setAttribute("role", "button");
    item.img.addEventListener("click", function () { openLightbox(idx); });
    item.img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (lb) {
    var btnClose = lb.querySelector(".cc-lb-x");
    var btnPrev = lb.querySelector(".cc-lb-prev");
    var btnNext = lb.querySelector(".cc-lb-next");
    if (btnClose) btnClose.addEventListener("click", closeLightbox);
    if (btnPrev) btnPrev.addEventListener("click", function () { renderLightbox(currentIndex - 1); });
    if (btnNext) btnNext.addEventListener("click", function () { renderLightbox(currentIndex + 1); });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("cc-lb-stage")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("cc-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderLightbox(currentIndex - 1);
      else if (e.key === "ArrowRight") renderLightbox(currentIndex + 1);
    });

    var touchStartX = 0;
    var touchStartY = 0;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        renderLightbox(currentIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  // 4. Live SMS Booking Builder
  var tripEl = document.getElementById("trip-focus");
  var groupEl = document.getElementById("group-size");
  var dateEl = document.getElementById("target-date");
  var notesEl = document.getElementById("trip-notes");
  var smsPreview = document.getElementById("cc-sms-text");
  var smsLaunch = document.getElementById("cc-sms-launch");
  var copyBtn = document.getElementById("cc-copy-sms");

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
        }).catch(function () {});
      }
    });
  }
})();
