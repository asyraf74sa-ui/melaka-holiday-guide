(() => {
  const STORAGE_KEY = "melaka_holiday_picks_v2_knee";
  const ASSET_VERSION = "20261223c";
  const RAW_PHOTO_BASE = "https://raw.githubusercontent.com/asyraf74sa-ui/melaka-holiday-guide/main/photos";

  const state = {
    category: "all",
    zone: "all",
    search: "",
    rideOnly: false,
    indoorOnly: false,
    freeOnly: false,
    shortDriveOnly: false,
    pickedOnly: false,
    picks: new Set()
  };

  // DOM refs
  const zoneStripEl = document.getElementById("zone-strip");
  const categoryTabsEl = document.getElementById("category-tabs");
  const searchInputEl = document.getElementById("search-input");
  const searchClearEl = document.getElementById("search-clear");
  const chipRideEl = document.getElementById("chip-ride");
  const chipIndoorEl = document.getElementById("chip-indoor");
  const chipFreeEl = document.getElementById("chip-free");
  const chipShortEl = document.getElementById("chip-short");
  const chipPickedEl = document.getElementById("chip-picked");
  const resultsCountEl = document.getElementById("results-count");
  const resetFiltersBtn = document.getElementById("reset-filters");
  const catalogRootEl = document.getElementById("catalog-root");
  const shortlistBarEl = document.getElementById("shortlist-bar");
  const shortlistCountEl = document.getElementById("shortlist-count");
  const shortlistZonesEl = document.getElementById("shortlist-zones");
  const openModalBtn = document.getElementById("open-shortlist-btn");
  const modalBackdropEl = document.getElementById("shortlist-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalBodyEl = document.getElementById("modal-body");
  const waShareLinkEl = document.getElementById("wa-share-link");
  const copyListBtn = document.getElementById("copy-list-btn");
  const clearPicksBtn = document.getElementById("clear-picks-btn");
  const toastEl = document.getElementById("toast");

  function photoUrl(slug) {
    return `./photos/${slug}.jpg?v=${ASSET_VERSION}`;
  }

  function preloadAllPhotos() {
    SPOTS.forEach((spot) => {
      const img = new Image();
      img.decoding = "async";
      img.src = photoUrl(spot.slug);
    });
  }

  function loadInitialPicks() {
    // 1. Check URL hash (#picks=1,5,8,25) first so shared links restore Mom's/user's picks
    const hashMatch = window.location.hash.match(/picks=([0-9,]+)/);
    if (hashMatch && hashMatch[1]) {
      hashMatch[1].split(",").forEach((raw) => {
        const id = parseInt(raw, 10);
        if (SPOTS.some((s) => s.id === id)) state.picks.add(id);
      });
      savePicksToStorage();
      return;
    }
    // 2. Fall back to localStorage
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) {
        saved.forEach((id) => {
          if (SPOTS.some((s) => s.id === id)) state.picks.add(id);
        });
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function savePicksToStorage() {
    const arr = Array.from(state.picks).sort((a, b) => a - b);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (_) {
      // ignore
    }
    if (arr.length > 0) {
      history.replaceState(null, "", `#picks=${arr.join(",")}`);
    } else if (window.location.hash.startsWith("#picks=")) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function renderZoneStrip() {
    zoneStripEl.innerHTML = ZONES.map((z) => {
      const active = state.zone === z.key ? " active" : "";
      return `
        <button type="button" class="zone-btn${active}" data-zone="${z.key}" id="zone-btn-${z.key}">
          <span class="zone-name">${z.name}</span>
          <span class="zone-time">${z.time}</span>
        </button>
      `;
    }).join("");
  }

  function renderCategoryTabs() {
    categoryTabsEl.innerHTML = CATEGORIES.map((c) => {
      const active = state.category === c.key ? " active" : "";
      return `
        <button type="button" class="cat-tab${active}" data-cat="${c.key}" id="cat-tab-${c.key}">
          ${c.label}
        </button>
      `;
    }).join("");
  }

  function getFilteredSpots() {
    const q = state.search.trim().toLowerCase();
    return SPOTS.filter((spot) => {
      if (state.category !== "all" && spot.category !== state.category) return false;
      if (state.zone !== "all" && spot.zoneKey !== state.zone) return false;
      if (state.rideOnly && !spot.hasOnSiteRide) return false;
      if (state.indoorOnly && !spot.isIndoor) return false;
      if (state.freeOnly && !spot.isFree) return false;
      if (state.shortDriveOnly && spot.driveMin > 35) return false;
      if (state.pickedOnly && !state.picks.has(spot.id)) return false;
      if (q) {
        const hay = `${spot.id} #${spot.id} ${spot.name} ${spot.zone} ${spot.transportBadge} ${spot.mobilityNote} ${spot.whatToDo} ${spot.momTips} ${spot.price} ${spot.setting}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function cardBadgeClass(spot) {
    if (spot.hasOnSiteRide) return "card-badge ride";
    if (spot.category === "halal-food") return "card-badge halal";
    if (spot.isIndoor) return "card-badge indoor";
    return "card-badge";
  }

  function renderCard(spot) {
    const isPicked = state.picks.has(spot.id);
    const alertHtml = spot.alert
      ? `<p class="card-alert"><strong>Heads-up:</strong> ${spot.alert}</p>`
      : "";

    const mobilityLabel = spot.hasOnSiteRide
      ? "On-site transport for Mom:"
      : "How Mom gets around:";

    return `
      <article class="spot-card${isPicked ? " picked" : ""}" data-id="${spot.id}" id="spot-card-${spot.id}">
        <div class="card-media">
          <img src="${photoUrl(spot.slug)}" alt="${spot.name}" data-slug="${spot.slug}" data-retry="0" loading="eager" decoding="async" width="720" height="420">
          <span class="card-num">#${spot.id}</span>
          <span class="${cardBadgeClass(spot)}">${spot.transportBadge}</span>
        </div>
        <div class="card-body">
          <div class="card-zone">${spot.zone} · ${spot.driveLabel} from Pasir Panjang</div>
          <h3 class="card-title">${spot.name}</h3>

          <div class="card-mobility${spot.hasOnSiteRide ? " is-ride" : ""}">
            <strong>${mobilityLabel}</strong> ${spot.mobilityNote}
          </div>

          <div class="card-meta-grid">
            <div class="meta-item">
              <span class="meta-item-label">Wed Hours</span>
              <span class="meta-item-val">${spot.hours}</span>
            </div>
            <div class="meta-item">
              <span class="meta-item-label">Est. Time</span>
              <span class="meta-item-val">${spot.duration}</span>
            </div>
            <div class="meta-item full">
              <span class="meta-item-label">Price (MyKad / Local)</span>
              <span class="meta-item-val">${spot.price}</span>
            </div>
          </div>

          <p class="card-desc"><strong>What adik will do:</strong> ${spot.whatToDo}</p>
          <p class="card-tip"><strong>Practical tip:</strong> ${spot.momTips}</p>
          ${alertHtml}

          <div class="card-actions">
            <button type="button" class="btn-pick${isPicked ? " picked" : ""}" data-pick-id="${spot.id}" id="pick-btn-${spot.id}">
              ${isPicked ? "Picked ✓" : "+ Pick This"}
            </button>
            <a class="btn-map" href="${spot.mapsUrl}" target="_blank" rel="noopener noreferrer">
              Google Maps ↗
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const filtered = getFilteredSpots();
    const hasFilter =
      state.category !== "all" ||
      state.zone !== "all" ||
      state.search.trim() !== "" ||
      state.rideOnly ||
      state.indoorOnly ||
      state.freeOnly ||
      state.shortDriveOnly ||
      state.pickedOnly;

    resultsCountEl.textContent = `Showing ${filtered.length} of ${SPOTS.length} knee-friendly, Wednesday-open halal spots`;
    resetFiltersBtn.style.display = hasFilter ? "inline-block" : "none";

    if (filtered.length === 0) {
      catalogRootEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching spots found</h3>
          <p>Try clearing a filter or switching back to All Zones.</p>
          <button type="button" class="btn-secondary" id="empty-reset-btn">Show All ${SPOTS.length} Spots</button>
        </div>
      `;
      const btn = document.getElementById("empty-reset-btn");
      if (btn) btn.addEventListener("click", resetAllFilters);
      return;
    }

    const order = ["rides", "seated-lift", "short-flat", "halal-food"];
    const groupedHtml = order
      .map((catKey) => {
        const items = filtered.filter((s) => s.category === catKey);
        if (items.length === 0) return "";
        return `
          <section class="category-group" id="section-${catKey}">
            <div class="category-heading">
              <h2>${CATEGORY_TITLES[catKey]}</h2>
              <span class="category-count">${items.length} ${items.length === 1 ? "spot" : "spots"}</span>
            </div>
            <div class="cards-grid">
              ${items.map(renderCard).join("")}
            </div>
          </section>
        `;
      })
      .join("");

    catalogRootEl.innerHTML = groupedHtml;
  }

  function updateToggleChips() {
    chipRideEl.classList.toggle("active", state.rideOnly);
    chipIndoorEl.classList.toggle("active", state.indoorOnly);
    chipFreeEl.classList.toggle("active", state.freeOnly);
    chipShortEl.classList.toggle("active", state.shortDriveOnly);
    chipPickedEl.classList.toggle("active", state.pickedOnly);
    chipPickedEl.textContent = state.picks.size > 0 ? `Picked (${state.picks.size})` : "Picked (0)";
    searchClearEl.classList.toggle("visible", state.search.length > 0);
  }

  function getPickedSpots() {
    return Array.from(state.picks)
      .sort((a, b) => a - b)
      .map((id) => SPOTS.find((s) => s.id === id))
      .filter(Boolean);
  }

  function buildShareText(picked) {
    const shareUrl = window.location.href;
    const lines = [
      "Melaka Knee-Friendly Holiday Picks (Wed, 30 Dec 2026):",
      ""
    ];
    picked.forEach((s) => {
      lines.push(`• #${s.id} ${s.name} [${s.transportBadge}] (${s.zone}, ${s.driveLabel})`);
    });
    lines.push("");
    lines.push(`View picked visual guide: ${shareUrl}`);
    return lines.join("\n");
  }

  function updateShortlistBar() {
    const picked = getPickedSpots();
    if (picked.length === 0) {
      shortlistBarEl.classList.remove("visible");
      return;
    }
    const zoneNames = Array.from(
      new Set(
        picked.map((s) => {
          const z = ZONES.find((item) => item.key === s.zoneKey);
          return z ? z.name.split(" / ")[0] : s.zone;
        })
      )
    );
    shortlistCountEl.textContent = `${picked.length} ${picked.length === 1 ? "spot" : "spots"} picked`;
    shortlistZonesEl.textContent = `Zones: ${zoneNames.join(" · ")}`;
    shortlistBarEl.classList.add("visible");
  }

  function renderModal() {
    const picked = getPickedSpots();
    if (picked.length === 0) {
      closeModal();
      return;
    }

    const activityCount = picked.filter((s) => s.category !== "halal-food").length;
    const anchorCount = picked.filter((s) => s.isAnchor).length;
    const uniqueZones = new Set(picked.map((s) => s.zoneKey)).size;

    let pacingMsg = "Nice gentle knee-friendly pace for a 10:30 AM – 8:00 PM day trip!";
    let isWarn = false;
    if (anchorCount >= 2 || activityCount >= 5) {
      pacingMsg =
        "Heads-up: That's quite packed for a relaxed knee-friendly day trip. Consider keeping 1 big ride anchor + 1–2 seated/flat stops + makan so Mom stays fresh!";
      isWarn = true;
    } else if (uniqueZones >= 4) {
      pacingMsg =
        "Note: Your picks span " + uniqueZones + " different zones — we can group into 1–2 neighbouring zones so Mom spends less time sitting in the car.";
      isWarn = true;
    }

    modalBodyEl.innerHTML = `
      <div class="pacing-note${isWarn ? " warn" : ""}">${pacingMsg}</div>
      <ul class="picked-list">
        ${picked
          .map(
            (s) => `
          <li class="picked-row">
            <div class="picked-info">
              <strong>#${s.id} ${s.name}</strong>
              <span>${s.transportBadge} · ${s.zone} (${s.driveLabel}) · ${s.duration}</span>
            </div>
            <button type="button" class="btn-remove" data-remove-id="${s.id}">Remove</button>
          </li>
        `
          )
          .join("")}
      </ul>
    `;

    const shareText = buildShareText(picked);
    waShareLinkEl.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  function openModal() {
    renderModal();
    modalBackdropEl.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalBackdropEl.classList.remove("open");
    document.body.style.overflow = "";
  }

  function togglePick(id) {
    if (state.picks.has(id)) {
      state.picks.delete(id);
      showToast(`Removed #${id} from shortlist`);
    } else {
      state.picks.add(id);
      showToast(`Added #${id} to shortlist`);
    }
    savePicksToStorage();
    updateToggleChips();
    updateShortlistBar();

    if (state.pickedOnly) {
      renderCatalog();
    } else {
      const card = document.getElementById(`spot-card-${id}`);
      const btn = document.getElementById(`pick-btn-${id}`);
      const picked = state.picks.has(id);
      if (card) card.classList.toggle("picked", picked);
      if (btn) {
        btn.classList.toggle("picked", picked);
        btn.textContent = picked ? "Picked ✓" : "+ Pick This";
      }
    }

    if (modalBackdropEl.classList.contains("open")) {
      renderModal();
    }
  }

  function resetAllFilters() {
    state.category = "all";
    state.zone = "all";
    state.search = "";
    state.rideOnly = false;
    state.indoorOnly = false;
    state.freeOnly = false;
    state.shortDriveOnly = false;
    state.pickedOnly = false;
    searchInputEl.value = "";
    renderZoneStrip();
    renderCategoryTabs();
    updateToggleChips();
    renderCatalog();
  }

  // Event listeners
  zoneStripEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".zone-btn");
    if (!btn) return;
    state.zone = btn.dataset.zone;
    renderZoneStrip();
    renderCatalog();
  });

  categoryTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-tab");
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderCategoryTabs();
    renderCatalog();
  });

  searchInputEl.addEventListener("input", (e) => {
    state.search = e.target.value;
    updateToggleChips();
    renderCatalog();
  });

  searchClearEl.addEventListener("click", () => {
    state.search = "";
    searchInputEl.value = "";
    updateToggleChips();
    renderCatalog();
    searchInputEl.focus();
  });

  chipRideEl.addEventListener("click", () => {
    state.rideOnly = !state.rideOnly;
    updateToggleChips();
    renderCatalog();
  });

  chipIndoorEl.addEventListener("click", () => {
    state.indoorOnly = !state.indoorOnly;
    updateToggleChips();
    renderCatalog();
  });

  chipFreeEl.addEventListener("click", () => {
    state.freeOnly = !state.freeOnly;
    updateToggleChips();
    renderCatalog();
  });

  chipShortEl.addEventListener("click", () => {
    state.shortDriveOnly = !state.shortDriveOnly;
    updateToggleChips();
    renderCatalog();
  });

  chipPickedEl.addEventListener("click", () => {
    state.pickedOnly = !state.pickedOnly;
    updateToggleChips();
    renderCatalog();
  });

  resetFiltersBtn.addEventListener("click", resetAllFilters);

  catalogRootEl.addEventListener("click", (e) => {
    const pickBtn = e.target.closest("[data-pick-id]");
    if (!pickBtn) return;
    togglePick(parseInt(pickBtn.dataset.pickId, 10));
  });

  openModalBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  modalBackdropEl.addEventListener("click", (e) => {
    if (e.target === modalBackdropEl) closeModal();
  });

  modalBodyEl.addEventListener("click", (e) => {
    const remBtn = e.target.closest("[data-remove-id]");
    if (!remBtn) return;
    togglePick(parseInt(remBtn.dataset.removeId, 10));
  });

  copyListBtn.addEventListener("click", async () => {
    const text = buildShareText(getPickedSpots());
    try {
      await navigator.clipboard.writeText(text);
      showToast("Shortlist copied! Paste it in WhatsApp.");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Shortlist copied! Paste it in WhatsApp.");
    }
  });

  clearPicksBtn.addEventListener("click", () => {
    state.picks.clear();
    savePicksToStorage();
    updateToggleChips();
    updateShortlistBar();
    renderCatalog();
    closeModal();
    showToast("Shortlist cleared");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdropEl.classList.contains("open")) {
      closeModal();
    }
  });

  catalogRootEl.addEventListener(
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
      } else if (retry === 2) {
        img.dataset.retry = "3";
        img.src = `${RAW_PHOTO_BASE}/${slug}.jpg?t=${Date.now()}`;
      }
    },
    true
  );

  // Init
  loadInitialPicks();
  preloadAllPhotos();
  renderZoneStrip();
  renderCategoryTabs();
  updateToggleChips();
  updateShortlistBar();
  renderCatalog();
})();
