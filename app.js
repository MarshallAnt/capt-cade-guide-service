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
    var tag = card.getAttribute("data-tag") || "";
    var caption = card.getAttribute("data-caption") || "";
    // Captions only on fish photos; non-fish photos show just the counter.
    if (lbTag) {
      lbTag.textContent = tag;
      lbTag.hidden = !tag;
    }
    if (lbText) {
      lbText.textContent = caption;
      lbText.hidden = !caption;
    }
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

  // Photo slide items open the same lightbox, browsing only the slide photos.
  var slideItems = Array.prototype.slice.call(document.querySelectorAll(".slide-item"));
  slideItems.forEach(function (item) {
    var trigger = item.querySelector(".slide-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      if (!lightbox) return;
      currentList = slideItems;
      var idx = slideItems.indexOf(item);
      renderLightbox(idx < 0 ? 0 : idx);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });

  // Horizontal photo slide arrows (same interaction as the Web Rose strips)
  var slideTrack = document.getElementById("photo-slide");
  var slidePrev = document.getElementById("slide-prev");
  var slideNext = document.getElementById("slide-next");
  if (slideTrack && slidePrev && slideNext) {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function slideStep() {
      var first = slideTrack.querySelector(".slide-item");
      var gap = parseFloat(getComputedStyle(slideTrack).columnGap || getComputedStyle(slideTrack).gap) || 14;
      var w = first ? first.getBoundingClientRect().width + gap : slideTrack.clientWidth * 0.8;
      var count = Math.max(1, Math.floor(slideTrack.clientWidth / w));
      return w * count;
    }
    function scrollSlide(dir) {
      slideTrack.scrollBy({ left: dir * slideStep(), behavior: reduceMotion ? "auto" : "smooth" });
    }
    function syncSlideArrows() {
      var max = slideTrack.scrollWidth - slideTrack.clientWidth;
      slidePrev.disabled = slideTrack.scrollLeft <= 2;
      slideNext.disabled = slideTrack.scrollLeft >= max - 2;
    }
    slidePrev.addEventListener("click", function () { scrollSlide(-1); });
    slideNext.addEventListener("click", function () { scrollSlide(1); });
    slideTrack.addEventListener("scroll", syncSlideArrows, { passive: true });
    window.addEventListener("resize", syncSlideArrows);
    slideTrack.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollSlide(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); scrollSlide(1); }
    });
    syncSlideArrows();
  }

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

  // Horizontal scroll strips with arrows (photo slide + fishing clips)
  function initScrollStrip(trackId, prevId, nextId, itemSelector) {
    var track = document.getElementById(trackId);
    var prev = document.getElementById(prevId);
    var next = document.getElementById(nextId);
    if (!track || !prev || !next) return;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function step() {
      var first = track.querySelector(itemSelector);
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 14;
      var w = first ? first.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
      var count = Math.max(1, Math.floor(track.clientWidth / w));
      return w * count;
    }
    function scrollByDir(dir) {
      track.scrollBy({ left: dir * step(), behavior: reduceMotion ? "auto" : "smooth" });
    }
    function sync() {
      var max = track.scrollWidth - track.clientWidth;
      var fits = max <= 2;
      prev.disabled = fits || track.scrollLeft <= 2;
      next.disabled = fits || track.scrollLeft >= max - 2;
    }
    prev.addEventListener("click", function () { scrollByDir(-1); });
    next.addEventListener("click", function () { scrollByDir(1); });
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("load", sync);
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollByDir(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); scrollByDir(1); }
    });
    sync();
  }

  // Fishing clips are no longer a scroll; they play as full-width background bands.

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
    msg += ". What open dates do you have?";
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

  // 5. Live Coastal Conditions — Rockport, TX (NOAA Station 8774770)
  (function initNoaaConditions() {
    var windVal = document.getElementById("noaa-wind-val");
    var windSub = document.getElementById("noaa-wind-sub");
    var tempVal = document.getElementById("noaa-temp-val");
    var tempSub = document.getElementById("noaa-temp-sub");
    var highVal = document.getElementById("noaa-high-val");
    var highSub = document.getElementById("noaa-high-sub");
    var lowVal = document.getElementById("noaa-low-val");
    var lowSub = document.getElementById("noaa-low-sub");
    var updatedEl = document.getElementById("noaa-updated");
    if (!windVal || !updatedEl) return;

    var base = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";
    var urls = {
      tides: base + "?product=predictions&datum=MLLW&interval=hilo&time_zone=lst_ldt&units=english&format=json&station=8774770&date=today",
      wind: base + "?product=wind&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest",
      temp: base + "?product=water_temperature&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest"
    };

    function formatNoaaTime(ts) {
      if (!ts) return "";
      var parts = ts.split(" ");
      var hm = (parts[1] || "").split(":");
      if (hm.length < 2) return ts;
      var h = parseInt(hm[0], 10);
      var m = hm[1];
      var ampm = h >= 12 ? "PM" : "AM";
      var h12 = h % 12;
      if (h12 === 0) h12 = 12;
      return h12 + ":" + m + " " + ampm;
    }

    function formatHeight(v) {
      var num = parseFloat(v);
      if (isNaN(num)) return "";
      return (num >= 0 ? "+" : "") + num.toFixed(2) + " ft";
    }

    function fetchJson(url) {
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      });
    }

    Promise.allSettled([
      fetchJson(urls.tides),
      fetchJson(urls.wind),
      fetchJson(urls.temp)
    ]).then(function (results) {
      var okCount = 0;
      var latestStamp = "";

      // Tides
      if (results[0].status === "fulfilled" && results[0].value && Array.isArray(results[0].value.predictions)) {
        var preds = results[0].value.predictions;
        var highs = preds.filter(function (p) { return p.type === "H"; });
        var lows = preds.filter(function (p) { return p.type === "L"; });

        if (highs.length) {
          highVal.textContent = formatNoaaTime(highs[0].t) + " · " + formatHeight(highs[0].v);
          highSub.textContent = highs.length > 1
            ? "Next high: " + formatNoaaTime(highs[1].t) + " (" + formatHeight(highs[1].v) + ")"
            : "MLLW Prediction · CT";
          okCount++;
        } else {
          highVal.textContent = "None today";
        }

        if (lows.length) {
          lowVal.textContent = formatNoaaTime(lows[0].t) + " · " + formatHeight(lows[0].v);
          lowSub.textContent = lows.length > 1
            ? "Next low: " + formatNoaaTime(lows[1].t) + " (" + formatHeight(lows[1].v) + ")"
            : "MLLW Prediction · CT";
        } else {
          lowVal.textContent = "None today";
        }
      }

      // Wind
      if (results[1].status === "fulfilled" && results[1].value && Array.isArray(results[1].value.data) && results[1].value.data.length) {
        var w = results[1].value.data[0];
        var kt = parseFloat(w.s);
        var gustKt = parseFloat(w.g);
        var mph = isNaN(kt) ? null : Math.round(kt * 1.15078);
        var gustMph = isNaN(gustKt) ? null : Math.round(gustKt * 1.15078);
        var dir = w.dr || "";
        windVal.textContent = (isNaN(kt) ? "—" : kt.toFixed(1) + " kt / " + mph + " mph") + (dir ? " " + dir : "");
        windSub.textContent = !isNaN(gustKt)
          ? "Gusts " + gustKt.toFixed(1) + " kt (" + gustMph + " mph)"
          : "Rockport Harbor";
        if (w.t) latestStamp = w.t;
        okCount++;
      }

      // Water Temp
      if (results[2].status === "fulfilled" && results[2].value && Array.isArray(results[2].value.data) && results[2].value.data.length) {
        var wt = results[2].value.data[0];
        var tempF = parseFloat(wt.v);
        if (!isNaN(tempF)) {
          tempVal.textContent = tempF.toFixed(1) + "°F";
          tempSub.textContent = "Aransas Bay · Rockport";
          if (!latestStamp && wt.t) latestStamp = wt.t;
          okCount++;
        }
      }

      if (okCount > 0) {
        updatedEl.textContent = latestStamp
          ? "Updated " + formatNoaaTime(latestStamp) + " CT · Live NOAA"
          : "Live NOAA CO-OPS Feed";
      } else {
        updatedEl.textContent = "NOAA feed unavailable · Text (361) 746-3528";
      }
    });
  })();

  // 6. Interactive South Texas Waters Map
  (function initWatersMap() {
    var bayData = {
      aransas: {
        badge: "HOME BASE",
        coords: "28°01'N · 97°03'W",
        name: "Rockport & Aransas Bay",
        desc: "Capt. Cade's home waters. Shallow grass flats, spoil islands, and tucked-away back lakes that hold slot and oversized redfish alongside heavy speckled trout all year.",
        species: "Slot & Bull Redfish · Trophy Speckled Trout",
        style: "Shallow grass flats, spoil islands & back lakes",
        approach: "Artificial wade fishing & skinny-water skiff runs"
      },
      copano: {
        badge: "PROTECTED MARSH",
        coords: "28°07'N · 97°08'W",
        name: "Copano Bay",
        desc: "Wind-protected shorelines, marsh drains, and oyster reefs north of Rockport — prime territory for winter and spring wade flats and stalking shallow marsh redfish.",
        species: "Marsh Redfish · Winter & Spring Trout",
        style: "Protected marsh drains, shell reefs & mud/grass shorelines",
        approach: "Slow-rolled soft plastics & shallow marsh wade loops"
      },
      laguna: {
        badge: "SKINNY WATER",
        coords: "27°36'N · 97°16'W",
        name: "Upper Laguna Madre",
        desc: "Crystal-clear skinny water stretched along Padre Island with endless sand pockets and seagrass flats made for sight-casting reds and wading trophy speckled trout.",
        species: "Trophy Speckled Trout · Sight-Cast Redfish",
        style: "Clear shallow flats, sand potholes & seagrass beds",
        approach: "Long-cast artificials, topwaters & stealth wade fishing"
      },
      baffin: {
        badge: "TROPHY WATER",
        coords: "27°16'N · 97°31'W",
        name: "Baffin Bay",
        desc: "Legendary South Texas trophy trout water defined by serpulid rock formations, deep-to-shallow mud transitions, and big-fish staging flats.",
        species: "Heavy Trophy Speckled Trout · Oversized Redfish",
        style: "Rock/mud structure, drop-offs & trophy wade flats",
        approach: "Dedicated big-trout artificial wade hunting"
      }
    };

    var tabs = Array.prototype.slice.call(document.querySelectorAll(".bay-tab"));
    var pins = Array.prototype.slice.call(document.querySelectorAll(".chart-pin"));
    var zones = Array.prototype.slice.call(document.querySelectorAll(".bay-zone"));

    var badgeEl = document.getElementById("bay-badge");
    var coordsEl = document.getElementById("bay-coords");
    var nameEl = document.getElementById("bay-name");
    var descEl = document.getElementById("bay-desc");
    var speciesEl = document.getElementById("bay-species");
    var styleEl = document.getElementById("bay-style");
    var approachEl = document.getElementById("bay-approach");

    if (!tabs.length || !nameEl) return;

    function selectBay(key) {
      var info = bayData[key];
      if (!info) return;

      tabs.forEach(function (t) {
        var active = t.getAttribute("data-bay") === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      pins.forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-bay") === key);
      });
      zones.forEach(function (z) {
        z.classList.toggle("is-active", z.getAttribute("data-zone") === key);
      });

      if (badgeEl) badgeEl.textContent = info.badge;
      if (coordsEl) coordsEl.textContent = info.coords;
      nameEl.textContent = info.name;
      if (descEl) descEl.textContent = info.desc;
      if (speciesEl) speciesEl.textContent = info.species;
      if (styleEl) styleEl.textContent = info.style;
      if (approachEl) approachEl.textContent = info.approach;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectBay(tab.getAttribute("data-bay"));
      });
    });

    pins.forEach(function (pin) {
      pin.addEventListener("click", function () {
        selectBay(pin.getAttribute("data-bay"));
      });
      pin.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectBay(pin.getAttribute("data-bay"));
        }
      });
    });
  })();
})();

  // Background videos (hero + full-width bands): honor prefers-reduced-motion by pausing on the poster frame.
  (function () {
    var vids = Array.prototype.slice.call(document.querySelectorAll("video.bg-video"));
    if (!vids.length || !window.matchMedia) return;
    var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    function apply() {
      vids.forEach(function (v) {
        if (mq.matches) {
          v.autoplay = false;
          v.pause();
          try { v.currentTime = 0; } catch (e) {}
        } else {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      });
    }
    vids.forEach(function (v) {
      v.muted = true;
      if (v.readyState >= 1) return;
      v.addEventListener("loadedmetadata", function () { if (mq.matches) { v.pause(); try { v.currentTime = 0; } catch (e) {} } }, { once: true });
    });
    apply();
    if (mq.addEventListener) mq.addEventListener("change", apply);
    else if (mq.addListener) mq.addListener(apply);
  })();
