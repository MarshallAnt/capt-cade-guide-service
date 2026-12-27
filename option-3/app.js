(function () {
  "use strict";

  // 1. Sticky Header & Mobile Drawer
  var header = document.getElementById("site-header");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");

  function syncHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 30);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var open = !mobileDrawer.hidden;
      mobileDrawer.hidden = open;
      menuToggle.setAttribute("aria-expanded", String(!open));
    });
    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Live NOAA Rockport Water Bar (Station 8774770)
  (function initNoaaBar() {
    var windEl = document.getElementById("noaa-wind");
    var tempEl = document.getElementById("noaa-temp");
    var tideEl = document.getElementById("noaa-tide");
    if (!windEl || !tempEl || !tideEl) return;

    var base = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";
    var urls = {
      wind: base + "?product=wind&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest",
      temp: base + "?product=water_temperature&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest",
      tides: base + "?product=predictions&datum=MLLW&interval=hilo&time_zone=lst_ldt&units=english&format=json&station=8774770&date=today"
    };

    function fmtTime(ts) {
      if (!ts) return "";
      var hm = (ts.split(" ")[1] || "").split(":");
      if (hm.length < 2) return ts;
      var h = parseInt(hm[0], 10);
      var ap = h >= 12 ? "PM" : "AM";
      var h12 = h % 12 || 12;
      return h12 + ":" + hm[1] + " " + ap;
    }

    function getJson(url) {
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
      return fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
    }

    Promise.allSettled([
      getJson(urls.wind),
      getJson(urls.temp),
      getJson(urls.tides)
    ]).then(function (res) {
      if (res[0].status === "fulfilled" && res[0].value && res[0].value.data && res[0].value.data.length) {
        var w = res[0].value.data[0];
        var kt = parseFloat(w.s);
        var mph = isNaN(kt) ? null : Math.round(kt * 1.15078);
        windEl.textContent = mph !== null ? mph + " mph " + (w.dr || "") : "Rockport";
      } else {
        windEl.textContent = "Text for report";
      }

      if (res[1].status === "fulfilled" && res[1].value && res[1].value.data && res[1].value.data.length) {
        var wt = parseFloat(res[1].value.data[0].v);
        tempEl.textContent = isNaN(wt) ? "—" : wt.toFixed(1) + "°F";
      } else {
        tempEl.textContent = "Aransas Bay";
      }

      if (res[2].status === "fulfilled" && res[2].value && Array.isArray(res[2].value.predictions) && res[2].value.predictions.length) {
        var p = res[2].value.predictions[0];
        var kind = p.type === "H" ? "High" : "Low";
        tideEl.textContent = kind + " " + fmtTime(p.t) + " CT";
      } else {
        tideEl.textContent = "NOAA 8774770";
      }
    });
  })();

  // 3. Catch Wall Filtering
  var filterPills = Array.prototype.slice.call(document.querySelectorAll(".filter-pill"));
  var catchItems = Array.prototype.slice.call(document.querySelectorAll(".catch-item"));

  function visibleItems() {
    return catchItems.filter(function (el) {
      return !el.classList.contains("is-hidden");
    });
  }

  filterPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.getAttribute("data-filter") || "all";
      filterPills.forEach(function (p) {
        var active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });
      catchItems.forEach(function (item) {
        var cat = item.getAttribute("data-category");
        item.classList.toggle("is-hidden", filter !== "all" && cat !== filter);
      });
    });
  });

  // 4. Fullscreen Lightbox
  var lightbox = document.getElementById("lightbox");
  var lbBackdrop = document.getElementById("lb-backdrop");
  var lbImg = document.getElementById("lb-img");
  var lbTag = document.getElementById("lb-tag");
  var lbText = document.getElementById("lb-text");
  var lbCounter = document.getElementById("lb-counter");
  var lbClose = document.getElementById("lb-close");
  var lbPrev = document.getElementById("lb-prev");
  var lbNext = document.getElementById("lb-next");

  var activeList = [];
  var activeIdx = 0;
  var touchStartX = 0;

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function showSlide(i) {
    if (!activeList.length) return;
    activeIdx = (i + activeList.length) % activeList.length;
    var item = activeList[activeIdx];
    var img = item.querySelector("img");
    if (lbImg && img) {
      lbImg.src = img.getAttribute("src") || "";
      lbImg.alt = img.getAttribute("alt") || "";
    }
    if (lbTag) lbTag.textContent = item.getAttribute("data-tag") || "CATCH";
    if (lbText) lbText.textContent = item.getAttribute("data-caption") || "";
    if (lbCounter) lbCounter.textContent = pad2(activeIdx + 1) + " / " + pad2(activeList.length);
  }

  function openLightbox(item) {
    if (!lightbox) return;
    activeList = visibleItems();
    var idx = activeList.indexOf(item);
    showSlide(idx < 0 ? 0 : idx);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  catchItems.forEach(function (item) {
    var btn = item.querySelector(".catch-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        openLightbox(item);
      });
    }
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { showSlide(activeIdx - 1); });
  if (lbNext) lbNext.addEventListener("click", function () { showSlide(activeIdx + 1); });

  document.addEventListener("keydown", function (e) {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showSlide(activeIdx - 1);
    if (e.key === "ArrowRight") showSlide(activeIdx + 1);
  });

  if (lightbox) {
    lightbox.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) showSlide(dx < 0 ? activeIdx + 1 : activeIdx - 1);
    }, { passive: true });
  }

  // 5. 15-Second Booking Text Builder
  var state = {
    trip: "Artificial-lure wade fishing",
    anglers: "2 anglers",
    date: "",
    name: ""
  };

  var dateInput = document.getElementById("trip-date");
  var nameInput = document.getElementById("angler-name");
  var previewEl = document.getElementById("sms-preview-text");
  var launchBtn = document.getElementById("sms-launch-btn");
  var copyBtn = document.getElementById("copy-sms-btn");

  function buildMessage() {
    var parts = ["Hey Capt. Cade,"];
    if (state.name) parts.push("this is " + state.name + ".");
    var tripLower = state.trip.toLowerCase();
    var article = /^[aeiou]/.test(tripLower) ? "an " : "a ";
    parts.push("I'm looking to book " + article + tripLower + " trip for " + state.anglers);
    if (state.date) {
      parts.push("around " + state.date + ".");
    } else {
      parts.push(".");
    }
    parts.push("What dates do you have open and what are your rates?");
    return parts.join(" ").replace(" .", ".");
  }

  function syncSmsBuilder() {
    var msg = buildMessage();
    if (previewEl) previewEl.textContent = msg;
    if (launchBtn) {
      launchBtn.href = "sms:+13617463528?body=" + encodeURIComponent(msg);
    }
  }

  document.querySelectorAll("[data-choice-group]").forEach(function (group) {
    var key = group.getAttribute("data-choice-group");
    var buttons = Array.prototype.slice.call(group.querySelectorAll(".choice-btn"));
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.classList.remove("is-selected"); });
        btn.classList.add("is-selected");
        state[key] = btn.getAttribute("data-value") || "";
        syncSmsBuilder();
      });
    });
  });

  if (dateInput) {
    dateInput.addEventListener("input", function () {
      state.date = dateInput.value.trim();
      syncSmsBuilder();
    });
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      state.name = nameInput.value.trim();
      syncSmsBuilder();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var msg = buildMessage();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(function () {
          copyBtn.textContent = "Copied! Paste into a text to (361) 746-3528";
          setTimeout(function () {
            copyBtn.textContent = "Copy message instead";
          }, 2600);
        });
      }
    });
  }

  syncSmsBuilder();

  // 6. Ensure muted looping action clips play
  document.querySelectorAll("video[autoplay]").forEach(function (v) {
    v.muted = true;
    var p = v.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  });
})();
