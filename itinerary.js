(() => {
  const ASSET_VERSION = "20261225a";
  const RAW_PHOTO_BASE = "https://raw.githubusercontent.com/asyraf74sa-ui/melaka-holiday-guide/main/photos";
  const PACK_STORAGE_KEY = "melaka_trip_pack_30dec2026_v1";

  const STOPS = [
    {
      key: "start",
      label: "Start",
      pinText: "S",
      isStart: true,
      name: "Pasir Panjang, Port Dickson",
      time: "Leave 9:30 AM · Home ~9:50 PM",
      coords: [2.4284, 101.9284],
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Pasir+Panjang+Port+Dickson",
      wazeUrl: "https://waze.com/ul?ll=2.4284,101.9284&navigate=yes",
      desc: "Start & end of your smooth ~155 km Melaka day-trip loop."
    },
    {
      key: "stop1",
      label: "1. Bayou Lagoon",
      pinText: "1",
      name: "Bayou Lagoon Water Park (#16)",
      time: "10:30 AM – 1:15 PM · Bukit Katil",
      coords: [2.2422, 102.3056],
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bayou+Lagoon+Water+Park+Melaka",
      wazeUrl: "https://waze.com/ul?ll=2.2422,102.3056&navigate=yes",
      desc: "Compact flat waterpark with shaded poolside seating ~10 steps from slides."
    },
    {
      key: "stop2",
      label: "2. The Shore",
      pinText: "2",
      name: "The Shore Lunch + Oceanarium (#9)",
      time: "1:40 PM – 4:55 PM · Melaka Town",
      coords: [2.2027, 102.2499],
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Shore+Oceanarium+Melaka",
      wazeUrl: "https://waze.com/ul?ll=2.2027,102.2499&navigate=yes",
      desc: "Covered carpark (L4–L6) → Lift to L3 Surau (Zohor & Asar), GF Halal Lunch & L2 Oceanarium."
    },
    {
      key: "stop3",
      label: "3. Dutch Square",
      pinText: "3",
      name: "Glowing Beca @ Dutch Square (#7)",
      time: "5:05 PM – 6:15 PM · Bandar Hilir",
      coords: [2.1941, 102.2492],
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Dutch+Square+Stadthuys+Melaka",
      wazeUrl: "https://waze.com/ul?ll=2.1941,102.2492&navigate=yes",
      desc: "ZBK Car-Free Zone is OFF Wed 30 Dec! Drop Mom right beside Stadthuys for cartoon LED beca."
    },
    {
      key: "stop4",
      label: "4. Umbai Dinner",
      pinText: "4",
      name: "Ikan Bakar Parameswara Umbai (#29)",
      time: "6:40 PM – 8:30 PM · Pengkalan Pernu",
      coords: [2.1571, 102.3363],
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka",
      wazeUrl: "https://waze.com/ul?ll=2.1571,102.3363&navigate=yes",
      desc: "Flat seafront hall, close parking, sunset ~7:10 PM, Maghrib surau & charcoal-grilled seafood!"
    }
  ];

  const LEGS = [
    {
      badge: "Leg 1 · 9:30 AM",
      stats: "~58 km · 55–65 min",
      route: "Pasir Panjang → Bayou Lagoon (Bukit Katil)",
      note: "Via Masjid Tanah → Sungai Udang → Lebuh SPA (avoids town traffic).",
      maps: "https://www.google.com/maps/dir/?api=1&origin=Pasir+Panjang+Port+Dickson&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving",
      waze: "https://waze.com/ul?ll=2.2422,102.3056&navigate=yes"
    },
    {
      badge: "Leg 2 · 1:15 PM",
      stats: "~10 km · 20–25 min",
      route: "Bayou Lagoon → The Shore Shopping Gallery",
      note: "Park once on covered Levels 4–6 for Lunch, Zohor, Oceanarium & Asar.",
      maps: "https://www.google.com/maps/dir/?api=1&origin=Bayou+Lagoon+Water+Park+Melaka&destination=The+Shore+Shopping+Gallery+Melaka&travelmode=driving",
      waze: "https://waze.com/ul?ll=2.2027,102.2499&navigate=yes"
    },
    {
      badge: "Leg 3 · 4:55 PM",
      stats: "~1.5 km · 8–12 min",
      route: "The Shore → Dutch Square / Stadthuys",
      note: "Car-Free Zone OFF on Wed 30 Dec — drop Mom right by the beca stand!",
      maps: "https://www.google.com/maps/dir/?api=1&origin=The+Shore+Shopping+Gallery+Melaka&destination=Dutch+Square+Stadthuys+Melaka&travelmode=driving",
      waze: "https://waze.com/ul?ll=2.1941,102.2492&navigate=yes"
    },
    {
      badge: "Leg 4 · 6:15 PM",
      stats: "~12 km · 20–25 min",
      route: "Dutch Square → Ikan Bakar Parameswara (Umbai)",
      note: "Arrive 6:40 PM for sunset ~7:10 PM, close parking & zero dinner queue.",
      maps: "https://www.google.com/maps/dir/?api=1&origin=Dutch+Square+Stadthuys+Melaka&destination=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&travelmode=driving",
      waze: "https://waze.com/ul?ll=2.1571,102.3363&navigate=yes"
    },
    {
      badge: "Leg 5 · 8:30 PM",
      stats: "~72 km · 75–85 min",
      route: "Medan Ikan Bakar Umbai → Pasir Panjang, PD",
      note: "Smooth night highway via AMJ → Lebuh SPA → Masjid Tanah → Home ~9:50 PM.",
      maps: "https://www.google.com/maps/dir/?api=1&origin=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&destination=Pasir+Panjang+Port+Dickson&travelmode=driving",
      waze: "https://waze.com/ul?ll=2.4284,101.9284&navigate=yes"
    }
  ];

  const PACK_GROUPS = [
    {
      title: "IDs, Cash & Navigation",
      items: [
        { id: "mykad", text: "MyKad & sister's MyKid (for child / senior 60+ ticket rates)" },
        { id: "cash", text: "Small cash notes (RM10/RM20 for Beca, lockers & Umbai seafood)" },
        { id: "tng", text: "Touch 'n Go card / eWallet & QR Pay ready" },
        { id: "powerbank", text: "Phone car charger & power bank (maps + family photos!)" }
      ]
    },
    {
      title: "Bayou Lagoon Waterplay",
      items: [
        { id: "swimwear", text: "Modest quick-dry lycra swimwear (no zippers/denim on slides)" },
        { id: "towels", text: "2–3 bath towels + full spare dry outfits & undergarments" },
        { id: "wetbag", text: "Large plastic/waterproof wet bag for wet clothes in car boot" },
        { id: "slippers", text: "Non-slip slippers, sunblock & waterproof phone pouch" }
      ]
    },
    {
      title: "Mom's Knee & Comfort",
      items: [
        { id: "knee", text: "Mom's knee brace/guard & soothing balm (if she uses one)" },
        { id: "shoes", text: "Cushioned slip-on walking shoes for Mom" },
        { id: "shawl", text: "Light shawl / cardigan (The Shore Oceanarium air-cond is cool!)" },
        { id: "umbrella", text: "Foldable umbrella (morning sun shade + late-Dec showers)" }
      ]
    },
    {
      title: "Solat & Car Essentials",
      items: [
        { id: "telekung", text: "Compact telekung & travel sejadah in the car" },
        { id: "water", text: "Bottled drinking water & light morning snacks for the car" },
        { id: "wipes", text: "Wet wipes & tissues (essential after ikan bakar & waterplay!)" },
        { id: "pillow", text: "Small travel pillow for adik's nap on the ride back home" }
      ]
    }
  ];

  // --- Toast ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // --- Image fallback handler (same resilience as main catalogue) ---
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (!img || img.tagName !== "IMG") return;
      const slug = img.dataset.slug;
      if (!slug) return;
      const retry = parseInt(img.dataset.retry || "0", 10);
      if (retry === 0) {
        img.dataset.retry = "1";
        img.src = `./photos/${slug}.jpg?v=${ASSET_VERSION}&r=1`;
      } else if (retry === 1) {
        img.dataset.retry = "2";
        img.src = `${RAW_PHOTO_BASE}/${slug}.jpg?v=${ASSET_VERSION}`;
      }
    },
    true
  );

  // --- Render Driving Legs ---
  const legsGridEl = document.getElementById("legs-grid");
  legsGridEl.innerHTML = LEGS.map(
    (leg) => `
      <div class="leg-row">
        <div class="leg-top">
          <span class="leg-badge">${leg.badge}</span>
          <span class="leg-stats">${leg.stats}</span>
        </div>
        <div class="leg-route">${leg.route}</div>
        <div class="leg-note">${leg.note}</div>
        <div class="leg-actions">
          <a class="btn-nav-sm" href="${leg.maps}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
          <a class="btn-nav-sm waze" href="${leg.waze}" target="_blank" rel="noopener noreferrer">Waze ↗</a>
        </div>
      </div>
    `
  ).join("");

  // --- Interactive Map (Leaflet + Seamless SVG Route Diagram Toggle/Fallback) ---
  const mapEl = document.getElementById("leaflet-map");
  const schematicEl = document.getElementById("schematic-wrap");
  const btnModeLive = document.getElementById("btn-mode-live");
  const btnModeDiagram = document.getElementById("btn-mode-diagram");
  const focusStripEl = document.getElementById("map-focus-strip");

  let leafletMap = null;
  const markersByKey = {};

  function setMapMode(mode) {
    const useLive = mode === "live" && !!leafletMap;
    btnModeLive.classList.toggle("active", useLive);
    btnModeLive.setAttribute("aria-selected", String(useLive));
    btnModeDiagram.classList.toggle("active", !useLive);
    btnModeDiagram.setAttribute("aria-selected", String(!useLive));
    mapEl.classList.toggle("leaflet-map-hidden", !useLive);
    schematicEl.classList.toggle("hidden", useLive);
    if (useLive && leafletMap) {
      setTimeout(() => leafletMap.invalidateSize(), 60);
    }
  }

  function initMap() {
    if (typeof window.L === "undefined") {
      // CDN unavailable (e.g. offline) — gracefully default to built-in SVG diagram
      btnModeLive.disabled = true;
      btnModeLive.textContent = "Live Map (Offline)";
      setMapMode("diagram");
      return;
    }

    leafletMap = L.map("leaflet-map", {
      scrollWheelZoom: false
    });

    const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    });

    let tileErrors = 0;
    let tileLoaded = false;
    tileLayer.on("tileload", () => {
      tileLoaded = true;
    });
    tileLayer.on("tileerror", () => {
      tileErrors += 1;
      if (!tileLoaded && tileErrors >= 4) {
        // Automatically show clean schematic diagram if tiles are blocked/offline
        setMapMode("diagram");
      }
    });
    tileLayer.addTo(leafletMap);

    // Outbound path: Pasir Panjang -> Bayou -> The Shore -> Dutch Square -> Umbai
    const outboundCoords = STOPS.map((s) => s.coords);
    L.polyline(outboundCoords, {
      color: "#b6432d",
      weight: 4,
      opacity: 0.9
    }).addTo(leafletMap);

    // Return arc: Umbai -> Pasir Panjang
    L.polyline([STOPS[4].coords, [2.315, 102.14], STOPS[0].coords], {
      color: "#0e5a58",
      weight: 3,
      opacity: 0.55,
      dashArray: "7 7"
    }).addTo(leafletMap);

    // Numbered markers
    STOPS.forEach((stop) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="pin-marker${stop.isStart ? " start-pin" : ""}"><span>${stop.pinText}</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -30]
      });

      const marker = L.marker(stop.coords, { icon }).addTo(leafletMap);
      marker.bindPopup(`
        <div class="popup-title">${stop.name}</div>
        <div class="popup-time">${stop.time}</div>
        <div style="font-size:0.8rem;color:#4e5958;">${stop.desc}</div>
        <div class="popup-links">
          <a href="${stop.mapsUrl}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
          <a href="${stop.wazeUrl}" target="_blank" rel="noopener noreferrer">Waze ↗</a>
        </div>
      `);
      markersByKey[stop.key] = marker;
    });

    const bounds = L.latLngBounds(outboundCoords);
    leafletMap.fitBounds(bounds, { padding: [36, 36] });
  }

  // Render focus pills
  focusStripEl.innerHTML = [
    `<button type="button" class="focus-pill active" data-focus="all">Full Loop</button>`,
    ...STOPS.map((s) => `<button type="button" class="focus-pill" data-focus="${s.key}">${s.label}</button>`)
  ].join("");

  focusStripEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".focus-pill");
    if (!btn) return;
    focusStripEl.querySelectorAll(".focus-pill").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    const key = btn.dataset.focus;

    if (!leafletMap) {
      const targetId = { stop1: "stop-1", stop2: "stop-2", stop3: "stop-3", stop4: "stop-4" }[key];
      if (targetId) document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (mapEl.classList.contains("leaflet-map-hidden")) {
      setMapMode("live");
    }

    if (key === "all") {
      leafletMap.closePopup();
      leafletMap.fitBounds(L.latLngBounds(STOPS.map((s) => s.coords)), { padding: [36, 36] });
      return;
    }

    const stop = STOPS.find((s) => s.key === key);
    if (stop && markersByKey[key]) {
      leafletMap.flyTo(stop.coords, 14, { duration: 0.65 });
      markersByKey[key].openPopup();
    }
  });

  btnModeLive.addEventListener("click", () => setMapMode("live"));
  btnModeDiagram.addEventListener("click", () => setMapMode("diagram"));

  // --- Interactive Budget Calculator ---
  const counts = { adults: 2, kids: 1, seniors: 0, becas: 2 };
  const budgetRowsEl = document.getElementById("budget-rows");

  function renderBudget() {
    document.getElementById("val-adults").textContent = counts.adults;
    document.getElementById("val-kids").textContent = counts.kids;
    document.getElementById("val-seniors").textContent = counts.seniors;
    document.getElementById("val-becas").textContent = counts.becas;

    const totalPax = counts.adults + counts.kids + counts.seniors;
    const bayou = counts.adults * 32 + counts.kids * 24 + counts.seniors * 17;
    const oceanarium = counts.adults * 40 + counts.kids * 30 + counts.seniors * 30;
    const beca = counts.becas * 20;
    const lunchLow = (counts.adults + counts.seniors) * 22 + counts.kids * 15;
    const lunchHigh = (counts.adults + counts.seniors) * 35 + counts.kids * 22;
    const umbaiLow = (counts.adults + counts.seniors) * 35 + counts.kids * 20;
    const umbaiHigh = (counts.adults + counts.seniors) * 50 + counts.kids * 30;
    const transport = totalPax > 0 ? 40 : 0;

    const totalLow = bayou + oceanarium + beca + lunchLow + umbaiLow + transport;
    const totalHigh = bayou + oceanarium + beca + lunchHigh + umbaiHigh + transport;

    budgetRowsEl.innerHTML = `
      <tr>
        <td><strong>Bayou Lagoon Water Park</strong></td>
        <td>RM32 Adult · RM24 Child · RM17 Senior (Dec 30 Holiday)</td>
        <td>RM ${bayou}</td>
      </tr>
      <tr>
        <td><strong>The Shore Oceanarium</strong></td>
        <td>RM40 Adult · RM30 Child · RM30 Senior (incl. 3D movie)</td>
        <td>RM ${oceanarium}</td>
      </tr>
      <tr>
        <td><strong>Glowing Beca Ride</strong></td>
        <td>${counts.becas} beca × RM20 (30-min loop)</td>
        <td>RM ${beca}</td>
      </tr>
      <tr>
        <td><strong>100% Halal Lunch &amp; Drinks</strong></td>
        <td>Est. ~RM22–35/adult · RM15–22/child</td>
        <td>RM ${lunchLow} – ${lunchHigh}</td>
      </tr>
      <tr>
        <td><strong>Ikan Bakar Parameswara (Umbai)</strong></td>
        <td>Est. ~RM35–50/adult · RM20–30/child (by weight)</td>
        <td>RM ${umbaiLow} – ${umbaiHigh}</td>
      </tr>
      <tr>
        <td><strong>Petrol &amp; Mall Parking</strong></td>
        <td>~155 km loop (~RM30) + The Shore / town parking (~RM10)</td>
        <td>~RM ${transport}</td>
      </tr>
      <tr class="budget-total-row">
        <td colspan="2">Estimated Total (${totalPax} pax)</td>
        <td>RM ${totalLow} – RM ${totalHigh}</td>
      </tr>
    `;
  }

  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.key;
      const delta = parseInt(btn.dataset.delta, 10);
      const minVal = key === "becas" ? 1 : 0;
      counts[key] = Math.max(minVal, Math.min(12, counts[key] + delta));
      renderBudget();
    });
  });

  // --- Interactive Packing Checklist ---
  const packGridEl = document.getElementById("pack-grid");
  const packProgressEl = document.getElementById("pack-progress");
  const packResetBtn = document.getElementById("pack-reset-btn");
  const allPackIds = PACK_GROUPS.flatMap((g) => g.items.map((i) => i.id));
  const checkedSet = new Set();

  function loadPackState() {
    try {
      const saved = JSON.parse(localStorage.getItem(PACK_STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) saved.forEach((id) => checkedSet.add(id));
    } catch (_) {}
  }

  function savePackState() {
    try {
      localStorage.setItem(PACK_STORAGE_KEY, JSON.stringify(Array.from(checkedSet)));
    } catch (_) {}
  }

  function renderPacking() {
    packGridEl.innerHTML = PACK_GROUPS.map(
      (g) => `
        <div class="pack-group">
          <h3>${g.title}</h3>
          <ul class="pack-list">
            ${g.items
              .map((item) => {
                const isChecked = checkedSet.has(item.id);
                return `
                  <li class="pack-item${isChecked ? " checked" : ""}">
                    <label>
                      <input type="checkbox" data-pack-id="${item.id}"${isChecked ? " checked" : ""}>
                      <span>${item.text}</span>
                    </label>
                  </li>
                `;
              })
              .join("")}
          </ul>
        </div>
      `
    ).join("");
    packProgressEl.textContent = `${checkedSet.size} / ${allPackIds.length} items packed`;
  }

  packGridEl.addEventListener("change", (e) => {
    const cb = e.target.closest("[data-pack-id]");
    if (!cb) return;
    const id = cb.dataset.packId;
    if (cb.checked) checkedSet.add(id);
    else checkedSet.delete(id);
    savePackState();
    cb.closest(".pack-item")?.classList.toggle("checked", cb.checked);
    packProgressEl.textContent = `${checkedSet.size} / ${allPackIds.length} items packed`;
  });

  packResetBtn.addEventListener("click", () => {
    checkedSet.clear();
    savePackState();
    renderPacking();
    showToast("Packing checklist reset");
  });

  // --- WhatsApp Share, Copy Link & Print ---
  const shareUrl = "https://asyraf74sa-ui.github.io/melaka-holiday-guide/itinerary.html";
  const waMessage = [
    "Melaka Knee-Friendly Day Trip Plan (Wed, 30 Dec 2026) 🌴",
    "",
    "• 9:30 AM — Leave Pasir Panjang, PD",
    "• 10:30 AM – 1:15 PM — #16 Bayou Lagoon Water Park (Bukit Katil)",
    "• 1:40 PM – 3:00 PM — 100% Halal Lunch + Zohor (1:16 PM, The Shore Surau L3)",
    "• 3:00 PM – 4:55 PM — #9 The Shore Oceanarium (L2) + Asar (4:39 PM)",
    "• 5:05 PM – 6:15 PM — #7 Glowing Beca @ Dutch Square (ZBK OFF Wed — drop Mom right at square!)",
    "• 6:40 PM – 8:30 PM — #29 Ikan Bakar Parameswara Umbai + Sunset & Maghrib (7:15 PM)",
    "• 8:30 PM — Drive back → Home ~9:50 PM",
    "",
    `Full interactive map, GPS links, budget & packing list: ${shareUrl}`
  ].join("\n");

  document.getElementById("wa-share-btn").href = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

  document.getElementById("copy-link-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Itinerary link copied!");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Itinerary link copied!");
    }
  });

  document.getElementById("print-btn").addEventListener("click", () => window.print());

  // Init
  loadPackState();
  renderBudget();
  renderPacking();
  initMap();
})();
