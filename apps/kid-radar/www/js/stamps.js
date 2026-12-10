/* stamps.js - Stamp Mode: tap the map to drop stickers. Tap a sticker to pop it off.
 * Stickers persist between visits (localStorage). Only one Home Base allowed.
 */
window.KR = window.KR || {};

KR.Stamps = class Stamps {
  static TOOLS = {
    home:    { emoji: "🏰", name: "Home Base", unique: true },
    duck:    { emoji: "🦆", name: "Rubber Ducky" },
    bolt:    { emoji: "⚡", name: "Lightning" },
    rainbow: { emoji: "🌈", name: "Rainbow" }
  };

  constructor(map, { onPlace, onRemove } = {}) {
    this.map = map;
    this.onPlace = onPlace || (() => {});
    this.onRemove = onRemove || (() => {});
    this.tool = "home";
    this.active = false;
    this.items = []; // { id, tool, lat, lng, marker }
    this.key = KR.config.storageKeys.stamps;
    this._restore();
    map.on("click", (e) => { if (this.active) this.place(this.tool, e.latlng.lat, e.latlng.lng, true); });
  }

  setActive(on) {
    this.active = !!on;
    this.map.getContainer().classList.toggle("stamp-mode", this.active);
  }

  setTool(tool) { if (Stamps.TOOLS[tool]) this.tool = tool; }

  get home() { return this.items.find((i) => i.tool === "home") || null; }

  place(tool, lat, lng, fresh = false) {
    const def = Stamps.TOOLS[tool];
    if (!def) return null;
    if (def.unique) this.items.filter((i) => i.tool === tool).forEach((i) => this._remove(i, false));
    const item = { id: Date.now() + Math.random(), tool, lat, lng };
    item.marker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: "stamp" + (fresh ? " stamp-drop" : ""),
        html: `<span>${def.emoji}</span>`,
        iconSize: [56, 56],
        iconAnchor: [28, 48]
      }),
      keyboard: false,
      riseOnHover: true
    }).addTo(this.map);
    item.marker.on("click", (ev) => {
      L.DomEvent.stopPropagation(ev);
      this._remove(item, true);
    });
    this.items.push(item);
    this._save();
    if (fresh) this.onPlace(item, def);
    return item;
  }

  clear() {
    [...this.items].forEach((i) => this._remove(i, false));
    this._save();
  }

  _remove(item, notify) {
    this.map.removeLayer(item.marker);
    this.items = this.items.filter((i) => i !== item);
    this._save();
    if (notify) this.onRemove(item, Stamps.TOOLS[item.tool]);
  }

  _save() {
    KR.store.set(this.key, this.items.map(({ tool, lat, lng }) => ({ tool, lat, lng })));
  }

  _restore() {
    const saved = KR.store.get(this.key, []);
    if (Array.isArray(saved)) saved.forEach((s) => {
      if (Stamps.TOOLS[s.tool] && isFinite(s.lat) && isFinite(s.lng)) this.place(s.tool, s.lat, s.lng, false);
    });
  }
};
