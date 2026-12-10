/* KidRadar config - every tunable lives here. Nothing else should hard-code URLs or numbers. */
window.KR = window.KR || {};

KR.config = {
  // Default view: all of Pennsylvania. No real home location in public code; the kids' 🏰 Home Base
  // sticker (saved on the tablet) or "Find Me" GPS takes them to their own town.
  home: { lat: 40.9, lng: -77.7, zoom: 7 },
  minZoom: 3,
  maxZoom: 12,

  // Animation
  frameMs: 600,        // time per radar frame while playing
  endPauseMs: 1600,    // linger on "Right now!" before looping
  radarOpacity: 0.78,

  // Data refresh
  refreshMs: 5 * 60 * 1000,

  // Android build: Google Play's Families policy bars kids-only apps from requesting location.
  // false = Play-safe: the 📍 button becomes "Go Home" (flies to the 🏰 Home Base sticker).
  // true  = sideload/family build with GPS. Flip with: node scripts/set-location.mjs on|off
  nativeLocation: false,

  // Which radar source to start on: "usa" (sharp, close-up, US only) or "world" (blurry up close, worldwide)
  defaultSource: "usa",

  basemaps: [
    {
      // CARTO Voyager: bright, low-clutter, good for kids. Free for non-commercial use with attribution.
      url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd"
    },
    {
      // Fallback only. OSM's tile policy discourages heavy app use - don't make this the default.
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      subdomains: ""
    }
  ],

  sources: {
    usa: {
      label: "USA Close-Up",
      emoji: "🇺🇸",
      // Iowa Environmental Mesonet NEXRAD mosaic (NWS radars). Frames: now, 5, 10 ... 55 minutes ago.
      tileBase: "https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/",
      layer: "nexrad-n0q-900913",
      minutesBack: [55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0],
      maxNativeZoom: 9, // radar is ~1 km resolution; asking for z10+ just burns requests
      attribution: 'Radar: <a href="https://mesonet.agron.iastate.edu/">Iowa Environmental Mesonet</a> / NWS',
      legend: [
        { color: "#02c502", label: "Sprinkles", tip: "Light rain. Rain boots optional!" },
        { color: "#fdf802", label: "Puddle Stomping", tip: "Real rain. Grab boots and a coat." },
        { color: "#fd0000", label: "Big Storm", tip: "Heavy rain. Watch it from inside!" },
        { color: "#f800fd", label: "Wild Weather", tip: "Super strong storm. Stay with a grown-up." }
      ]
    },
    world: {
      label: "Whole World",
      emoji: "🌍",
      // RainViewer free tier (since Jan 2026): Universal Blue only, max zoom 7, 100 req/IP/min, attribution REQUIRED.
      api: "https://api.rainviewer.com/public/weather-maps.json",
      tileSize: 256,
      color: 2,          // Universal Blue - the only free scheme left
      options: "1_1",    // smooth_snow
      maxFrames: 7,      // last hour only; keeps us well under the 100 req/min limit
      maxNativeZoom: 7,
      attribution: 'Weather data by <a href="https://www.rainviewer.com/">RainViewer</a>',
      legend: [
        { color: "#00a3e0", label: "Sprinkles", tip: "Light rain. Rain boots optional!" },
        { color: "#005588", label: "Puddle Stomping", tip: "Real rain. Grab boots and a coat." },
        { color: "#ffaa00", label: "Big Storm", tip: "Heavy rain. Watch it from inside!" },
        { color: "#ff77ff", label: "Wild Weather", tip: "Super strong storm. Stay with a grown-up." }
      ]
    }
  },

  // NWS alerts (US only). Used when a stamp is placed or Find Me succeeds.
  alertsApi: "https://api.weather.gov/alerts/active?point=",
  alertsCacheMs: 5 * 60 * 1000,

  storageKeys: {
    stamps: "kr.stamps.v1",
    settings: "kr.settings.v1"
  }
};
