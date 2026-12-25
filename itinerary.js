(() => {
  const ASSET_VERSION = "20261225b";
  const RAW_PHOTO_BASE = "https://raw.githubusercontent.com/asyraf74sa-ui/melaka-holiday-guide/main/photos";
  const PACK_STORAGE_KEY = "melaka_trip_pack_30dec2026_v1";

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
      time: "1:40 PM – 4:55 PM · Melaka Town",
      coords: [2.2027, 102.2499],
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=The+Shore+Oceanarium+Melaka&travelmode=driving",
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
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=Dutch+Square+Stadthuys+Melaka&travelmode=driving",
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
      mapsUrl: "https://www.google.com/maps/dir/?api=1&destination=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&travelmode=driving",
      wazeUrl: "https://waze.com/ul?ll=2.1571,102.3363&navigate=yes",
      desc: "Flat seafront hall, close parking, sunset ~7:10 PM, Maghrib surau & charcoal-grilled seafood!"
    }
  ];

  // Live user location state (populated when user clicks "Use My Current Location" or via ?lat=..&lng=..)
  let userLocation = null; // { lat, lng, label }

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
    // Average ~58 km/h for mixed trunk/highway Malaysia drive (or ~40 km/h if short city hop)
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
    let leg1Note = "Google Maps & Waze route directly from your device's live GPS location (aim to arrive 10:30 AM!).";
    let leg1Maps = "https://www.google.com/maps/dir/?api=1&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving";

    let leg5Stats = "Back to Your GPS";
    let leg5Badge = "Leg 5 · 8:30 PM";
    let leg5Route = "Medan Ikan Bakar Umbai → Back Home / Your Location";
    let leg5Note = "Tap 'Use My Current Location' above to lock your exact return pin, or tap Home in Google Maps / Waze.";
    let leg5Maps = "https://www.google.com/maps/dir/?api=1&origin=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&travelmode=driving";
    let leg5Waze = "https://waze.com/ul";

    if (userLocation) {
      const ll = `${userLocation.lat.toFixed(5)},${userLocation.lng.toFixed(5)}`;
      const est1 = estimateRoad([userLocation.lat, userLocation.lng], MELAKA_STOPS[0].coords);
      const est5 = estimateRoad(MELAKA_STOPS[3].coords, [userLocation.lat, userLocation.lng]);
      // Round suggested departure down to nearest 5 min before 10:30 AM (630 min)
      const departMin = Math.floor((630 - est1.mins - 5) / 5) * 5;
      const homeMin = Math.ceil((1230 + est5.mins) / 5) * 5; // 8:30 PM = 1230 min

      leg1Stats = `~${est1.roadKm} km · ${formatDuration(est1.mins)}`;
      leg1Badge = `Leg 1 · Leave ~${formatClockFromMinutes(departMin)}`;
      leg1Route = `Your Current Location → Bayou Lagoon (Bukit Katil)`;
      leg1Note = `Leave around ${formatClockFromMinutes(departMin)} from your GPS location to arrive smoothly at 10:30 AM.`;
      leg1Maps = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ll)}&destination=Bayou+Lagoon+Water+Park+Melaka&travelmode=driving`;

      leg5Stats = `~${est5.roadKm} km · ${formatDuration(est5.mins)}`;
      leg5Badge = `Leg 5 · 8:30 PM → ~${formatClockFromMinutes(homeMin)}`;
      leg5Route = `Medan Ikan Bakar Umbai → Back to Your Location`;
      leg5Note = `Estimated arrival back around ${formatClockFromMinutes(homeMin)} (Isyak enters 8:30 PM).`;
      leg5Maps = `https://www.google.com/maps/dir/?api=1&origin=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&destination=${encodeURIComponent(ll)}&travelmode=driving`;
      leg5Waze = `https://waze.com/ul?ll=${ll}&navigate=yes`;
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
        badge: leg5Badge,
        stats: leg5Stats,
        route: leg5Route,
        note: leg5Note,
        maps: leg5Maps,
        waze: leg5Waze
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

    // Update timeline Leg 1 & Leg 5 + summary cards + SVG labels + Full Route button
    document.getElementById("tl-leg1-chip").textContent = `${legs[0].badge} (${legs[0].stats})`;
    document.getElementById("tl-leg1-route").textContent = legs[0].route;
    document.getElementById("tl-leg1-note").textContent = legs[0].note;
    document.getElementById("tl-leg1-gmaps").href = legs[0].maps;

    document.getElementById("tl-leg5-chip").textContent = `${legs[4].badge} (${legs[4].stats})`;
    document.getElementById("tl-leg5-route").textContent = legs[4].route;
    document.getElementById("tl-leg5-note").textContent = legs[4].note;
    document.getElementById("tl-leg5-gmaps").href = legs[4].maps;
    document.getElementById("tl-leg5-waze").href = legs[4].waze;

    if (userLocation) {
      const ll = `${userLocation.lat.toFixed(5)},${userLocation.lng.toFixed(5)}`;
      const est1 = estimateRoad([userLocation.lat, userLocation.lng], MELAKA_STOPS[0].coords);
      const est5 = estimateRoad(MELAKA_STOPS[3].coords, [userLocation.lat, userLocation.lng]);
      const totalKm = est1.roadKm + 24 + est5.roadKm;
      const totalMins = est1.mins + 55 + est5.mins;
      const departMin = Math.floor((630 - est1.mins - 5) / 5) * 5;
      const homeMin = Math.ceil((1230 + est5.mins) / 5) * 5;

      fullRouteGmapsEl.href = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(ll)}&destination=${encodeURIComponent(ll)}&waypoints=Bayou+Lagoon+Water+Park+Melaka|The+Shore+Shopping+Gallery+Melaka|Dutch+Square+Stadthuys+Melaka|Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&travelmode=driving`;
      fullRouteGmapsEl.textContent = "Open Full Round-Trip Loop in Google Maps ↗";

      locationStatusEl.innerHTML = `<strong>GPS Locked:</strong> Starting from your current location (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}) · Est. <strong>~${est1.roadKm} km (${formatDuration(est1.mins)})</strong> to Stop 1 — leave around <strong>${formatClockFromMinutes(departMin)}</strong>!`;
      btnLocateEl.classList.add("located");
      btnLocateEl.textContent = "📍 Update My Location";

      document.getElementById("summary-hours").innerHTML = `Wed, 30 Dec 2026<br>Leave ~${formatClockFromMinutes(departMin)} · Home ~${formatClockFromMinutes(homeMin)}`;
      document.getElementById("summary-driving").textContent = `~${totalKm} km (${formatDuration(totalMins)}) round-trip from your location`;

      const svgLeg1 = document.getElementById("svg-leg1-label");
      const svgLeg5 = document.getElementById("svg-leg5-label");
      const svgSub = document.getElementById("svg-start-sub");
      if (svgLeg1) svgLeg1.textContent = `Leg 1: ~${est1.roadKm} km (${formatDuration(est1.mins)})`;
      if (svgLeg5) svgLeg5.textContent = `Leg 5 Home: ~${est5.roadKm} km (${formatDuration(est5.mins)})`;
      if (svgSub) svgSub.textContent = `Leave ~${formatClockFromMinutes(departMin)} · Home ~${formatClockFromMinutes(homeMin)}`;
    } else {
      // Omit `origin` so Google Maps natively defaults to the device's live Current Location
      fullRouteGmapsEl.href = "https://www.google.com/maps/dir/?api=1&destination=Restoran+Ikan+Bakar+Parameswara+Umbai+Melaka&waypoints=Bayou+Lagoon+Water+Park+Melaka|The+Shore+Shopping+Gallery+Melaka|Dutch+Square+Stadthuys+Melaka&travelmode=driving";
    }
  }

  // --- Interactive Map (Leaflet + Seamless SVG Route Diagram Toggle/Fallback) ---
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
    if (userLocation) {
      outboundCoords.push([userLocation.lat, userLocation.lng]);
    }
    MELAKA_STOPS.forEach((s) => outboundCoords.push(s.coords));

    // Outbound driving path
    L.polyline(outboundCoords, {
      color: "#b6432d",
      weight: 4,
      opacity: 0.9
    }).addTo(routeLayerGroup);

    // Dashed return line from Umbai back to user's location if GPS is set
    if (userLocation) {
      const umbai = MELAKA_STOPS[3].coords;
      const start = [userLocation.lat, userLocation.lng];
      const midLat = (umbai[0] + start[0]) / 2 + 0.04;
      const midLng = (umbai[1] + start[1]) / 2;
      L.polyline([umbai, [midLat, midLng], start], {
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

    // 4 Melaka stops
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

    leafletMap.fitBounds(L.latLngBounds(outboundCoords), { padding: [38, 38] });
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
        if (!isAuto) {
          showToast("Route map updated from your current location!");
        }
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

  // If permission was already granted previously, auto-plot user's current location seamlessly!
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
      const targetId = { stop1: "stop-1", stop2: "stop-2", stop3: "stop-3", stop4: "stop-4" }[key];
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
      leafletMap.fitBounds(L.latLngBounds(coords), { padding: [38, 38] });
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
        <td>Est. petrol (~RM30) + The Shore / town parking (~RM10)</td>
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
    "• 10:30 AM – 1:15 PM — #16 Bayou Lagoon Water Park (Bukit Katil)",
    "• 1:40 PM – 3:00 PM — 100% Halal Lunch + Zohor (1:16 PM, The Shore Surau L3)",
    "• 3:00 PM – 4:55 PM — #9 The Shore Oceanarium (L2) + Asar (4:39 PM)",
    "• 5:05 PM – 6:15 PM — #7 Glowing Beca @ Dutch Square (ZBK OFF Wed — drop Mom right at square!)",
    "• 6:40 PM – 8:30 PM — #29 Ikan Bakar Parameswara Umbai + Sunset & Maghrib (7:15 PM)",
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
