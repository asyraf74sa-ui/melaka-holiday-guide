(() => {
  const ASSET_VERSION = "20261225c";
  const RAW_PHOTO_BASE = "https://raw.githubusercontent.com/asyraf74sa-ui/melaka-holiday-guide/main/photos";
  const PACK_STORAGE_KEY = "melaka_trip_pack_30dec2026_2stop";

  const MELAKA_STOPS = [
    {
      key: "stop1",
      label: "1. Bayou Lagoon",
      pinText: "1",
      name: "Bayou Lagoon Water Park (#16)",
      time: "10:30 AM – 1:15 PM · Bukit Katil",
      coords: [2.2422, 102.3056],
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving",
      wazeUrl: "https://waze.com/ul?ll=2.2422,102.3056&navigate=yes",
      desc: "Compact flat waterpark with shaded poolside seating ~10 steps from slides."
    },
    {
      key: "stop2",
      label: "2. The Shore",
      pinText: "2",
      name: "The Shore Lunch + Oceanarium (#9)",
      time: "1:40 PM – 5:15 PM · Melaka Town",
      coords: [2.2027, 102.2499],
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=The+Shore+Oceanarium+Melaka&travelmode=driving",
      wazeUrl: "https://waze.com/ul?ll=2.2027,102.2499&navigate=yes",
      desc: "Covered carpark (L4–L6) → Lift to L3 Surau (Zohor & Asar), GF Halal Lunch & L2 Oceanarium."
    }
  ];

  let userLocation = null; // { lat, lng }

  const PACK_GROUPS = [
    {
      title: "IDs, Payment & Phone",
      items: [
        { id: "mykad", text: "MyKad & sister's MyKid (for child / senior 60+ ticket rates)" },
        { id: "pay", text: "TNG / QR Pay + a little cash for lockers & drinks" },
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
      title: "Solat & Car Extras",
      items: [
        { id: "telekung", text: "Compact telekung & travel sejadah in the car" },
        { id: "water", text: "Bottled drinking water, wet wipes & light car snacks" },
        { id: "socks", text: "Optional grip socks (just in case rain sends you to Wonderpark L2!)" }
      ]
    }
  ];

  // --- Helpers ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function haversineKm(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b[0] - a[0]);
    const dLng = toRad(b[1] - a[1]);
    const lat1 = toRad(a[0]);
    const lat2 = toRad(b[0]);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function estimateRoad(fromCoords, toCoords) {
    const straight = haversineKm(fromCoords, toCoords);
    const roadKm = Math.max(2, Math.round(straight * 1.32));
    const speed = roadKm < 20 ? 38 : 60;
    const mins = Math.max(8, Math.round((roadKm / speed) * 60));
    return { roadKm, mins };
  }

  function formatDuration(mins) {
    if (mins < 60) return `~${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem === 0 ? `~${hrs} hr` : `~${hrs} hr ${rem} min`;
  }

  function formatClockFromMinutes(totalMins) {
    const wrapped = ((totalMins % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const period = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
  }

  // --- Image fallback handler ---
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

  // --- Dynamic Legs & Links ---
  const legsGridEl = document.getElementById("legs-grid");
  const fullRouteGmapsEl = document.getElementById("full-route-gmaps");
  const locationStatusEl = document.getElementById("location-status");
  const btnLocateEl = document.getElementById("btn-locate");

  function buildLegsData() {
    let leg1Stats = "Auto via GPS";
    let leg1Badge = "Leg 1 · Morning";
    let leg1Route = "Your Current Location → Bayou Lagoon (Bukit Katil)";
    let leg1Note = "Google Maps & Waze route directly from your phone's live GPS location (aim to arrive ~10:30 AM!).";
    let leg1Maps = "https://www.google.com/maps/dir/?api=1&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving";

    let leg3Stats = "Back to Your GPS";
    let leg3Badge = "Leg 3 · ~5:15 PM";
    let leg3Route = "The Shore Shopping Gallery → Back Home / Your Location";
    let leg3Note = "Leave before dark & evening jam! Tap 'Use My Current Location' above to lock your exact return pin & ETA.";
    let leg3Maps = "https://www.google.com/maps/dir/?api=1&origin=The+Shore+Shopping+Gallery+Melaka&travelmode=driving";
    let leg3Waze = "https://waze.com/ul";

    if (userLocation) {
      const ll = `${userLocation.lat.toFixed(5)},${userLocation.lng.toFixed(5)}`;
      const est1 = estimateRoad([userLocation.lat, userLocation.lng], MELAKA_STOPS[0].coords);
      const est3 = estimateRoad(MELAKA_STOPS[1].coords, [userLocation.lat, userLocation.lng]);
      const departMin = Math.floor((630 - est1.mins - 5) / 5) * 5; // arrive 10:30 AM (630m)
      const homeMin = Math.ceil((1035 + est3.mins) / 5) * 5; // leave 5:15 PM (1035m)

      leg1Stats = `~${est1.roadKm} km · ${formatDuration(est1.mins)}`;
      leg1Badge = `Leg 1 · Leave ~${formatClockFromMinutes(departMin)}`;
      leg1Route = "Your Current Location → Bayou Lagoon (Bukit Katil)";
      leg1Note = `Leave around ${formatClockFromMinutes(departMin)} from your GPS location to arrive smoothly at 10:30 AM.`;
      leg1Maps = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ll)}&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving`;

      leg3Stats = `~${est3.roadKm} km · ${formatDuration(est3.mins)}`;
      leg3Badge = `Leg 3 · 5:15 PM → ~${formatClockFromMinutes(homeMin)}`;
      leg3Route = "The Shore Shopping Gallery → Back to Your Location";
      leg3Note = `Estimated arrival home around ${formatClockFromMinutes(homeMin)} — comfortably before dark!`;
      leg3Maps = `https://www.google.com/maps/dir/?api=1&origin=The+Shore+Shopping+Gallery+Melaka&destination=${encodeURIComponent(ll)}&travelmode=driving`;
      leg3Waze = `https://waze.com/ul?ll=${ll}&navigate=yes`;
    }

    return [
      {
        badge: leg1Badge,
        stats: leg1Stats,
        route: leg1Route,
        note: leg1Note,
        maps: leg1Maps,
        waze: "https://waze.com/ul?ll=2.2422,102.3056&navigate=yes"
      },
      {
        badge: "Leg 2 · 1:15 PM",
        stats: "~10 km · 20–25 min",
        route: "Bayou Lagoon → The Shore Shopping Gallery",
        note: "Your ONLY hop inside Melaka! Park once on covered Levels 4–6 for Lunch, Zohor, Oceanarium & Asar.",
        maps: "https://www.google.com/maps/dir/?api=1&origin=Bayou+Lagoon+Water+Park+Melaka&destination=The+Shore+Shopping+Gallery+Melaka&travelmode=driving",
        waze: "https://waze.com/ul?ll=2.2027,102.2499&navigate=yes"
      },
      {
        badge: leg3Badge,
        stats: leg3Stats,
        route: leg3Route,
        note: leg3Note,
        maps: leg3Maps,
        waze: leg3Waze
      }
    ];
  }

  function renderLegsAndLocationUI() {
    const legs = buildLegsData();
    legsGridEl.innerHTML = legs
      .map(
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
      )
      .join("");

    document.getElementById("tl-leg1-chip").textContent = `${legs[0].badge} (${legs[0].stats})`;
    document.getElementById("tl-leg1-route").textContent = legs[0].route;
    document.getElementById("tl-leg1-note").textContent = legs[0].note;
    document.getElementById("tl-leg1-gmaps").href = legs[0].maps;

    document.getElementById("tl-leg3-chip").textContent = `${legs[2].badge} (${legs[2].stats})`;
    document.getElementById("tl-leg3-route").textContent = legs[2].route;
    document.getElementById("tl-leg3-note").textContent = legs[2].note;
    document.getElementById("tl-leg3-gmaps").href = legs[2].maps;
    document.getElementById("tl-leg3-waze").href = legs[2].waze;

    if (userLocation) {
      const ll = `${userLocation.lat.toFixed(5)},${userLocation.lng.toFixed(5)}`;
      const est1 = estimateRoad([userLocation.lat, userLocation.lng], MELAKA_STOPS[0].coords);
      const est3 = estimateRoad(MELAKA_STOPS[1].coords, [userLocation.lat, userLocation.lng]);
      const totalKm = est1.roadKm + 10 + est3.roadKm;
      const totalMins = est1.mins + 22 + est3.mins;
      const departMin = Math.floor((630 - est1.mins - 5) / 5) * 5;
      const homeMin = Math.ceil((1035 + est3.mins) / 5) * 5;

      fullRouteGmapsEl.href = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ll)}&destination=${encodeURIComponent(ll)}&waypoints=Bayou+Lagoon+Water+Park+Melaka|The+Shore+Shopping+Gallery+Melaka&travelmode=driving`;
      fullRouteGmapsEl.textContent = "Open Full 2-Stop Round-Trip in Google Maps ↗";

      locationStatusEl.innerHTML = `<strong>GPS Locked:</strong> Starting from your location (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}) · Est. <strong>~${est1.roadKm} km (${formatDuration(est1.mins)})</strong> to Stop 1 — leave around <strong>${formatClockFromMinutes(departMin)}</strong>, back home ~<strong>${formatClockFromMinutes(homeMin)}</strong>!`;
      btnLocateEl.classList.add("located");
      btnLocateEl.textContent = "📍 Update My Location";

      document.getElementById("summary-hours").innerHTML = `Wed, 30 Dec 2026<br>Leave ~${formatClockFromMinutes(departMin)} · Home ~${formatClockFromMinutes(homeMin)}`;
      document.getElementById("summary-driving").textContent = `~${totalKm} km (${formatDuration(totalMins)}) round-trip (only 10 km inside Melaka!)`;

      const svgLeg1 = document.getElementById("svg-leg1-label");
      const svgLeg3 = document.getElementById("svg-leg3-label");
      const svgSub = document.getElementById("svg-start-sub");
      if (svgLeg1) svgLeg1.textContent = `Leg 1: ~${est1.roadKm} km (${formatDuration(est1.mins)})`;
      if (svgLeg3) svgLeg3.textContent = `Leg 3 Home: ~${est3.roadKm} km (${formatDuration(est3.mins)})`;
      if (svgSub) svgSub.textContent = `Leave ~${formatClockFromMinutes(departMin)} · Home ~${formatClockFromMinutes(homeMin)}`;
    } else {
      fullRouteGmapsEl.href = "https://www.google.com/maps/dir/?api=1&destination=The+Shore+Shopping+Gallery+Melaka&waypoints=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving";
    }
  }

  // --- Interactive Map ---
  const mapEl = document.getElementById("leaflet-map");
  const schematicEl = document.getElementById("schematic-wrap");
  const btnModeLive = document.getElementById("btn-mode-live");
  const btnModeDiagram = document.getElementById("btn-mode-diagram");
  const focusStripEl = document.getElementById("map-focus-strip");

  let leafletMap = null;
  let routeLayerGroup = null;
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

  function renderFocusPills() {
    const pills = [
      `<button type="button" class="focus-pill active" data-focus="all">Full Route</button>`
    ];
    if (userLocation) {
      pills.push(`<button type="button" class="focus-pill" data-focus="user">My Location</button>`);
    }
    MELAKA_STOPS.forEach((s) => {
      pills.push(`<button type="button" class="focus-pill" data-focus="${s.key}">${s.label}</button>`);
    });
    focusStripEl.innerHTML = pills.join("");
  }

  function redrawMapLayers() {
    if (!leafletMap || !routeLayerGroup) return;
    routeLayerGroup.clearLayers();
    Object.keys(markersByKey).forEach((k) => delete markersByKey[k]);

    const outboundCoords = [];
    if (userLocation) outboundCoords.push([userLocation.lat, userLocation.lng]);
    MELAKA_STOPS.forEach((s) => outboundCoords.push(s.coords));

    L.polyline(outboundCoords, {
      color: "#b6432d",
      weight: 4,
      opacity: 0.9
    }).addTo(routeLayerGroup);

    if (userLocation) {
      const shore = MELAKA_STOPS[1].coords;
      const start = [userLocation.lat, userLocation.lng];
      const midLat = (shore[0] + start[0]) / 2 + 0.035;
      const midLng = (shore[1] + start[1]) / 2;
      L.polyline([shore, [midLat, midLng], start], {
        color: "#0e5a58",
        weight: 3,
        opacity: 0.55,
        dashArray: "7 7"
      }).addTo(routeLayerGroup);

      const userIcon = L.divIcon({
        className: "",
        html: `<div class="pin-marker start-pin"><span>YOU</span></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -30]
      });
      const userMarker = L.marker(start, { icon: userIcon }).addTo(routeLayerGroup);
      userMarker.bindPopup(`
        <div class="popup-title">Your Current Location</div>
        <div class="popup-time">Trip Starting &amp; Return Point</div>
        <div style="font-size:0.8rem;color:#4e5958;">GPS: ${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}</div>
      `);
      markersByKey.user = userMarker;
    }

    MELAKA_STOPS.forEach((stop) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="pin-marker"><span>${stop.pinText}</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -30]
      });
      const marker = L.marker(stop.coords, { icon }).addTo(routeLayerGroup);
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

    leafletMap.fitBounds(L.latLngBounds(outboundCoords), { padding: [44, 44] });
    renderFocusPills();
  }

  function initMap() {
    renderFocusPills();
    if (typeof window.L === "undefined") {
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
        setMapMode("diagram");
      }
    });
    tileLayer.addTo(leafletMap);

    routeLayerGroup = L.layerGroup().addTo(leafletMap);
    redrawMapLayers();
  }

  // --- Geolocation Handler ---
  function requestCurrentLocation(isAuto = false) {
    if (!navigator.geolocation) {
      if (!isAuto) showToast("Browser GPS unavailable — Google Maps links still auto-use your phone's GPS!");
      return;
    }
    if (!isAuto) {
      btnLocateEl.textContent = "Locating...";
      btnLocateEl.disabled = true;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        btnLocateEl.disabled = false;
        renderLegsAndLocationUI();
        redrawMapLayers();
        if (!isAuto) showToast("2-stop route map updated from your current location!");
      },
      (err) => {
        btnLocateEl.disabled = false;
        btnLocateEl.textContent = "📍 Use My Current Location";
        if (!isAuto) {
          const msg =
            err.code === 1
              ? "Location permission blocked — Google Maps & Waze buttons still route from your live phone GPS!"
              : "Couldn't get GPS fix right now — tap Google Maps or Waze below for live GPS routing!";
          showToast(msg);
        }
      },
      { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 }
    );
  }

  btnLocateEl.addEventListener("click", () => requestCurrentLocation(false));

  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions
      .query({ name: "geolocation" })
      .then((res) => {
        if (res.state === "granted") requestCurrentLocation(true);
      })
      .catch(() => {});
  }

  focusStripEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".focus-pill");
    if (!btn) return;
    focusStripEl.querySelectorAll(".focus-pill").forEach((el) => el.classList.remove("active"));
    btn.classList.add("active");
    const key = btn.dataset.focus;

    if (!leafletMap) {
      const targetId = { stop1: "stop-1", stop2: "stop-2" }[key];
      if (targetId) document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (mapEl.classList.contains("leaflet-map-hidden")) {
      setMapMode("live");
    }

    if (key === "all") {
      leafletMap.closePopup();
      const coords = [];
      if (userLocation) coords.push([userLocation.lat, userLocation.lng]);
      MELAKA_STOPS.forEach((s) => coords.push(s.coords));
      leafletMap.fitBounds(L.latLngBounds(coords), { padding: [44, 44] });
      return;
    }

    if (key === "user" && userLocation && markersByKey.user) {
      leafletMap.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 0.65 });
      markersByKey.user.openPopup();
      return;
    }

    const stop = MELAKA_STOPS.find((s) => s.key === key);
    if (stop && markersByKey[key]) {
      leafletMap.flyTo(stop.coords, 14, { duration: 0.65 });
      markersByKey[key].openPopup();
    }
  });

  btnModeLive.addEventListener("click", () => setMapMode("live"));
  btnModeDiagram.addEventListener("click", () => setMapMode("diagram"));

  // --- Interactive Budget Calculator ---
  const counts = { adults: 2, kids: 1, seniors: 0 };
  const budgetRowsEl = document.getElementById("budget-rows");

  function renderBudget() {
    document.getElementById("val-adults").textContent = counts.adults;
    document.getElementById("val-kids").textContent = counts.kids;
    document.getElementById("val-seniors").textContent = counts.seniors;

    const totalPax = counts.adults + counts.kids + counts.seniors;
    const bayou = counts.adults * 32 + counts.kids * 24 + counts.seniors * 17;
    const oceanarium = counts.adults * 40 + counts.kids * 30 + counts.seniors * 30;
    const lunchLow = (counts.adults + counts.seniors) * 22 + counts.kids * 15;
    const lunchHigh = (counts.adults + counts.seniors) * 35 + counts.kids * 22;
    const teaLow = totalPax * 8;
    const teaHigh = totalPax * 14;
    const transport = totalPax > 0 ? 35 : 0;

    const totalLow = bayou + oceanarium + lunchLow + teaLow + transport;
    const totalHigh = bayou + oceanarium + lunchHigh + teaHigh + transport;

    budgetRowsEl.innerHTML = `
      <tr>
        <td><strong>Bayou Lagoon Water Park (#16)</strong></td>
        <td>RM32 Adult · RM24 Child · RM17 Senior (Dec 30 Holiday)</td>
        <td>RM ${bayou}</td>
      </tr>
      <tr>
        <td><strong>The Shore Oceanarium (#9)</strong></td>
        <td>RM40 Adult · RM30 Child · RM30 Senior (incl. 3D movie)</td>
        <td>RM ${oceanarium}</td>
      </tr>
      <tr>
        <td><strong>100% Halal Lunch &amp; Drinks</strong></td>
        <td>Est. ~RM22–35/adult · RM15–22/child</td>
        <td>RM ${lunchLow} – ${lunchHigh}</td>
      </tr>
      <tr>
        <td><strong>Optional Tea / Drive-Thru Cendol</strong></td>
        <td>Est. ~RM8–14 / pax</td>
        <td>RM ${teaLow} – ${teaHigh}</td>
      </tr>
      <tr>
        <td><strong>Petrol &amp; Mall Parking</strong></td>
        <td>Est. petrol + The Shore covered parking</td>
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
      counts[key] = Math.max(0, Math.min(12, counts[key] + delta));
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
    "Melaka Chill 2-Stop Day Trip Plan (Wed, 30 Dec 2026) 🌴",
    "",
    "• 10:30 AM – 1:15 PM — #16 Bayou Lagoon Water Park (Bukit Katil · Shaded poolside seats for Mom)",
    "• 1:40 PM – 3:00 PM — 100% Halal Lunch + Zohor (1:16 PM, The Shore Surau L3)",
    "• 3:00 PM – 4:40 PM — #9 The Shore Oceanarium (L2 · Direct lift & seated 3D movie)",
    "• 4:40 PM – 5:15 PM — Asar (4:39 PM, L3 Surau) + Optional Drive-Thru Cendol → Head home before dark!",
    "",
    `Live map (starts from your current location), GPS links, budget & packing list: ${shareUrl}`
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
  renderLegsAndLocationUI();
  renderBudget();
  renderPacking();
  initMap();
})();
