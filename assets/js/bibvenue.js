document.addEventListener("DOMContentLoaded", function () {
  const container = document.getElementById("venue-filters");
  const typeFilterContainer = document.getElementById("publication-type-filters");
  const workshopVenues = new Set(["RAW", "HCW", "EuroSec"]);
  const otherVenues = new Set(["DATE", "EUROCON", "RTSI", "JPDC", "Quantum", "QCE", "ICCD", "IISWC", "Springer", "RAW", "HCW", "EuroSec", "Other"]);
  const venueGroups = new Map(Array.from(otherVenues, (venue) => [venue, "Others"]));
  const getFilterVenue = (venue) =>
  venue.endsWith(" Poster") ? "Others" : venueGroups.get(venue) || venue;
  const venueAliases = new Map([["SIGMTERICS", "SIGMETRICS"]]);
  const publicationCategories = new Map([
    ["article", "journals"],
    ["book", "books"],
    ["booklet", "books"],
    ["conference", "conferences"],
    ["inbook", "books"],
    ["incollection", "books"],
    ["inproceedings", "conferences"],
    ["proceedings", "books"],
  ]);
  const typeFilters = [
    { category: "conferences", label: "Conferences" },
    { category: "journals", label: "Journals" },
    { category: "books", label: "Books" },
    { category: "workshops", label: "Workshops" },
    { category: "posters", label: "Posters" },
  ];
  const venueOrder = [
    "ASPLOS",
    "HPCA",
    "SIGMETRICS",
    "DAC",
    "FPGA",
    "FCCM",
    "CGO",
    "EuroSys",
    "TRETS",
    "CSUR",
    "TECS",
    "TPDS",
    "TCAD",
    "TETC",
    "JBHI",
    "DATE",
    "FPL",
    "ISCAS",
    "BioCAS",
  ];
  const venueOrderIndex = new Map(venueOrder.map((venue, index) => [venue, index]));
  const entries = Array.from(document.querySelectorAll(".publications ol.bibliography > li")).map((element) => {
    const rawVenue = element.querySelector("[data-venue]")?.dataset.venue?.trim();
    const venue = venueAliases.get(rawVenue) || rawVenue || "Other";
    const type = element.querySelector("[data-publication-type]")?.dataset.publicationType || "other";
    //const category = workshopVenues.has(venue) ? "workshops" : publicationCategories.get(type) || "other";
    const category = venue.endsWith(" Poster")
  ? "posters"
  : workshopVenues.has(venue)
    ? "workshops"
    : publicationCategories.get(type) || "other";
    return { element, venue, type, category };
  });

  if (!container || !typeFilterContainer || entries.length === 0) {
    return;
  }

  const typeStatus = document.createElement("span");
  typeStatus.className = "venue-filter-status";
  typeStatus.setAttribute("role", "status");
  let selectedType = null;
  let selectedVenue = null;
  const typeCounts = new Map(typeFilters.map(({ category }) => [category, 0]));
  entries.forEach(({ category }) => {
    if (typeCounts.has(category)) {
      typeCounts.set(category, typeCounts.get(category) + 1);
    }
  });
  const allTypeButton = document.createElement("button");
  allTypeButton.type = "button";
  allTypeButton.className = "venue-filter";
  allTypeButton.textContent = `All (${entries.length})`;
  allTypeButton.addEventListener("click", function () {
    selectedType = null;
    updateFilters();
  });
  const typeButtonsByCategory = new Map();
  const typeButtons = typeFilters.map(({ category, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "venue-filter";
    button.dataset.publicationType = category;
    button.textContent = `${label} (${typeCounts.get(category)})`;
    button.disabled = typeCounts.get(category) === 0;
    button.addEventListener("click", function () {
      selectedType = category;
      updateFilters();
    });
    typeButtonsByCategory.set(category, button);
    return button;
  });

  const venueCounts = new Map();
  entries.forEach(({ venue }) => {
    //const filterVenue = venueGroups.get(venue) || venue;
    const filterVenue = getFilterVenue(venue);
    venueCounts.set(filterVenue, (venueCounts.get(filterVenue) || 0) + 1);
  });
  const venueButtons = new Map();
  const status = document.createElement("span");
  status.className = "venue-filter-status";
  status.setAttribute("role", "status");

  const allVenueButton = document.createElement("button");
  allVenueButton.type = "button";
  allVenueButton.className = "venue-filter";
  allVenueButton.textContent = `All (${entries.length})`;
  allVenueButton.addEventListener("click", function () {
    selectedVenue = null;
    updateFilters();
  });

  Array.from(venueCounts.keys())
    .sort((first, second) => {
      if (first === "Others") return 1;
      if (second === "Others") return -1;

      const firstOrder = venueOrderIndex.get(first);
      const secondOrder = venueOrderIndex.get(second);
      if (firstOrder !== undefined || secondOrder !== undefined) {
        if (firstOrder === undefined) return 1;
        if (secondOrder === undefined) return -1;
        return firstOrder - secondOrder;
      }

      return first.localeCompare(second, undefined, { sensitivity: "base" });
    })
    .forEach((venue) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "venue-filter";
      button.textContent = `${venue} (${venueCounts.get(venue)})`;
      button.addEventListener("click", function () {
        selectedVenue = venue;
        updateFilters();
      });
      venueButtons.set(venue, button);
    });

  function updateFilters() {
    entries.forEach(({ element, venue, category }) => {
      //const filterVenue = venueGroups.get(venue) || venue;
      const filterVenue = getFilterVenue(venue);
      const matchesVenue = selectedVenue === null || filterVenue === selectedVenue;
      const matchesType = selectedType === null || category === selectedType;
      element.classList.toggle("venue-hidden", !matchesVenue || !matchesType);
    });
    venueButtons.forEach((button, venue) => {
      button.setAttribute("aria-pressed", String(selectedVenue === venue));
    });
    allVenueButton.setAttribute("aria-pressed", String(selectedVenue === null));
    allTypeButton.setAttribute("aria-pressed", String(selectedType === null));
    typeButtonsByCategory.forEach((button, category) => {
      button.setAttribute("aria-pressed", String(selectedType === category));
    });
    const visibleCount = entries.filter(({ venue, category }) => {
      //const filterVenue = venueGroups.get(venue) || venue;
      const filterVenue = getFilterVenue(venue);
      return (selectedVenue === null || filterVenue === selectedVenue) && (selectedType === null || category === selectedType);
    }).length;
    status.textContent = `${visibleCount} of ${entries.length} publications`;
    typeStatus.textContent = status.textContent;
  }

  typeFilterContainer.replaceChildren(allTypeButton, ...typeButtons, typeStatus);
  container.replaceChildren(allVenueButton, ...venueButtons.values(), status);
  updateFilters();
});