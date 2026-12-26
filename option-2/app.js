(function () {
  "use strict";

  var PHONE_E164 = "+13617463528";

  // 1. Mobile Navigation Drawer
  (function initNav() {
    var toggle = document.getElementById("nav-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function closeDrawer() {
      drawer.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
  })();

  // 2. Synced Booking State (Hero Quick-Book + Trip Cards + Full Booking Desk + Mobile Bar)
  var syncBookingState = (function initBooking() {
    var qbTrip = document.getElementById("qb-trip");
    var qbAnglers = document.getElementById("qb-anglers");
    var qbDate = document.getElementById("qb-date");
    var qbSmsBtn = document.getElementById("qb-sms-btn");

    var deskName = document.getElementById("desk-name");
    var deskTrip = document.getElementById("desk-trip");
    var deskAnglers = document.getElementById("desk-anglers");
    var deskDate = document.getElementById("desk-date");
    var deskNotes = document.getElementById("desk-notes");
    var deskSmsBtn = document.getElementById("desk-sms-btn");
    var deskCopyBtn = document.getElementById("desk-copy-btn");
    var smsPreview = document.getElementById("sms-preview-text");
    var mobileSmsBtn = document.getElementById("mobile-sms-btn");

    var state = {
      name: "",
      trip: qbTrip ? qbTrip.value : "Wade Fishing (Artificials)",
      anglers: qbAnglers ? qbAnglers.value : "2 anglers",
      date: "",
      notes: ""
    };

    function buildMessage() {
      var greeting = state.name ? "Hey Capt. Cade, this is " + state.name + "." : "Hey Capt. Cade,";
      var body = greeting + " Looking to check open dates & rates for a " + state.trip + " trip for " + state.anglers;
      if (state.date) body += " around " + state.date;
      body += ".";
      if (state.notes) body += " " + state.notes;
      return body;
    }

    function render() {
      var msg = buildMessage();
      var href = "sms:" + PHONE_E164 + "?&body=" + encodeURIComponent(msg);
      if (smsPreview) smsPreview.textContent = msg;
      if (qbSmsBtn) qbSmsBtn.setAttribute("href", href);
      if (deskSmsBtn) deskSmsBtn.setAttribute("href", href);
      if (mobileSmsBtn) mobileSmsBtn.setAttribute("href", href);
    }

    function setFieldsFromState() {
      if (qbTrip && qbTrip.value !== state.trip) qbTrip.value = state.trip;
      if (deskTrip && deskTrip.value !== state.trip) deskTrip.value = state.trip;
      if (qbAnglers && qbAnglers.value !== state.anglers) qbAnglers.value = state.anglers;
      if (deskAnglers && deskAnglers.value !== state.anglers) deskAnglers.value = state.anglers;
      if (qbDate && qbDate.value !== state.date) qbDate.value = state.date;
      if (deskDate && deskDate.value !== state.date) deskDate.value = state.date;
      render();
    }

    function bindInput(el, key) {
      if (!el) return;
      el.addEventListener("input", function () {
        state[key] = el.value.trim();
        setFieldsFromState();
      });
      el.addEventListener("change", function () {
        state[key] = el.value.trim();
        setFieldsFromState();
      });
    }

    bindInput(qbTrip, "trip");
    bindInput(qbAnglers, "anglers");
    bindInput(qbDate, "date");
    bindInput(deskName, "name");
    bindInput(deskTrip, "trip");
    bindInput(deskAnglers, "anglers");
    bindInput(deskDate, "date");
    bindInput(deskNotes, "notes");

    if (deskCopyBtn) {
      deskCopyBtn.addEventListener("click", function () {
        var msg = buildMessage();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(function () {
            deskCopyBtn.textContent = "Copied";
            setTimeout(function () { deskCopyBtn.textContent = "Copy Text"; }, 1800);
          });
        }
      });
    }

    // Trip Card "Select This Trip" buttons
    document.querySelectorAll("[data-select-trip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var chosen = btn.getAttribute("data-select-trip");
        if (chosen) {
          state.trip = chosen;
          setFieldsFromState();
        }
        var bookingEl = document.getElementById("booking");
        if (bookingEl) {
          bookingEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    render();
    return function (tripName) {
      state.trip = tripName;
      setFieldsFromState();
    };
  })();

  // 3. Seasonal Bite Guide Tabs
  (function initSeasonalBite() {
    var seasons = {
      spring: {
        months: "MARCH — MAY",
        focus: "Warming Flats & Marsh Reds",
        title: "Warming grass flats & active spring wades.",
        copy: "As bay water climbs into the upper 60s and 70s, slot redfish push into shallow marsh drains and wind-warmed grass flats while speckled trout move onto sand-and-grass transitions. Soft plastics, twitchbaits, and early-morning topwaters cover water cleanly.",
        tags: ["Slot Redfish", "Grass Flats", "Soft Plastics & Twitchbaits"]
      },
      summer: {
        months: "JUNE — AUGUST",
        focus: "Dawn Topwaters & Wade Trout",
        title: "First-light blowups & waist-deep summer wades.",
        copy: "Early mornings belong to topwaters along wind-blown shorelines, sandbars, and oyster reefs before the midday heat builds. Wading with Coastal Brew NUKE JUICE soft plastics and light Waterloo rods puts anglers right on active summertime speckled trout and tailing reds.",
        tags: ["Dawn Topwater", "NUKE JUICE Soft Plastics", "Wind-Blown Shorelines"]
      },
      fall: {
        months: "SEPTEMBER — NOVEMBER",
        focus: "Bull Redfish & Marsh Drains",
        title: "Migrating bull reds & first cool-front feeds.",
        copy: "Falling tides and early autumn fronts pull shrimp and shad out of the marshes, firing up aggressive redfish schools and heavy bull reds along drains, points, and bay passes. Prime sight-casting weather with comfortable air and active fish.",
        tags: ["Bull Redfish", "Marsh Drains", "Migrating Schools"]
      },
      winter: {
        months: "DECEMBER — FEBRUARY",
        focus: "Trophy Speckled Trout",
        title: "Slow, deliberate winter trophy trout hunting.",
        copy: "Cold fronts push big speckled trout onto dark mud-and-shell basins, deep guts, and warming afternoon flats across Aransas Bay, Copano, and Baffin Bay. Patient slow-sink and soft-plastic presentations target heavyweight winter fish.",
        tags: ["Trophy Speckled Trout", "Mud & Shell Pockets", "Slow Presentations"]
      }
    };

    var tabs = document.querySelectorAll(".season-tab");
    var monthsEl = document.getElementById("season-months");
    var focusEl = document.getElementById("season-focus");
    var titleEl = document.getElementById("season-title");
    var copyEl = document.getElementById("season-copy");
    var tagsEl = document.getElementById("season-tags");

    if (!tabs.length || !titleEl) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-season");
        var data = seasons[key];
        if (!data) return;

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });

        monthsEl.textContent = data.months;
        focusEl.textContent = data.focus;
        titleEl.textContent = data.title;
        copyEl.textContent = data.copy;
        tagsEl.innerHTML = data.tags.map(function (tag) {
          return "<span>" + tag + "</span>";
        }).join("");
      });
    });
  })();

  // 4. Catch Lookbook Filter & Fullscreen Lightbox
  (function initGalleryAndLightbox() {
    var filterBtns = document.querySelectorAll(".filter-pill");
    var items = Array.prototype.slice.call(document.querySelectorAll(".lookbook-item"));
    var lb = document.getElementById("lightbox");
    var lbBackdrop = document.getElementById("lb-backdrop");
    var lbClose = document.getElementById("lb-close");
    var lbPrev = document.getElementById("lb-prev");
    var lbNext = document.getElementById("lb-next");
    var lbImg = document.getElementById("lb-img");
    var lbCaption = document.getElementById("lb-caption");
    var lbTag = document.getElementById("lb-tag");
    var lbCounter = document.getElementById("lb-counter");

    if (!items.length || !lb) return;

    var visibleItems = items.slice();
    var currentIdx = 0;

    function applyFilter(cat) {
      visibleItems = [];
      items.forEach(function (item) {
        var match = cat === "all" || item.getAttribute("data-cat") === cat;
        item.hidden = !match;
        if (match) visibleItems.push(item);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        applyFilter(cat);
      });
    });

    function showSlide(idx) {
      if (!visibleItems.length) return;
      currentIdx = (idx + visibleItems.length) % visibleItems.length;
      var el = visibleItems[currentIdx];
      var img = el.querySelector("img");
      if (img) {
        lbImg.src = img.getAttribute("src") || "";
        lbImg.alt = img.getAttribute("alt") || "";
      }
      lbCaption.textContent = el.getAttribute("data-caption") || "";
      lbTag.textContent = el.getAttribute("data-tag") || "";
      lbCounter.textContent = (currentIdx + 1) + " / " + visibleItems.length;
    }

    function openLightbox(item) {
      var idx = visibleItems.indexOf(item);
      if (idx === -1) idx = 0;
      showSlide(idx);
      lb.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lb.hidden = true;
      document.body.style.overflow = "";
    }

    items.forEach(function (item) {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.addEventListener("click", function () { openLightbox(item); });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(item);
        }
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbBackdrop) lbBackdrop.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { showSlide(currentIdx - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { showSlide(currentIdx + 1); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(currentIdx - 1);
      if (e.key === "ArrowRight") showSlide(currentIdx + 1);
    });

    // Touch swipe inside lightbox
    var touchStartX = 0;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        showSlide(dx > 0 ? currentIdx - 1 : currentIdx + 1);
      }
    }, { passive: true });
  })();

  // 5. Interactive South Texas Coastal Bend Bay Map
  (function initBayMap() {
    var bays = {
      rockport: {
        name: "Rockport & Aransas Bay",
        coords: "28°01'N · 97°03'W",
        desc: "Home water for Capt. Cade. Clear seagrass shorelines along San Jose Island, shallow sand potholes, and productive marsh edges holding slot redfish and solid speckled trout year-round.",
        targets: "Redfish & Speckled Trout",
        style: "Grass Flats & Wade Shorelines"
      },
      copano: {
        name: "Copano Bay",
        coords: "28°07'N · 97°07'W",
        desc: "Protected back-bay water lined with oyster reefs, shell shorelines, and spartina marsh drains. A reliable stretch when coastal winds pick up and redfish stack along protected points.",
        targets: "Slot Redfish & Reef Trout",
        style: "Oyster Reefs & Marsh Drains"
      },
      laguna: {
        name: "Upper Laguna Madre",
        coords: "27°36'N · 97°17'W",
        desc: "Shallow, crystal-clear seagrass flats stretching south of Corpus Christi. Built for stealthy skiff sight-casting and long artificial-lure wades across sand pockets and grass edges.",
        targets: "Sight-Cast Reds & Big Trout",
        style: "Clear Skinny-Water Flats"
      },
      baffin: {
        name: "Baffin Bay",
        coords: "27°17'N · 97°27'W",
        desc: "Legendary South Texas trophy trout water known for serpulid rock reefs, dark mud-and-grass flats, and heavyweight speckled trout. Run when weather and seasonal patterns align.",
        targets: "Trophy Speckled Trout",
        style: "Rock Structure & Deep Wades"
      }
    };

    var tabs = document.querySelectorAll(".bay-tab");
    var pins = document.querySelectorAll(".map-pin");
    var nameEl = document.getElementById("bay-name");
    var coordsEl = document.getElementById("bay-coords");
    var descEl = document.getElementById("bay-desc");
    var targetsEl = document.getElementById("bay-targets");
    var styleEl = document.getElementById("bay-style");

    if (!nameEl) return;

    function selectBay(key) {
      var data = bays[key];
      if (!data) return;

      tabs.forEach(function (t) {
        var active = t.getAttribute("data-bay") === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      pins.forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-bay") === key);
      });

      nameEl.textContent = data.name;
      coordsEl.textContent = data.coords;
      descEl.textContent = data.desc;
      targetsEl.textContent = data.targets;
      styleEl.textContent = data.style;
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

  // 6. FAQ Accordion & Promo Code Copy
  (function initFaqAndCopy() {
    var items = document.querySelectorAll(".acc-item");
    items.forEach(function (item) {
      var btn = item.querySelector(".acc-trigger");
      var panel = item.querySelector(".acc-panel");
      if (!btn || !panel) return;

      btn.addEventListener("click", function () {
        var isOpen = item.classList.contains("is-open");
        item.classList.toggle("is-open", !isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
        panel.hidden = isOpen;
      });
    });

    var promoBtn = document.getElementById("copy-promo-btn");
    if (promoBtn) {
      promoBtn.addEventListener("click", function () {
        var code = promoBtn.getAttribute("data-code") || "CAPTCADE15";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () {
            promoBtn.textContent = "Copied!";
            setTimeout(function () { promoBtn.textContent = "Copy Code"; }, 1800);
          });
        }
      });
    }
  })();

  // 7. Live NOAA Station 8774770 (Rockport, TX) — Top Utility Bar + Tide Station Panel
  (function initNoaa() {
    var topReadout = document.getElementById("top-noaa-readout");
    var windVal = document.getElementById("noaa-wind-val");
    var windSub = document.getElementById("noaa-wind-sub");
    var tempVal = document.getElementById("noaa-temp-val");
    var tempSub = document.getElementById("noaa-temp-sub");
    var highVal = document.getElementById("noaa-high-val");
    var highSub = document.getElementById("noaa-high-sub");
    var lowVal = document.getElementById("noaa-low-val");
    var lowSub = document.getElementById("noaa-low-sub");
    var updatedEl = document.getElementById("noaa-updated");

    var base = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";
    var urls = [
      base + "?product=predictions&datum=MLLW&interval=hilo&time_zone=lst_ldt&units=english&format=json&station=8774770&date=today",
      base + "?product=wind&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest",
      base + "?product=water_temperature&time_zone=lst_ldt&units=english&format=json&station=8774770&date=latest"
    ];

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

    Promise.allSettled(urls.map(fetchJson)).then(function (results) {
      var topParts = [];
      var latestStamp = "";
      var okCount = 0;

      // Water Temp
      if (results[2].status === "fulfilled" && results[2].value && Array.isArray(results[2].value.data) && results[2].value.data.length) {
        var wt = results[2].value.data[0];
        var tempF = parseFloat(wt.v);
        if (!isNaN(tempF)) {
          var tempStr = tempF.toFixed(1) + "°F";
          if (tempVal) tempVal.textContent = tempStr;
          if (tempSub) tempSub.textContent = "Aransas Bay · Rockport";
          topParts.push(tempStr);
          if (wt.t && !latestStamp) latestStamp = wt.t;
          okCount++;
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
        if (!isNaN(kt)) {
          if (windVal) windVal.textContent = mph + " mph" + (dir ? " " + dir : "");
          if (windSub) {
            windSub.textContent = !isNaN(gustKt)
              ? kt.toFixed(1) + " kt · Gusts " + gustMph + " mph"
              : kt.toFixed(1) + " kt · Rockport Harbor";
          }
          topParts.push(mph + " MPH" + (dir ? " " + dir : ""));
          if (w.t) latestStamp = w.t;
          okCount++;
        }
      }

      // Tides
      if (results[0].status === "fulfilled" && results[0].value && Array.isArray(results[0].value.predictions)) {
        var preds = results[0].value.predictions;
        var highs = preds.filter(function (p) { return p.type === "H"; });
        var lows = preds.filter(function (p) { return p.type === "L"; });

        if (highs.length && highVal) {
          highVal.textContent = formatNoaaTime(highs[0].t) + " · " + formatHeight(highs[0].v);
          if (highSub) {
            highSub.textContent = highs.length > 1
              ? "Next high: " + formatNoaaTime(highs[1].t) + " (" + formatHeight(highs[1].v) + ")"
              : "MLLW Prediction · CT";
          }
          okCount++;
        } else if (highVal) {
          highVal.textContent = "None today";
        }

        if (lows.length && lowVal) {
          lowVal.textContent = formatNoaaTime(lows[0].t) + " · " + formatHeight(lows[0].v);
          if (lowSub) {
            lowSub.textContent = lows.length > 1
              ? "Next low: " + formatNoaaTime(lows[1].t) + " (" + formatHeight(lows[1].v) + ")"
              : "MLLW Prediction · CT";
          }
          topParts.push("LOW " + formatNoaaTime(lows[0].t));
        } else if (highs.length) {
          topParts.push("HIGH " + formatNoaaTime(highs[0].t));
          if (lowVal) lowVal.textContent = "None today";
        } else if (lowVal) {
          lowVal.textContent = "None today";
        }
      }

      if (okCount > 0) {
        if (topReadout) topReadout.textContent = topParts.join(" · ");
        if (updatedEl) {
          updatedEl.textContent = latestStamp
            ? "Updated " + formatNoaaTime(latestStamp) + " CT"
            : "Live · NOAA 8774770";
        }
      } else {
        if (topReadout) topReadout.textContent = "NOAA 8774770 · Call (361) 746-3528 for conditions";
        if (updatedEl) updatedEl.textContent = "Station temporarily offline";
      }
    });
  })();
})();
