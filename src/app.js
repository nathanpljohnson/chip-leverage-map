(function () {
  const mapStatus = document.getElementById("map-status");
  if (!window.d3 || !window.topojson) {
    mapStatus.textContent = "The map couldn’t load. Reload the page to try again.";
    return;
  }

  const ISO_NUM = { USA: "840", NLD: "528", JPN: "392", TWN: "158", DEU: "276", CHN: "156", SGP: "702", MYS: "458", THA: "764", HKG: "344", KOR: "410", IDN: "360", RUS: "643", MMR: "104", COD: "180" };
  const NAME_NUM = { "United States": "840", "Netherlands": "528", "Japan": "392", "Taiwan": "158", "Germany": "276", "China": "156", "Singapore": "702", "Malaysia": "458", "Thailand": "764", "China (Hong Kong)": "344", "Hong Kong": "344", "South Korea": "410", "Indonesia": "360", "Myanmar": "104", "DR Congo": "180", "Russia": "643" };
  const GROUP_LABEL = { us: "United States", ally: "US ally", china: "China", partner: "China's partner", transit: "Transit hub" };
  const STATUS_LABEL = { blocked: "Blocked", restricted: "Restricted", allowed: "Allowed", leaking: "Leaking", "partly-stopped": "Partly stopped", dependency: "Dependency" };
  const LEV_LABEL = { us: "US leverage", ally: "Allied leverage", china: "China's leverage" };
  const KIND_LABEL = { blue: "US and allies to China", red: "China to US", leak: "Export-control bypasses" };
  const CAT_LABEL = { "ai-chips": "AI chips", "chipmaking-tools": "Chipmaking tools", software: "Software", memory: "Memory", fabrication: "Chipmaking", materials: "Materials", minerals: "Minerals", "magnets-batteries": "Magnets & batteries", "datacenter-hardware": "Data center hardware", "compute-access": "Computing access" };
  const CAT_GROUP = { "ai-chips": "chips", "datacenter-hardware": "chips", "chipmaking-tools": "making", fabrication: "making", materials: "making", memory: "memory", minerals: "minerals", "magnets-batteries": "minerals", software: "software", "compute-access": "software" };
  const CATG_LABEL = { chips: "Chips & data center gear", making: "Chipmaking & tools", memory: "Memory", minerals: "Minerals & batteries", software: "Software & cloud" };
  const ICON = {
    chips: "M8.2 5H15.8A3.2 3.2 0 0 1 19 8.2V15.8A3.2 3.2 0 0 1 15.8 19H8.2A3.2 3.2 0 0 1 5 15.8V8.2A3.2 3.2 0 0 1 8.2 5ZM9.5 3L9.5 7A0.9 0.9 0 0 1 7.7 7L7.7 3A0.9 0.9 0 0 1 9.5 3ZM9.5 17L9.5 21A0.9 0.9 0 0 1 7.7 21L7.7 17A0.9 0.9 0 0 1 9.5 17ZM3 7.7L7 7.7A0.9 0.9 0 0 1 7 9.5L3 9.5A0.9 0.9 0 0 1 3 7.7ZM17 7.7L21 7.7A0.9 0.9 0 0 1 21 9.5L17 9.5A0.9 0.9 0 0 1 17 7.7ZM12.9 3L12.9 7A0.9 0.9 0 0 1 11.1 7L11.1 3A0.9 0.9 0 0 1 12.9 3ZM12.9 17L12.9 21A0.9 0.9 0 0 1 11.1 21L11.1 17A0.9 0.9 0 0 1 12.9 17ZM3 11.1L7 11.1A0.9 0.9 0 0 1 7 12.9L3 12.9A0.9 0.9 0 0 1 3 11.1ZM17 11.1L21 11.1A0.9 0.9 0 0 1 21 12.9L17 12.9A0.9 0.9 0 0 1 17 11.1ZM16.3 3L16.3 7A0.9 0.9 0 0 1 14.5 7L14.5 3A0.9 0.9 0 0 1 16.3 3ZM16.3 17L16.3 21A0.9 0.9 0 0 1 14.5 21L14.5 17A0.9 0.9 0 0 1 16.3 17ZM3 14.5L7 14.5A0.9 0.9 0 0 1 7 16.3L3 16.3A0.9 0.9 0 0 1 3 14.5ZM17 14.5L21 14.5A0.9 0.9 0 0 1 21 16.3L17 16.3A0.9 0.9 0 0 1 17 14.5ZM10.4 9A1.4 1.4 0 0 0 9 10.4V13.6A1.4 1.4 0 0 0 10.4 15H13.6A1.4 1.4 0 0 0 15 13.6V10.4A1.4 1.4 0 0 0 13.6 9Z",
    making: "M9.18 5.14Q10.19 4.72 10.29 3.63L10.31 3.42Q10.44 2.12 11.74 2.12L12.26 2.12Q13.56 2.12 13.69 3.42L13.71 3.63Q13.81 4.72 14.82 5.14L14.85 5.15Q15.87 5.57 16.72 4.87L16.87 4.74Q17.88 3.91 18.8 4.83L19.17 5.2Q20.09 6.12 19.26 7.13L19.13 7.28Q18.43 8.13 18.85 9.15L18.86 9.18Q19.28 10.19 20.37 10.29L20.58 10.31Q21.88 10.44 21.88 11.74L21.88 12.26Q21.88 13.56 20.58 13.69L20.37 13.71Q19.28 13.81 18.86 14.82L18.85 14.85Q18.43 15.87 19.13 16.72L19.26 16.87Q20.09 17.88 19.17 18.8L18.8 19.17Q17.88 20.09 16.87 19.26L16.72 19.13Q15.87 18.43 14.85 18.85L14.82 18.86Q13.81 19.28 13.71 20.37L13.69 20.58Q13.56 21.88 12.26 21.88L11.74 21.88Q10.44 21.88 10.31 20.58L10.29 20.37Q10.19 19.28 9.18 18.86L9.15 18.85Q8.13 18.43 7.28 19.13L7.13 19.26Q6.12 20.09 5.2 19.17L4.83 18.8Q3.91 17.88 4.74 16.87L4.87 16.72Q5.57 15.87 5.15 14.85L5.14 14.82Q4.72 13.81 3.63 13.71L3.42 13.69Q2.12 13.56 2.12 12.26L2.12 11.74Q2.12 10.44 3.42 10.31L3.63 10.29Q4.72 10.19 5.14 9.18L5.15 9.15Q5.57 8.13 4.87 7.28L4.74 7.13Q3.91 6.12 4.83 5.2L5.2 4.83Q6.12 3.91 7.13 4.74L7.28 4.87Q8.13 5.57 9.15 5.15ZM8.7 12A3.3 3.3 0 1 0 15.3 12A3.3 3.3 0 1 0 8.7 12Z",
    memory: "M4.4 6H19.6A2.4 2.4 0 0 1 22 8.4V13.2A2.4 2.4 0 0 1 19.6 15.6H4.4A2.4 2.4 0 0 1 2 13.2V8.4A2.4 2.4 0 0 1 4.4 6ZM5.9 8.6A0.8 0.8 0 0 0 5.1 9.4V12A0.8 0.8 0 0 0 5.9 12.8H7.5A0.8 0.8 0 0 0 8.3 12V9.4A0.8 0.8 0 0 0 7.5 8.6ZM11.2 8.6A0.8 0.8 0 0 0 10.4 9.4V12A0.8 0.8 0 0 0 11.2 12.8H12.8A0.8 0.8 0 0 0 13.6 12V9.4A0.8 0.8 0 0 0 12.8 8.6ZM16.5 8.6A0.8 0.8 0 0 0 15.7 9.4V12A0.8 0.8 0 0 0 16.5 12.8H18.1A0.8 0.8 0 0 0 18.9 12V9.4A0.8 0.8 0 0 0 18.1 8.6ZM5.95 15L5.95 18.2A0.95 0.95 0 0 1 4.05 18.2L4.05 15A0.95 0.95 0 0 1 5.95 15ZM9.45 15L9.45 18.2A0.95 0.95 0 0 1 7.55 18.2L7.55 15A0.95 0.95 0 0 1 9.45 15ZM12.95 15L12.95 18.2A0.95 0.95 0 0 1 11.05 18.2L11.05 15A0.95 0.95 0 0 1 12.95 15ZM16.45 15L16.45 18.2A0.95 0.95 0 0 1 14.55 18.2L14.55 15A0.95 0.95 0 0 1 16.45 15ZM19.95 15L19.95 18.2A0.95 0.95 0 0 1 18.05 18.2L18.05 15A0.95 0.95 0 0 1 19.95 15Z",
    minerals: "M7.77 6.34Q8.8 4.4 9.92 6.3L13.1 11.68Q13.4 12.2 13.74 11.7L14.93 9.97Q16 8.4 17.03 9.99L22.2 17.95Q23.4 19.8 21.2 19.8L2.8 19.8Q0.6 19.8 1.63 17.86Z",
    software: "M8.08 8.01L3.68 12.81A1.2 1.2 0 0 1 1.92 11.19L6.32 6.39A1.2 1.2 0 0 1 8.08 8.01ZM3.68 11.19L8.08 15.99A1.2 1.2 0 0 1 6.32 17.61L1.92 12.81A1.2 1.2 0 0 1 3.68 11.19ZM17.68 6.39L22.08 11.19A1.2 1.2 0 0 1 20.32 12.81L15.92 8.01A1.2 1.2 0 0 1 17.68 6.39ZM22.08 12.81L17.68 17.61A1.2 1.2 0 0 1 15.92 15.99L20.32 11.19A1.2 1.2 0 0 1 22.08 12.81ZM14.77 5.47L11.37 19.07A1.1 1.1 0 0 1 9.23 18.53L12.63 4.93A1.1 1.1 0 0 1 14.77 5.47Z",
    magnet: "M4 9.2H8.8V13A3.2 3.2 0 0 0 15.2 13V9.2H20V13A8 8 0 0 1 4 13ZM5 3H7.8A1 1 0 0 1 8.8 4V6.4A1 1 0 0 1 7.8 7.4H5A1 1 0 0 1 4 6.4V4A1 1 0 0 1 5 3ZM16.2 3H19A1 1 0 0 1 20 4V6.4A1 1 0 0 1 19 7.4H16.2A1 1 0 0 1 15.2 6.4V4A1 1 0 0 1 16.2 3Z",
    battery: "M4.7 6.3H16.9A3.2 3.2 0 0 1 20.1 9.5V14.5A3.2 3.2 0 0 1 16.9 17.7H4.7A3.2 3.2 0 0 1 1.5 14.5V9.5A3.2 3.2 0 0 1 4.7 6.3ZM21.85 9.8H21.95A0.85 0.85 0 0 1 22.8 10.65V13.35A0.85 0.85 0 0 1 21.95 14.2H21.85A0.85 0.85 0 0 1 21 13.35V10.65A0.85 0.85 0 0 1 21.85 9.8ZM12.28 8.33Q12.4 8 12.15 8.24L7.65 12.66Q7.4 12.9 7.75 12.9L9.95 12.9Q10.3 12.9 10.18 13.23L9.32 15.67Q9.2 16 9.45 15.76L13.95 11.34Q14.2 11.1 13.85 11.1L11.65 11.1Q11.3 11.1 11.42 10.77Z",
    cloud: "M2.2 14.3A4.6 4.6 0 1 1 11.4 14.3A4.6 4.6 0 1 1 2.2 14.3ZM6.6 10.8A5.8 5.8 0 1 1 18.2 10.8A5.8 5.8 0 1 1 6.6 10.8ZM14.1 14.8A4.1 4.1 0 1 1 22.3 14.8A4.1 4.1 0 1 1 14.1 14.8ZM6.9 12H18.1A0.5 0.5 0 0 1 18.6 12.5V18.4A0.5 0.5 0 0 1 18.1 18.9H6.9A0.5 0.5 0 0 1 6.4 18.4V12.5A0.5 0.5 0 0 1 6.9 12Z"
  };
  const ITEM_ICON = { "rare-earth-magnets": "magnet", "li-ion-cells": "battery", "mature-chips": "chips", "nexperia-china": "chips" };
  const PLANT = "M-2.96 3.2Q-3.6 3.2 -3.6 2.56L-3.6 -0.24Q-3.6 -0.72 -3.18 -0.48L-1.34 0.56Q-1.2 0.64 -1.2 0.48L-1.2 -0.24Q-1.2 -0.72 -0.78 -0.48L1.06 0.56Q1.2 0.64 1.21 0.48L1.41 -2.72Q1.44 -3.2 1.92 -3.2L2.88 -3.2Q3.36 -3.2 3.38 -2.72L3.58 2.56Q3.6 3.2 2.96 3.2Z";
  const STAR = `<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.38 3.68Q12 2.2 12.62 3.68L14.53 8.24Q14.76 8.8 15.36 8.85L20.3 9.25Q21.89 9.39 20.68 10.43L16.92 13.66Q16.47 14.05 16.61 14.64L17.75 19.46Q18.11 21.01 16.75 20.18L12.51 17.61Q12 17.3 11.49 17.61L7.25 20.18Q5.89 21.01 6.25 19.46L7.39 14.64Q7.53 14.05 7.08 13.66L3.32 10.43Q2.11 9.39 3.7 9.25L8.64 8.85Q9.24 8.8 9.47 8.24Z"/></svg>`;
  const LABELS = [
    ["United States", -100, 41, 1], ["China", 99, 37.5, 1], ["Russia", 95, 61, 1], ["Netherlands", 5.5, 54.2, 1], ["Germany", 10.5, 49.5, 2],
    ["DR Congo", 23, -3, 1], ["Taiwan", 127, 21.8, 1], ["Japan", 146.5, 33.6, 1], ["S. Korea", 129.4, 36.4, 2],
    ["Malaysia", 102, 4.2, 2], ["Singapore", 104.4, 0.6, 2], ["Thailand", 101, 15.5, 2], ["Indonesia", 116, -1.5, 1],
    ["Hong Kong", 115.6, 21.6, 2], ["Myanmar", 96, 21, 2]
  ];
  const LABEL_NUM = { "S. Korea": "410" };
  const SEAS = [["Indian Ocean", 78, -19], ["North Pacific Ocean", 186, 46], ["South Pacific Ocean", 215, -27], ["AFRICA", 29, 13, "land"], ["AUSTRALIA", 134, -25, "land"]];
  // rough land cover, after Apple Maps' desert, forest and ice tones
  const TERRAIN = {
    desert: "004 012 148 156 232 262 275 364 368 376 398 400 414 434 466 478 496 504 512 516 562 586 634 682 706 729 732 760 784 788 795 818 860 887",
    forest: "076 104 116 120 124 158 170 178 180 218 226 246 266 328 344 360 392 410 418 458 554 578 598 604 608 702 704 740 752 764 840 862",
    ice: "304 352 744"
  };
  const terrainOf = id => Object.keys(TERRAIN).find(k => TERRAIN[k].includes(id));
  const HUB = { China: { lat: 31, lon: 113 }, "United States": { lat: 38.5, lon: -114 } };
  const ROUTE_NAME = {
    "blue|United States|China": "US chips, tools and software",
    "leak|United States|China": "Export-control bypasses",
    "red|China|United States": "Minerals, magnets and batteries",
    "blue|Netherlands|China": "Dutch lithography",
    "blue|Japan|China": "Japanese tools and chemicals",
    "blue|Taiwan|China": "Taiwanese chipmaking",
    "blue|South Korea|China": "Korean memory"
  };
  const PHONE_NAME = { "Minerals, magnets and batteries": "Minerals and batteries", "Japanese tools and chemicals": "Japanese tools" };
  // phoneRows: on phones, label rows kept free above and below the lanes for the other routes; short phones group the lanes instead
  // alsoShow: widens the phone view so the Myanmar route is not at the very edge
  const STEPS = [
    { title: "Overview" },
    { title: "US chip technology", text: "US companies supply advanced chips, design software, and tools for etching and inspection.", test: d => d.kind === "blue" && d.tier === "us" },
    { title: "Allied suppliers", text: "The Netherlands, Japan, Taiwan, and South Korea supply lithography, chemicals, fabrication, and memory.", groupOnPhones: true, test: d => d.kind === "blue" && d.tier === "ally" },
    { title: "Reported export-control bypasses", text: "Open a route to see its sources and whether the case was reported, alleged, charged, or convicted.", phoneRows: [2, 1], test: d => d.kind === "leak" },
    { title: "Supplies from China", text: "Explore US dependencies on Chinese minerals, magnets, older chips, and battery cells.", phoneRows: [0, 4], alsoShow: { lat: 26, lon: 89 }, test: d => d.kind === "red" },
    { title: "US manufacturing projects", text: "Select a site to see what it makes, which supply gap it addresses, and its reported status.", projects: true }
  ];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const svg = d3.select("#map");
  const mapEl = document.getElementById("map");
  const tip = document.getElementById("tip");
  const panel = document.getElementById("panel");
  const panelBody = document.getElementById("panel-body");
  const indexEl = document.getElementById("index");
  const indexList = document.getElementById("index-list");
  const indexBtn = document.getElementById("t-index");
  const catSelect = document.getElementById("cat");
  const searchItems = document.getElementById("search-items");
  const measureEl = document.getElementById("measure");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const narrow = () => window.innerWidth < 761;
  const shortName = s => { const t = s.replace(/\s*\([^)]*\)/g, "").replace(/:.*$/, "").trim(); return t.length > 34 ? t.slice(0, 32).trim() + "…" : t; };

  const groupById = {};
  const countryInfo = {};
  for (const [iso, v] of Object.entries(DATA.countries)) {
    const num = ISO_NUM[iso];
    if (!num) continue;
    groupById[num] = v.group;
    countryInfo[num] = v;
  }

  // items
  const items = DATA.items.map(d => {
    const kind = d.line_style === "dotted" ? "leak" : d.leverage === "china" ? "red" : "blue";
    const tier = d.leverage === "us" ? "us" : d.leverage === "ally" ? "ally" : "cn";
    return Object.assign({}, d, { kind, tier, catg: CAT_GROUP[d.category], pts: [d.from, ...(d.via || []), d.to], isGroup: false, group: null });
  });
  const fanKey = d => d.kind + "|" + d.from.country + ">" + d.to.country;
  { const c = {}; for (const it of items) if (it.pts.length === 2) { const k = fanKey(it); it.fanAll = (c[k] = (c[k] || 0) + 1) - 1; } }

  // groups: same kind, type and route
  const normCountry = c => c === "China (Hong Kong)" ? "China" : c;
  const avg = arr => ({ lat: d3.mean(arr, p => p.lat), lon: d3.mean(arr, p => p.lon) });
  const gm = new Map();
  for (const it of items) {
    const k = [it.kind, normCountry(it.from.country), normCountry(it.to.country)].join("|");
    if (!gm.has(k)) gm.set(k, []);
    gm.get(k).push(it);
  }
  const groups = [];
  for (const [routeKey, mem] of gm) {
    if (mem.length < 2) continue;
    const id = "group-" + groups.length;
    const f = mem[0];
    mem.forEach(m => { m.group = id; });
    const vias = mem.flatMap(m => m.via || []).filter(v => v.lon > 0);
    const fromC = normCountry(f.from.country), toC = normCountry(f.to.country);
    const from = Object.assign({}, HUB[fromC] || avg(mem.map(m => m.from)), { site: fromC, country: fromC });
    const to = Object.assign({}, HUB[toC] || avg(mem.map(m => m.to)), { site: toC, country: toC });
    const pts = vias.length ? [from, Object.assign(avg(vias), { site: "transit hubs", country: "" }), to] : [from, to];
    groups.push({ id, isGroup: true, kind: f.kind, tier: f.tier, members: mem, from, to, pts, name: ROUTE_NAME[routeKey] });
  }
  const lines = [...groups, ...items];
  const lineById = new Map(lines.map(l => [l.id, l]));

  const byNum = {};
  for (const it of items) {
    const touch = (c, role) => { const n = NAME_NUM[c]; if (!n) return; (byNum[n] = byNum[n] || { out: [], in: [], via: [] })[role].push(it); };
    touch(it.from.country, "out");
    touch(it.to.country, "in");
    for (const v of it.via || []) if (v.country !== it.from.country && v.country !== it.to.country) touch(v.country, "via");
  }

  const live = l => l.isGroup ? l.members.filter(filterOk) : [l];
  const typesOf = arr => d3.rollups(arr, v => v.length, m => m.catg).sort((a, b) => b[1] - a[1]);
  const iconOf = l => ICON[l.isGroup ? typesOf(live(l))[0][0] : ITEM_ICON[l.id] || (l.category === "compute-access" ? "cloud" : l.catg)];
  const widthOf = l => l.isGroup ? 1.5 + (l.kind === "leak" ? 0.7 : 1.1) * Math.sqrt(live(l).length - 1) : l.kind === "leak" ? 2.3 : 1.75;

  const world = topojson.feature(WORLD, WORLD.objects.countries).features.filter(f => f.id !== "010");
  const land = topojson.merge(WORLD, WORLD.objects.countries.geometries.filter(g => g.id !== "010"));
  land.coordinates = land.coordinates.filter(c => d3.geoArea({ type: "Polygon", coordinates: c }) < 6 && d3.geoArea({ type: "Polygon", coordinates: c }) > 0.0004);
  const fitPts = { type: "MultiPoint", coordinates: [
    ...items.flatMap(it => it.pts.map(p => [p.lon, p.lat])),
    ...DATA.projects.map(p => [p.lon, p.lat]),
    [-128, 56], [2, 58], [100, -14]
  ] };

  let W = 0, H = 0, T = d3.zoomIdentity, raf = 0;
  const proj = d3.geoNaturalEarth1().rotate([-150, 0]);
  const tStream = d3.geoTransform({ point(x, y) { this.stream.point(T.applyX(x), T.applyY(y)); } });
  const zproj = { stream: s => proj.stream(tStream.stream(s)) };
  const geo = d3.geoPath(zproj);
  const P = p => { const xy = proj([p.lon, p.lat]); return [T.applyX(xy[0]), T.applyY(xy[1])]; };
  const smooth = d3.line().curve(d3.curveCatmullRom.alpha(0.5));

  const gCountries = svg.select(".countries"), gLabels = svg.select(".labels");
  const gCasings = svg.select(".casings"), gCores = svg.select(".cores"), gTrunks = svg.select(".trunks"), gArrows = svg.select(".arrows");
  const gLights = svg.select(".endpoints"), gVias = svg.select(".vias"), gProj = svg.select(".projects");
  const gLineLabels = svg.select(".line-labels"), gHits = svg.select(".hits");

  const hasDetails = d => Boolean(groupById[d.id] || byNum[d.id]);
  const countries = gCountries.selectAll("path").data(world).join("path")
    .attr("class", d => "country " + (terrainOf(d.id) || "") + (groupById[d.id] ? " g-" + groupById[d.id] : "") + (hasDetails(d) ? " clickable" : ""))
    .attr("role", d => hasDetails(d) ? "button" : null)
    .attr("tabindex", d => hasDetails(d) ? 0 : null)
    .attr("aria-label", d => hasDetails(d) ? d.properties.name : null)
    .on("click", (e, d) => { if (hasDetails(d)) openCountry(d); })
    .on("keydown", (e, d) => {
      if (hasDetails(d) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openCountry(d); }
    });

  // build/relief.webp is Natural Earth shaded relief already drawn in this projection; these are its edges in unscaled map units
  const RELIEF = { x: 2.735385, top: 1.382343, bottom: -0.995958 };
  const relief = svg.select(".relief");

  const sided = world.filter(d => groupById[d.id]);
  const sides = svg.select(".sides").selectAll("path").data(sided).join("path").attr("class", d => "g-" + groupById[d.id]);

  const labels = gLabels.selectAll("text").data(LABELS).join("text")
    .attr("class", d => "label g-" + groupById[LABEL_NUM[d[0]] || NAME_NUM[d[0]]] + (d[3] === 2 ? " zoom-only" : ["United States", "China"].includes(d[0]) ? "" : " secondary")).attr("text-anchor", "middle").text(d => d[0]);

  const seas = svg.select(".seas").selectAll("text").data(SEAS).join("text").attr("class", d => "sea " + (d[3] || "")).attr("text-anchor", "middle").text(d => d[0]);

  const routeClass = d => "t-" + d.tier + " k-" + d.kind;
  const casings = gCasings.selectAll("path").data(lines).join("path").attr("class", routeClass);
  const cores = gCores.selectAll("path").data(lines).join("path").attr("class", routeClass);
  const arrows = gArrows.selectAll("path").data(lines).join("path").attr("class", routeClass);
  const lineSets = [casings, cores, arrows];
  const hits = gHits.selectAll("path").data(lines).join("path")
    .attr("data-kind", d => d.kind).attr("tabindex", 0).attr("role", "button")
    .attr("aria-label", d => d.isGroup ? `${d.name}, ${d.members.length} items` : `${d.name}, ${STATUS_LABEL[d.status] || d.status}`)
    .on("pointerenter", (e, d) => { setActive(d.id); showTip(e, d.isGroup ? d.name : (d.short_label || d.name), lineMeta(d), lineTip(d)); })
    .on("pointermove", e => moveTip(e))
    .on("pointerleave", () => { setActive(selectedId); hideTip(); })
    .on("focus", (e, d) => { if (!restoringFocus) setActive(d.id); })
    .on("blur", () => setActive(selectedId))
    .on("click", (e, d) => d.isGroup ? openGroup(d) : openItem(d))
    .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); d.isGroup ? openGroup(d) : openItem(d); } });
  const key = p => p.lat.toFixed(2) + "," + p.lon.toFixed(2);
  function drawLights() {
    const m = new Map();
    for (const l of lines) {
      if (!shownSet.has(l.id) || (focusGroup && l.group !== focusGroup)) continue;
      for (const p of [l.pts[0], sharesTrunk(l) ? asiaStops(l)[0] : l.pts[l.pts.length - 1]]) {
        const k = key(p);
        if (!m.has(k)) m.set(k, { k, p, kinds: new Set() });
        m.get(k).kinds.add(l.tier);
      }
    }
    gLights.selectAll("circle").data(Array.from(m.values()), d => d.k).join("circle")
      .attr("class", d => "endpoint" + (d.kinds.size > 1 ? "" : " t-" + [...d.kinds][0]))
      .attr("r", 3)
      .attr("transform", d => `translate(${P(d.p)})`);
  }

  const projects = gProj.selectAll("g").data(DATA.projects).join("g")
    .attr("class", d => "project st-" + d.status.replace(/\s+/g, "-"))
    .attr("tabindex", 0).attr("role", "button").attr("aria-label", d => d.name)
    .on("pointerenter", (e, d) => showTip(e, d.name, d.site + " · " + d.status))
    .on("pointermove", e => moveTip(e))
    .on("pointerleave", hideTip)
    .on("click", (e, d) => openProject(d))
    .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProject(d); } });

  projects.append("circle").attr("r", 7);
  projects.append("path").attr("d", PLANT);

  // state
  let restoringFocus = false;
  let step = 0, expandAll = false, activeId = null, selectedId = null, cat = "all";
  const expanded = new Set();
  const kindOn = { blue: true, red: true, leak: true };
  let projectsOn = true;
  let shownSet = new Set(), projectAt = new Map();

  const filterOk = d => (cat === "all" || d.catg === cat) && kindOn[d.kind];
  const listedProjects = () => cat === "all" && projectsOn ? DATA.projects : [];
  function baseShown(d) {
    if (d.isGroup ? !live(d).length : !filterOk(d)) return false;
    if (step > 0) {
      const s = STEPS[step];
      if (!s.test || !s.test(d)) return false;
      if (!narrow() || !(s.groupOnPhones || s.phoneRows && H < 700)) return !d.isGroup;
    }
    if (d.isGroup) return !expandAll && !expanded.has(d.id);
    return !d.group || expandAll || expanded.has(d.group);
  }

  function applyVisibility() {
    const base = lines.filter(baseShown);
    const c = {};
    for (const l of base) if (l.pts.length === 2 || isBypass(l)) { const k = isBypass(l) ? "leak>" + asiaStops(l)[0].country : fanKey(l); l.fan = (c[k] = (c[k] || 0) + 1) - 1; }
    shownSet = new Set(base.map(l => l.id));
    for (const id of [activeId, selectedId]) {
      const l = id && lineById.get(id);
      if (l && !l.isGroup && !shownSet.has(id)) { l.fan = l.fanAll || 0; shownSet.add(id); }
    }
    for (const sel of [...lineSets, hits]) sel.style("display", d => shownSet.has(d.id) ? null : "none");
    for (const sel of [casings, cores]) sel.filter(d => shownSet.has(d.id)).style("--w", d => widthOf(d) + "px");
    groupBtn.setAttribute("aria-pressed", String(!expandAll));
    document.body.classList.toggle("all-routes", expandAll);
    expandBtn.setAttribute("aria-pressed", String(expandAll));
    schedule();
  }

  // opened routes cross the Pacific in evenly spaced lanes
  let lanes = new Map();
  const inUS = p => p.country === "United States", inChina = p => normCountry(p.country) === "China";
  const isPacific = l => !l.isGroup && ((inUS(l.from) && inChina(l.to)) || (inChina(l.from) && inUS(l.to)));
  const asiaStops = l => l.kind === "red" ? [l.from] : [...(l.via || []).filter(v => !inUS(v)), l.to];
  // several bypasses hop between the same hubs, so past the first stop they share one line per hub into China;
  // the hovered or selected route shows every stop
  const isBypass = l => l.kind === "leak" && isPacific(l);
  const sharesTrunk = l => isBypass(l) && asiaStops(l).length > 1 && l.id !== activeId && l.id !== selectedId;
  const GATEWAY = { lat: 22.54, lon: 114.06 };
  function trunkData() {
    const m = d3.rollup(lines.filter(l => shownSet.has(l.id) && sharesTrunk(l) && normCountry(asiaStops(l)[0].country) !== "China"), v => ({ p: asiaStops(v[0])[0], n: v.length }), l => asiaStops(l)[0].country);
    return Array.from(m, ([country, { p, n }]) => {
      const a = P(p), b = P(GATEWAY), dx = b[0] - a[0], dy = b[1] - a[1], bend = { Thailand: 0.2, Malaysia: 0.12, Singapore: -0.12 }[country] || 0;
      return { country, w: 1.9 + 0.7 * Math.sqrt(n), d: `M${a}Q${(a[0] + b[0]) / 2 + dy * bend},${(a[1] + b[1]) / 2 - dx * bend} ${b}` };
    });
  }
  function inversions(arr, f, near) {
    let n = 0;
    for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) if (f(arr[i]) > f(arr[j]) + near) n++;
    return n;
  }
  function layoutLanes() {
    lanes = new Map();
    if (!focusGroup && !expandAll && !step) return;
    const set = lines.filter(l => shownSet.has(l.id) && isPacific(l) && (!focusGroup || l.group === focusGroup));
    if (set.length < 2) return;
    const textW = d3.max(set, l => labelWidth(labelText(l), true));
    let x0 = P({ lat: 35, lon: 153 })[0], x1 = P({ lat: 35, lon: -140 })[0];
    if (x1 - x0 < textW + 24) {
      const west = P({ lat: 35, lon: 121 })[0], east = P({ lat: 35, lon: -122 })[0];
      if (east - west < textW + 10) return;
      x0 = (west + east - textW) / 2 - 12; x1 = x0 + textW + 24;
    }
    const asiaY = l => P(asiaStops(l)[0])[1], usY = l => P(l.kind === "red" ? l.to : l.from)[1];
    const kinds = ["blue", "red", "leak"].map(k => {
      const arr = set.filter(l => l.kind === k);
      const lastY = l => P(l.to)[1];
      const orders = [
        (a, b) => asiaY(a) - asiaY(b) || lastY(a) - lastY(b) || usY(a) - usY(b),
        (a, b) => Math.round(asiaY(a) / 24) - Math.round(asiaY(b) / 24) || usY(a) - usY(b),
        (a, b) => usY(a) - usY(b) || asiaY(a) - asiaY(b),
        (a, b) => asiaY(a) + usY(a) - asiaY(b) - usY(b)
      ].map(f => [...arr].sort(f));
      return d3.least(orders, o => inversions(o, asiaY, 10) + inversions(o, usY, 10));
    }).filter(a => a.length);
    const gap = narrow() ? 0.4 : 0.8, slots = set.length - 1 + (kinds.length - 1) * gap;
    const [above, below] = narrow() && STEPS[step].phoneRows || [0, 0];
    const top = topEdge() + 16 + 31 * above, bottom = bottomEdge() - (below ? 16 + 28 * below : 4);
    const pitch = Math.min(31, (bottom - top) / Math.max(slots, 1));
    const mid = d3.mean(set, l => (asiaY(l) + usY(l)) / 2);
    let y = Math.max(top, Math.min(bottom - pitch * slots, mid - pitch * slots / 2));
    const lx = (x0 + x1) / 2 - textW / 2;
    kinds.forEach((arr, i) => {
      if (i) y += pitch * gap;
      for (const l of arr) { lanes.set(l.id, { y, x0, x1, lx, pitch }); y += pitch; }
    });
  }
  const sweep = (a, b) => `C${(a[0] + b[0]) / 2},${a[1]} ${(a[0] + b[0]) / 2},${b[1]} ${b[0]},${b[1]}`;
  function lanePath(l) {
    const { y, x0, x1 } = lanes.get(l.id);
    if (l.kind === "red") { const a = P(l.from), b = P(l.to); return `M${a}${sweep(a, [x0, y])}L${x1},${y}${sweep([x1, y], b)}`; }
    const a = P(l.from), stops = (sharesTrunk(l) ? asiaStops(l).slice(0, 1) : asiaStops(l)).map(P);
    let d = `M${a}${sweep(a, [x1, y])}L${x0},${y}${sweep([x0, y], stops[0])}`;
    for (let i = 1; i < stops.length; i++) {
      const [p, q] = [stops[i - 1], stops[i]], dx = q[0] - p[0], dy = q[1] - p[1];
      d += `Q${(p[0] + q[0]) / 2 + dy * 0.14},${(p[1] + q[1]) / 2 - dx * 0.14} ${q[0]},${q[1]}`;
    }
    return d;
  }

  function linePath(it) {
    if (lanes.has(it.id)) return lanePath(it);
    const pts = (sharesTrunk(it) ? [it.from, asiaStops(it)[0]] : it.pts).map(P);
    if (pts.length > 2) return smooth(pts);
    const [a, b] = pts;
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    const wantDown = it.kind === "red";
    if ((ny > 0) !== wantDown) { nx = -nx; ny = -ny; }
    const spread = focusGroup && it.group === focusGroup ? 0.07 : 0.03;
    const c = Math.min((it.kind === "leak" ? 0.24 : 0.13) + spread * (it.fan || 0), 0.4) * len;
    const cx = (a[0] + b[0]) / 2 + nx * c, cy = (a[1] + b[1]) / 2 + ny * c;
    return `M${a[0]},${a[1]}Q${cx},${cy} ${b[0]},${b[1]}`;
  }

  function draw() {
    raf = 0;
    viewport.attr("transform", null);
    drawnT = T;
    if (baseT !== T) {
      baseT = T;
      countries.attr("d", geo);
      const k = proj.scale() * T.k, [cx, cy] = T.apply(proj.translate());
      relief.attr("x", cx - k * RELIEF.x).attr("y", cy - k * RELIEF.top).attr("width", 2 * k * RELIEF.x).attr("height", k * (RELIEF.top - RELIEF.bottom)).attr("opacity", Math.max(0.3, Math.min(1, 1.5 - T.k / 4)));
      sides.attr("d", geo);
      svg.selectAll(".coast path").attr("d", geo(land));
      for (const sel of [labels, seas]) sel.attr("transform", d => `translate(${P({ lon: d[1], lat: d[2] })})`);
    }
    const geom = new Map();
    layoutLanes();
    mapEl.classList.toggle("has-lanes", lanes.size > 0);
    for (const l of lines) {
      if (!shownSet.has(l.id)) continue;
      const d = linePath(l);
      measureEl.setAttribute("d", d);
      const L = measureEl.getTotalLength();
      const at = t => measureEl.getPointAtLength(Math.max(0, Math.min(L, t)));
      const head = (pos, s) => {
        const tipPt = at(pos), back = at(pos - 6);
        const a = Math.atan2(tipPt.y - back.y, tipPt.x - back.x);
        const pt = (r, t) => [tipPt.x + r * Math.cos(a + t), tipPt.y + r * Math.sin(a + t)];
        return `M${tipPt.x},${tipPt.y}L${pt(s, Math.PI * 0.84)}L${pt(s, -Math.PI * 0.84)}Z`;
      };
      let arrow = "";
      const lane = lanes.get(l.id);
      if (lane) {
        const s = 5 + widthOf(l) * 1.6, dir = l.kind === "red" ? 1 : -1, x = dir > 0 ? lane.x1 : lane.x0;
        arrow = `M${x},${lane.y}l${-dir * s},${-s * 0.52}v${s * 1.04}Z`;
      } else if (L >= 24) arrow = head(L >= 90 ? L * 0.72 : L - 7, 5 + widthOf(l) * 1.6);
      geom.set(l.id, { d, arrow, trace: narrow() && !lane ? d3.range(0, L, expandAll || step && !STEPS[step].phoneRows ? 10 : 5).map(at) : [], spots: [0.5, 0.4, 0.6, 0.32, 0.7].map(t => { const m = at(L * t), a = at(L * t - 8), b = at(L * t + 8); return { x: m.x, y: m.y, slope: (b.y - a.y) / (Math.abs(b.x - a.x) || 1) }; }), L });
    }
    for (const sel of [casings, cores, hits]) sel.filter(d => geom.has(d.id)).attr("d", d => geom.get(d.id).d);
    arrows.filter(d => geom.has(d.id)).attr("d", d => geom.get(d.id).arrow);
    const trunks = trunkData();
    gTrunks.selectAll("path").data(trunks.flatMap(d => [{ ...d, c: "casing" }, { ...d, c: "core" }])).join("path")
      .attr("class", d => "k-leak " + d.c).style("--w", d => d.w + "px").attr("d", d => d.d);
    drawLights();
    const viaPts = Array.from(new Map(lines.filter(l => shownSet.has(l.id) && !l.isGroup && (!focusGroup || l.group === focusGroup)).flatMap(l => sharesTrunk(l) ? [] : l.via || []).concat(trunks.length ? [GATEWAY] : []).map(p => [key(p), p])).values());
    gVias.selectAll("circle").data(viaPts).join("circle").attr("class", "via").attr("r", 2.5).attr("transform", d => `translate(${P(d)})`);
    projectAt = new Map();
    for (const d of DATA.projects) {
      const at = P(d);
      while ((!narrow() || T.k >= 1.8) && [...projectAt.values()].some(o => Math.hypot(o[0] - at[0], o[1] - at[1]) < 8)) at[0] -= 13;
      projectAt.set(d.id, at);
    }
    projects.attr("transform", d => `translate(${projectAt.get(d.id)})`);
    mapEl.classList.toggle("zoomed-in", T.k >= 1.8);
    drawLabels(geom);
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };

  // phones: names sit in open water with a pointer to their line; several orders and starting spots are tried and the fullest fit wins
  let calloutKey = "", calloutSpots = [];
  function placeCallouts(cands, geom, boxes) {
    const key = [W, H, T, topEdge(), bottomEdge(), ...cands.map(c => c.id + c.text).sort()].join();
    if (key === calloutKey) return calloutSpots;
    const reach = lanes.size && !step ? 100 : 270, tidy = !step && !expandAll && !focusGroup, inset = tidy ? 3 : 10, half = tidy ? 1.5 : 3;
    const tall = tidy && H < 700 ? 20 : 24;
    const points = [...geom].flatMap(([id, g]) => g.trace.map(q => ({ id, x: q.x, y: q.y }))), rowCache = new Map();
    const inRow = y => {
      const k = Math.round(y);
      if (!rowCache.has(k)) rowCache.set(k, points.filter(q => Math.abs(q.y - k) < tall / 2 + 1));
      return rowCache.get(k);
    };
    const options = cands.map(c => {
      const w = labelWidth(c.text, true) + 14, trace = geom.get(c.id).trace.filter(m => m.x >= 10 && m.x <= W - 10), out = [];
      const tried = new Set();
      for (const f of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, ...(tidy ? [0, 0.1, 0.9, 0.99] : [])]) {
        const m = trace[Math.floor(trace.length * f)];
        if (!m || tried.has(m)) continue;
        tried.add(m);
        const near = points.filter(q => q.id !== c.id && Math.abs(q.x - m.x) < 4);
        // the home view snaps names to rows so they pack like lines of text
        const rows = tidy ? d3.range(-m.y % (tall / 3) - tall * 9, tall * 9, tall / 3).filter(v => Math.abs(v) >= 18) : d3.range(22, reach, 14).flatMap(v => [-v, v]);
        for (const o of [0, ...rows]) for (const s of tidy ? [0.5 - 11 / w, 0.5 - 4 / w, 4 / w - 0.5] : [0, -0.4, 0.4, -0.2, 0.2, 0.5 - 11 / w]) {
          const y = m.y + o, x0 = Math.max(6, Math.min(W - 6 - w, m.x - w / 2 + s * w)), box = [x0 - 1, y - tall / 2, x0 + w + 1, y + tall / 2];
          if (m.x < x0 + inset || m.x > x0 + w - inset || box[1] < topEdge() || box[3] > bottomEdge()) continue;
          const lo = Math.min(y, m.y), hi = Math.max(y, m.y);
          if (boxes.some(b => overlaps(box, b) || overlaps([m.x - 2, lo + 5, m.x + 2, hi - 5], b))) continue;
          let cost = Math.abs(o) + Math.abs(f - 0.5) * 30 + (tidy ? Math.abs(m.x - x0 - 11) * 0.5 : 0);
          const inBox = q => q.x > box[0] && q.x < box[2] && q.y > box[1] && q.y < box[3];
          for (const q of inRow(y)) if (inBox(q)) cost += 14;
          for (const q of near) if (q.y > lo && q.y < hi && !inBox(q)) cost += 25;
          out.push({ cost, box, lead: [m.x - half, lo, m.x + half, hi], c: Object.assign({}, c, { box, h: tall - 2, x: m.x, y, lead: -o, shift: x0 + w / 2 - m.x }) });
        }
      }
      return out.sort((a, b) => a.cost - b.cost);
    });
    const clash = (a, b) => overlaps(a.box, b.box) || overlaps(a.lead, b.box) || overlaps(a.box, b.lead) || overlaps(a.lead, b.lead);
    const weight = k => 20 + live(lineById.get(cands[k].id)).length;
    let best = { n: -1 };
    const order = d3.range(cands.length), rnd = d3.randomLcg(0.5), shuffle = d3.shuffler(rnd);
    for (let round = 0; round < (tidy ? 0 : 150); round++) {
      const got = [];
      let n = 0;
      for (const k of order) {
        const skip = round < 40 ? 0 : Math.floor(rnd() ** 2 * options[k].length * 0.6);
        const o = options[k].find((o, i) => i >= skip && got.every(g => !clash(o, g)));
        if (o) { got.push(o); n += weight(k); }
      }
      const cost = d3.sum(got, g => g.cost);
      if (n > best.n || (n === best.n && cost < best.cost)) best = { n, cost, got };
      shuffle(order);
    }
    // still short of names: place them one by one, moving earlier ones that are in the way, then pull each as close as it can get
    if (!best.got || best.got.length < cands.length) {
      const all = d3.range(cands.length).filter(k => options[k].length), at = new Map();
      const keep = () => {
        const got = [...at.values()], n = d3.sum(at.keys(), weight), cost = d3.sum(got, g => g.cost);
        if (n > best.n || (n === best.n && cost < best.cost)) best = { n, cost, got };
      };
      let queue = [...all], stay = cands.map(() => 60);
      for (let i = 0, fits = 0; i < 2000 && fits < 4 && queue.length; i++) {
        if (!fits && i && i % 120 === 0) { at.clear(); queue = shuffle([...all]); stay = cands.map(() => 60); }
        const k = queue.shift();
        let pick, low = Infinity;
        for (const o of options[k]) {
          if (o.cost * 0.1 >= low) break;
          let c = o.cost * 0.1 + rnd() * 60;
          for (const [q, g] of at) if (c < low && clash(o, g)) c += stay[q];
          if (c < low) { low = c; pick = o; }
        }
        for (const [q, g] of at) if (clash(pick, g)) { at.delete(q); queue.push(q); stay[q] += 60; }
        at.set(k, pick);
        if (queue.length) { keep(); continue; }
        for (let j = 0; j < 3; j++) for (const k of all) at.set(k, options[k].find(o => all.every(q => q === k || !clash(o, at.get(q)))));
        keep();
        fits++;
        for (const k of shuffle([...all]).slice(0, 5)) { at.delete(k); queue.push(k); }
      }
    }
    calloutKey = key;
    return calloutSpots = best.got.map(g => g.c);
  }

  const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const labelWidth = (text, icon) => text.length * (narrow() ? 5.9 : 6.4) + 6 + (icon ? 18 : 0);
  const labelText = l => l.isGroup ? `${cat === "all" ? (narrow() && PHONE_NAME[l.name]) || l.name : CATG_LABEL[cat]} · ${live(l).length}` : (l.short_label || shortName(l.name));
  function drawLabels(geom) {
    const shown = lines.filter(l => geom.has(l.id) && (!focusGroup || l.group === focusGroup) && (!narrow() || !selectedId || l.id === selectedId));
    const cands = [];
    if (shown.length <= 24 || lanes.size) {
      const size = l => live(l).length;
      const isFocus = l => !!focusGroup && l.group === focusGroup;
      const order = [...shown].sort((a, b) => (b.id === activeId) - (a.id === activeId) || isFocus(b) - isFocus(a) || size(b) - size(a) || geom.get(b.id).L - geom.get(a.id).L);
      for (const l of order) {
        if (step === 0 && !expandAll && !focusGroup && l.id !== activeId && !narrow() && geom.get(l.id).L < 170) continue;
        if (expandAll && !focusGroup && !lanes.has(l.id) && l.id !== activeId && geom.get(l.id).L < 240) continue;
        const text = labelText(l), lane = lanes.get(l.id);
        const cls = "k-" + l.kind + " t-" + l.tier + (l.isGroup ? " grp" : "") + (isFocus(l) ? " focus" : "");
        if (lane) {
          if (lane.pitch >= (narrow() ? 11.5 : 14)) cands.push({ id: l.id, text, icon: iconOf(l), spots: [[lane.lx, lane.y]], cls, anchor: "start", fixed: true, h: Math.min(22, lane.pitch - 1.5) });
          continue;
        }
        cands.push({ id: l.id, text, icon: iconOf(l), spots: narrow() ? [] : isFocus(l) && geom.get(l.id).L < 260
          ? [-34, 34, -58, 58].map(o => { const m = geom.get(l.id).spots[0]; return [m.x, m.y + o, -o]; })
          : geom.get(l.id).spots.map(m => [m.x, m.y]), cls, anchor: "middle" });
      }
    }
    if (STEPS[step].projects && !mapEl.classList.contains("hide-projects")) {
      for (const p of DATA.projects) {
        const [x, y] = projectAt.get(p.id);
        cands.push({ id: p.id, text: p.name, spots: [[x + 14, y + 4], [x - 12 - labelWidth(p.name), y + 4]], cls: "proj-label", anchor: "start" });
      }
    }
    const placed = [];
    const boxes = [];
    const minor = [];
    labels.style("display", null).each(function (l) {
      if (getComputedStyle(this).display === "none") return;
      // phones' home view: keep the name clear of the pointers rising from China's coast
      const west = l[0] === "China" && narrow() && !step ? 14 : 0, at = P({ lon: l[1], lat: l[2] })[0];
      const [px, y] = P({ lon: l[1] - west, lat: l[2] }), w = labelWidth(l[0]) + (narrow() ? 8 : 0);
      const x = px < 0 || px > W ? px : Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, px)), box = [x - w / 2, y - 11, x + w / 2, y + 4];
      this.setAttribute("x", x - at);
      if (narrow() && boxes.concat(minor.map(m => m.box)).some(b => overlaps(box, b))) this.style.display = "none";
      else if (narrow() && this.classList.contains("secondary")) minor.push({ el: this, box });
      else boxes.push(box);
    });
    const panelLeft = panel.classList.contains("open") && !narrow() ? panel.getBoundingClientRect().left - mapEl.getBoundingClientRect().left : W;
    cands.sort((a, b) => !!b.fixed - !!a.fixed);
    if (narrow()) for (const e of document.querySelectorAll(".zoom, .legend summary")) {
      const b = e.getBoundingClientRect();
      if (b.width) boxes.push([b.left - 4, b.top - 4, b.right + 4, b.bottom + 4]);
    }
    const callouts = [];
    for (const c of cands) {
      if (narrow() && c.icon && !c.fixed) { callouts.push(c); continue; }
      if (step === 0 && !c.fixed && placed.length >= 12 && !lanes.size) break;
      const w = labelWidth(c.text, c.icon) + (c.icon ? 12 : 0), h = c.icon ? 22 : 15;
      for (const [x, y, lead] of c.spots) {
        const x0 = c.anchor === "middle" ? x - w / 2 : x - 3;
        const box = c.icon ? [x0, y - h / 2, x0 + w, y + h / 2] : [x0, y - 11, x0 + w, y - 11 + h];
        if (c.fixed) { boxes.push(box); placed.push(Object.assign({}, c, { x, y })); break; }
        if (box[0] < 4 || box[2] > Math.min(W - 4, panelLeft - 6) || box[1] < topEdge() - 6 || box[3] > H - 4) continue;
        if (boxes.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
        boxes.push(box); placed.push(Object.assign({}, c, { x, y, lead })); break;
      }
    }
    if (callouts.length) placed.push(...placeCallouts(callouts.slice(0, 13), geom, boxes));
    for (const { el, box } of minor) if (placed.some(p => p.box && overlaps(p.box, box))) el.style.display = "none";
    gLineLabels.selectAll("g").data(placed, d => d.id).join(enter => {
      const g = enter.append("g").on("click", (e, d) => { const l = lineById.get(d.id); if (l) l.isGroup ? openGroup(l) : openItem(l); });
      g.append("line");
      g.append("rect");
      g.append("circle");
      g.append("path");
      g.append("text");
      return g;
    }).attr("class", d => d.cls + (d.id === activeId ? " on" : ""))
      .attr("transform", d => `translate(${d.x},${d.y})`)
      .each(function (d) {
        const g = d3.select(this);
        const text = g.select("text").attr("text-anchor", "start").text(d.text);
        const h = d.h || 22, badge = h / 2 - 2, full = text.node().getComputedTextLength() + h + 13;
        const left = d.icon && d.anchor === "middle" ? -full / 2 + (d.shift || 0) : 0;
        text.attr("x", d.icon ? left + h + 3 : 0).attr("y", d.icon ? 4.2 : 0);
        g.select("circle").attr("display", d.icon ? null : "none").attr("cx", left + h / 2).attr("r", badge);
        g.select("path").attr("d", d.icon || null).attr("transform", d.icon ? `translate(${left + h / 2},0) scale(${badge / 16.5}) translate(-12,-12)` : null);
        g.select("line").attr("y2", d.lead || 0);
        g.select("rect").attr("display", d.icon ? null : "none").attr("x", left).attr("y", -h / 2).attr("width", full).attr("height", h).attr("rx", h / 2);
      });
  }

  const viewport = svg.select(".viewport");
  let drawnT = d3.zoomIdentity, baseT = null;
  const zoom = d3.zoom().scaleExtent([1, 10])
    .on("start", () => { mapEl.classList.add("moving"); hideTip(); })
    .on("zoom", e => {
      T = e.transform;
      const s = T.k / drawnT.k;
      viewport.attr("transform", `translate(${T.x - s * drawnT.x},${T.y - s * drawnT.y}) scale(${s})`);
    })
    .on("end", () => { mapEl.classList.remove("moving"); schedule(); });
  svg.call(zoom).on("dblclick.zoom", null);
  svg.on("click.dismiss", e => {
    if (e.target.closest(".hits, .line-labels, .project, .country.clickable")) return;
    if (panel.classList.contains("open")) closePanel();
  });

  const head = document.querySelector(".head");
  let insetTop = 0;
  const insetBottom = () => step ? tour.offsetHeight + 28 : narrow() ? (expandAll && H < 600 ? 16 : 64) : 62;
  const sheetOpen = () => narrow() && panel.classList.contains("open");
  const topEdge = () => sheetOpen() ? 68 : insetTop;
  const bottomEdge = () => H - (sheetOpen() ? panel.offsetHeight + 16 : insetBottom());
  function layout() {
    const { width, height } = mapEl.getBoundingClientRect(), top = head.offsetHeight;
    if (width === W && height === H && top === insetTop) return;
    W = width; H = height; insetTop = top;
    document.body.style.setProperty("--head", top + "px");
    svg.attr("viewBox", `0 0 ${W} ${H}`);
    const side = narrow() ? 14 : 60;
    proj.fitExtent([[side, insetTop + 12], [W - side, H - 50]], fitPts);
    baseT = null;
    zoom.translateExtent([[-W * 0.35, -H * 0.25], [W * 1.35, H * 1.25]]);
    schedule();
  }

  let moved = false;
  function showBeside(pts) {
    if (step) return;
    moved = true;
    const room = narrow() ? W : panel.getBoundingClientRect().left - mapEl.getBoundingClientRect().left;
    svg.transition().duration(reduceMotion ? 0 : 450).call(zoom.transform, fitTo(pts, room));
  }
  function fitTo(points, room = W) {
    if (!points.length) return d3.zoomIdentity;
    const xy = points.map(p => proj([p.lon, p.lat]));
    const [x0, x1] = d3.extent(xy, d => d[0]), [y0, y1] = d3.extent(xy, d => d[1]);
    const bx0 = narrow() ? 16 : 48, bx1 = room - (narrow() ? 16 : 40);
    const by0 = topEdge() + 16, by1 = bottomEdge();
    const k = Math.max(room < W ? 0.8 : 1, Math.min(room < W ? 3 : 4, (narrow() ? 0.97 : 0.82) * Math.min((bx1 - bx0) / Math.max(x1 - x0, 1), (by1 - by0) / Math.max(y1 - y0, 1))));
    return d3.zoomIdentity.translate((bx0 + bx1) / 2 - k * (x0 + x1) / 2, (by0 + by1) / 2 - k * (y0 + y1) / 2).scale(k);
  }

  let focusGroup = null;
  function setFocus(id) {
    focusGroup = id;
    mapEl.classList.toggle("has-focus", !!id);
    for (const sel of lineSets) sel.classed("focus", d => !!id && !d.isGroup && d.group === id);
    schedule();
  }
  function setActive(id) {
    activeId = id;
    mapEl.classList.toggle("has-active", !!id);
    for (const sel of lineSets) sel.classed("on", d => d.id === id);
    document.querySelectorAll(".rowbtn").forEach(b => b.classList.toggle("on", b.dataset.id === id));
    applyVisibility();
  }

  const lineMeta = d => d.isGroup ? `${live(d).length} items · click to open` : (d.chokepoint ? "Chokepoint · " : "") + (d.kind === "leak" ? "Export-control bypass" + (d.proof ? " · " + d.proof : "") : LEV_LABEL[d.leverage]) + " · " + (STATUS_LABEL[d.status] || d.status);
  function showTip(e, title, meta, body) { tip.innerHTML = `<b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ""}<span>${esc(meta)}</span>`; tip.style.display = "block"; moveTip(e); }
  const lineTip = d => d.isGroup ? typesOf(live(d)).map(([c, n]) => `${CATG_LABEL[c]} ${n}`).join(" · ") : d.tip;
  function moveTip(e) {
    const r = tip.getBoundingClientRect();
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + r.width > W - 8) x = e.clientX - r.width - 14;
    if (y + r.height > H - 8) y = e.clientY - r.height - 14;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.style.display = "none"; }

  // filters and list
  function applyFilters() {
    document.querySelectorAll("[data-f]").forEach(btn => {
      const f = btn.dataset.f;
      btn.querySelector(".n").textContent = f === "projects" ? DATA.projects.length : items.filter(d => d.kind === f && (cat === "all" || d.catg === cat)).length;
    });
    const visible = items.filter(filterOk);
    indexBtn.querySelector(".n").textContent = visible.length + listedProjects().length;
    renderIndex(visible);
    applyVisibility();
  }
  function rowHtml(it) {
    return `<li><button class="rowbtn" data-id="${esc(it.id)}"><span class="sw ${it.kind === "leak" ? "leak" : it.tier}"></span><span class="nm">${esc(it.name)}${it.chokepoint ? ` <span class="star-txt" title="Chokepoint">${STAR}</span>` : ""}</span><span class="st">${esc(STATUS_LABEL[it.status] || it.status)}</span></button></li>`;
  }
  function projectRowHtml(p) {
    return `<li><button class="rowbtn" data-project="${esc(p.id)}"><span class="pin"></span><span class="nm">${esc(p.name)}</span><span class="st">${esc(p.status[0].toUpperCase() + p.status.slice(1))}</span></button></li>`;
  }
  function wireRows(root) {
    root.querySelectorAll("[data-project]").forEach(b => {
      b.addEventListener("click", () => openProject(DATA.projects.find(p => p.id === b.dataset.project)));
    });
    root.querySelectorAll(".rowbtn[data-id]").forEach(b => {
      const it = lineById.get(b.dataset.id);
      b.addEventListener("pointerenter", () => setActive(it.id));
      b.addEventListener("pointerleave", () => setActive(selectedId));
      b.addEventListener("focus", () => { if (!restoringFocus) setActive(it.id); });
      b.addEventListener("blur", () => setActive(selectedId));
      b.addEventListener("click", () => { openItem(it); });
    });
  }
  function renderIndex(visible) {
    const query = searchItems.value.trim().toLowerCase();
    const matching = visible.filter(d => !query || [d.name, d.from.site, d.to.site, d.from.country, d.to.country, CAT_LABEL[d.category]].join(" ").toLowerCase().includes(query));
    const sites = listedProjects().filter(p => !query || [p.name, p.company, p.site, p.what, "United States"].join(" ").toLowerCase().includes(query));
    const html = ["blue", "red", "leak"].map(k => {
      const arr = matching.filter(d => d.kind === k);
      if (!arr.length) return "";
      return `<h3><span class="sw ${k === "blue" ? "us" : k === "red" ? "cn" : "leak"}"></span>${KIND_LABEL[k]} · ${arr.length}</h3><ul class="rows">${arr.map(rowHtml).join("")}</ul>`;
    }).join("") + (sites.length ? `<h3><span class="pin"></span>US manufacturing projects · ${sites.length}</h3><ul class="rows">${sites.map(projectRowHtml).join("")}</ul>` : "");
    indexList.innerHTML = html || `<p class="empty">No items match these filters.</p>`;
    wireRows(indexList);
  }
  function toggleIndex(open, restoreFocus = false) {
    if (open && narrow()) closePanel(false);
    indexEl.classList.toggle("open", open);
    indexBtn.setAttribute("aria-expanded", String(open));
    if (open) searchItems.focus({ preventScroll: true });
    else if (restoreFocus) indexBtn.focus({ preventScroll: true });
  }

  // detail panel
  function sourcesHtml(list) {
    return `<ol>${(list || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> <span class="date">${esc(s.date || "")}</span></li>`).join("")}</ol>`;
  }
  let panelTrigger = null;
  const closeDetails = document.getElementById("close");
  function openPanel(html) {
    if (!panel.classList.contains("open")) panelTrigger = document.activeElement;
    panelBody.innerHTML = html;
    panel.classList.add("open");
    panelBody.scrollTop = 0;
    if (narrow()) toggleIndex(false);
    closeDetails.focus({ preventScroll: true });
  }

  function closePanel(restoreFocus = true) {
    const hadFocus = panel.contains(document.activeElement);
    panel.classList.remove("open"); selectedId = null;
    if (moved) { moved = false; svg.transition().duration(reduceMotion ? 0 : 450).call(zoom.transform, homeView()); }
    setFocus(null);
    if (!expandAll) expanded.clear();
    setActive(null);
    if (restoreFocus && hadFocus) {
      const trigger = panelTrigger?.getClientRects().length ? panelTrigger : mapEl;
      restoringFocus = true;
      trigger.focus({ preventScroll: true });
      restoringFocus = false;
    }
    panelTrigger = null;
  }

  function openItem(d) {
    if (d.group !== focusGroup) setFocus(null);
    selectedId = d.id; setActive(d.id); hideTip();
    const chips = [
      d.kind === "leak" ? `<span class="chip leak">Export-control bypass</span>` : `<span class="chip ${d.tier}">${esc(LEV_LABEL[d.leverage])}</span>`,
      `<span class="chip">${esc(STATUS_LABEL[d.status] || d.status)}</span>`,
      d.proof ? `<span class="chip">${esc(d.proof)}</span>` : "",
      `<span class="chip">${esc(CAT_LABEL[d.category] || d.category)}</span>`,
      d.contested ? `<span class="chip warn">Contested</span>` : "",
      d.confidence === "low" ? `<span class="chip warn">Low confidence</span>` : "",
      d.chokepoint ? `<span class="chip choke">${STAR}Chokepoint</span>` : ""
    ].join("");
    openPanel(`
      <div class="chips">${chips}</div>
      <h2>${esc(d.name)}</h2>
      <p class="route">${d.pts.map(p => esc(p.site)).join(" → ")}</p>
      <dl>
        <div><dt>What it is</dt><dd>${esc(d.what_it_is)}</dd></div>
        <div><dt>Used for</dt><dd>${esc(d.used_for)}</dd></div>
        <div><dt>Status</dt><dd>${esc(d.status_detail)}</dd></div>
        <div><dt>Evidence</dt><dd>${esc(d.evidence)}</dd></div>
        ${d.chokepoint ? `<div><dt>Why it's a chokepoint</dt><dd>${esc(d.chokepoint_note)}${d.chokepoint_source ? ` <a href="${esc(d.chokepoint_source.url)}" target="_blank" rel="noopener noreferrer">Source</a>` : ""}</dd></div>` : ""}
        ${d.contested && d.contested_note ? `<div><dt>The other side</dt><dd>${esc(d.contested_note)}</dd></div>` : ""}
        <div><dt>Sources</dt><dd>${sourcesHtml(d.sources)}</dd></div>
      </dl>
      ${step === 0 && expanded.has(d.group) ? `<button class="btn" id="back-to-route">Back to ${esc(lineById.get(d.group).name)}</button>` : ""}`);
    if (!focusGroup) showBeside(d.pts);
    document.getElementById("back-to-route")?.addEventListener("click", () => openGroup(lineById.get(d.group)));
  }

  function openGroup(g) {
    selectedId = null; hideTip();
    expanded.clear();
    expanded.add(g.id);
    setFocus(g.id);
    setActive(null);
    const members = live(g);
    openPanel(`
      <div class="chips"><span class="chip ${g.kind === "leak" ? "leak" : g.tier}">${esc(g.kind === "leak" ? "Export-control bypass" : LEV_LABEL[g.members[0].leverage])}</span><span class="chip">${members.length} items</span></div>
      <h2>${esc(g.name)}</h2>
      <p class="route">${esc(g.from.site)} → ${esc(g.to.site)}</p>
      ${members.some(m => isBypass(m) && asiaStops(m).length > 1) ? `<p class="note">Past their first stop, routes share one line per hub into China. Select a route to see every stop.</p>` : ""}
      ${typesOf(members).map(([c, n]) => `<h3 class="type"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[c]}"/></svg>${esc(CATG_LABEL[c])} · ${n}</h3><ul class="rows">${members.filter(m => m.catg === c).map(rowHtml).join("")}</ul>`).join("")}`);
    wireRows(panelBody);
    showBeside(members.flatMap(m => m.pts));
  }

  function openProject(d) {
    setFocus(null);
    selectedId = null; setActive(null); hideTip();
    openPanel(`
      <div class="chips"><span class="chip us">US project</span><span class="chip">${esc(d.status)}</span></div>
      <h2>${esc(d.name)}</h2>
      <p class="route">${esc(d.company)} · ${esc(d.site)}</p>
      <dl>
        <div><dt>What it makes</dt><dd>${esc(d.what)}</dd></div>
        <div><dt>Gap it closes</dt><dd>${esc(d.closes_gap)}</dd></div>
        <div><dt>Status</dt><dd>${esc(d.status_detail)}</dd></div>
        <div><dt>Sources</dt><dd>${sourcesHtml(d.sources)}</dd></div>
      </dl>`);
    showBeside([d, HUB["United States"]]);
  }

  function openCountry(f) {
    setFocus(null);
    selectedId = null; setActive(null); hideTip();
    const info = countryInfo[f.id];
    const rel = byNum[f.id] || { out: [], in: [], via: [] };
    const group = groupById[f.id];
    const list = (title, arr) => arr.length ? `<h3>${title} · ${arr.length}</h3><ul class="rows">${arr.map(rowHtml).join("")}</ul>` : "";
    openPanel(`
      <div class="chips">${group ? `<span class="chip ${group === "china" || group === "partner" ? "cn" : group === "transit" ? "leak" : group}">${esc(GROUP_LABEL[group])}</span>` : ""}</div>
      <h2>${esc(f.properties.name)}</h2>
      ${info && info.reason ? `<p class="route">${esc(info.reason)}${info.source ? ` · <a href="${esc(info.source)}" target="_blank" rel="noopener noreferrer">source</a>` : ""}</p>` : ""}
      ${list("Lines out", rel.out)}${list("Lines in", rel.in)}${list("Passes through", rel.via)}
      ${!rel.out.length && !rel.in.length && !rel.via.length ? `<p class="route">No tracked lines start, end or pass through here.</p>` : ""}`);
    wireRows(panelBody);
  }

  // guided tour
  const stepMeta = document.getElementById("step-meta"), stepTitle = document.getElementById("step-title"), stepText = document.getElementById("step-text");
  const prevBtn = document.getElementById("prev"), nextBtn = document.getElementById("next"), expandBtn = document.getElementById("expand-all"), groupBtn = document.getElementById("group-all"), routeView = document.getElementById("route-view");
  const tour = document.getElementById("tour");
  const tourBtn = document.getElementById("start-tour");

  const pacificPts = arr => arr.filter(isPacific).flatMap(l => l.pts);
  // small screens zoom to the Pacific so the lanes have room for names
  const cramped = () => { const x = lon => proj([lon, 35])[0]; return x(-140) - x(153) < 200; };
  const homeView = () => expandAll && cramped() ? fitTo(pacificPts(items.filter(filterOk))) : d3.zoomIdentity;

  function tourView(n) {
    const s = STEPS[n];
    const inStep = items.filter(d => s.test?.(d) && filterOk(d)), pacific = cramped() ? pacificPts(inStep) : [];
    if (pacific.length && s.alsoShow) pacific.push(s.alsoShow);
    const pts = pacific.length ? pacific : s.projects ? DATA.projects : items.filter(d => s.test?.(d) && filterOk(d)).flatMap(d => d.pts);
    return n === 0 ? homeView() : fitTo(pts);
  }

  function goStep(n) {
    step = n;
    closePanel(false);
    const s = STEPS[n];
    tour.hidden = n === 0;
    tourBtn.setAttribute("aria-expanded", String(n > 0));
    stepMeta.textContent = n ? `Step ${n} of ${STEPS.length - 1}` : "";
    stepTitle.textContent = n ? s.title : "";
    stepText.textContent = n ? s.text : "";
    prevBtn.disabled = n <= 1;
    nextBtn.textContent = n === STEPS.length - 1 ? "Done" : "Next";
    routeView.hidden = n !== 0;
    document.body.classList.toggle("touring", n > 0);
    mapEl.classList.toggle("step-projects", !!s.projects);
    layout();
    svg.transition().duration(reduceMotion ? 0 : 400).call(zoom.transform, tourView(n));
    if (n) stepTitle.focus({ preventScroll: true });
  }

  function endTour() {
    goStep(0);
    tourBtn.focus({ preventScroll: true });
  }

  tourBtn.addEventListener("click", () => step ? endTour() : goStep(1));
  document.getElementById("end-tour").addEventListener("click", endTour);
  prevBtn.addEventListener("click", () => goStep(step - 1));
  nextBtn.addEventListener("click", () => step === STEPS.length - 1 ? endTour() : goStep(step + 1));
  for (const [btn, all] of [[groupBtn, false], [expandBtn, true]]) btn.addEventListener("click", () => {
    expandAll = all;
    closePanel(false);
    applyVisibility();
    if (cramped()) svg.transition().duration(reduceMotion ? 0 : 400).call(zoom.transform, homeView());
  });

  closeDetails.addEventListener("click", () => closePanel());
  document.getElementById("index-close").addEventListener("click", () => toggleIndex(false, true));
  indexBtn.addEventListener("click", () => toggleIndex(!indexEl.classList.contains("open")));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { if (panel.classList.contains("open")) closePanel(); else if (indexEl.classList.contains("open")) toggleIndex(false, true); }
  });
  searchItems.addEventListener("input", () => renderIndex(items.filter(filterOk)));
  catSelect.addEventListener("change", () => {
    cat = catSelect.value;
    layout();
    closePanel(false);
    applyFilters();
  });
  document.querySelectorAll("[data-f]").forEach(btn => {
    const f = btn.dataset.f;
    btn.addEventListener("click", () => {
      const on = btn.getAttribute("aria-pressed") !== "true";
      btn.setAttribute("aria-pressed", String(on));
      if (f in kindOn) { kindOn[f] = on; closePanel(false); applyFilters(); } else { projectsOn = on; mapEl.classList.toggle("hide-" + f, !on); applyFilters(); }
    });
  });

  document.getElementById("zin").addEventListener("click", () => svg.transition().duration(reduceMotion ? 0 : 200).call(zoom.scaleBy, 1.6));
  document.getElementById("zout").addEventListener("click", () => svg.transition().duration(reduceMotion ? 0 : 200).call(zoom.scaleBy, 1 / 1.6));
  document.getElementById("zreset").addEventListener("click", () => svg.transition().duration(reduceMotion ? 0 : 200).call(zoom.transform, homeView()));

  const resizeObserver = new ResizeObserver(() => {
    const { width, height } = mapEl.getBoundingClientRect();
    if (width === W && height === H && head.offsetHeight === insetTop) return;
    layout();
    applyVisibility();
    svg.call(zoom.transform, tourView(step));
  });
  resizeObserver.observe(mapEl);
  resizeObserver.observe(head);
  goStep(0);
  applyFilters();
  mapStatus.hidden = true;
})();
