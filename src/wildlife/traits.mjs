// One JSON record per persistent animal. Pure functions, no renderer dependencies.
export const profiles = {
  bear: { file: "BlackBear", shoulder: 1.04, length: 1.63, width: 0.58, population: "bear", mature: 6 },
  deer: {
    file: "WhitetailBuck",
    shoulder: 0.912,
    length: 1.61,
    width: 0.382,
    population: "deer",
    mature: 5,
    rack: "beam",
    socket: [-0.575, 1.004, 0.041],
    bone: "Head",
    maxSide: 7,
    units: 1,
  },
  moose: {
    file: "BullMoose",
    shoulder: 1.89,
    length: 3.08,
    width: 0.677,
    population: "moose",
    mature: 7,
    rack: "palm",
    socket: [-1.032, 1.507, 0.061],
    bone: "Head",
    maxSide: 13,
    units: 1,
  },
};
export function registerSpecies(id, config) {
  if (!/^[a-z][a-z0-9_-]+$/.test(id) || id in profiles) throw Error("Use a unique species ID");
  const p = { ...profiles[config.rack === "palm" ? "moose" : "deer"], ...config };
  if (
    !["beam", "palm"].includes(p.rack) ||
    !p.socket?.every(Number.isFinite) ||
    p.socket.length !== 3 ||
    !p.bone ||
    !(p.units > 0) ||
    !config.file ||
    !(p.maxSide >= 1 && p.maxSide <= (p.rack === "palm" ? 13 : 7))
  )
    throw Error("Invalid antler profile");
  profiles[id] = p;
}
export const clamp = (v, l, h) => Math.min(h, Math.max(l, v));
// Separate named streams keep a change to body condition from rerolling the rack.
export function random(seed, stream) {
  let h = 2166136261;
  for (const c of String(seed) + "|" + stream) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Tier frequencies and live-weight curves are gameplay choices. See README.
export const odds = [0.08, 0.15, 0.22, 0.21, 0.15, 0.1, 0.06, 0.024, 0.005, 0.001];
export const populations = {
  bear: {
    reference: 250,
    centers: [138, 177, 212, 247, 288, 334, 396, 471, 548, 626],
    bounds: [105, 699],
    coats: { black: 58, coal: 28, umber: 12.5, cinnamon: 1.5 },
  },
  deer: {
    reference: 195,
    centers: [121, 149, 174, 198, 221, 248, 275, 303, 335, 372],
    bounds: [96, 414],
    coats: { autumn: 50, tawny: 24, gray: 21, russet: 4.7, piebald: 0.3 },
  },
  moose: {
    reference: 1106,
    centers: [710, 820, 930, 1020, 1110, 1195, 1280, 1385, 1500, 1620],
    bounds: [580, 1760],
    coats: { chocolate: 51, dark: 30, grizzled: 15, copper: 4 },
  },
};
export function freshSeed() {
  if (!globalThis.crypto?.getRandomValues) throw Error("Need Web Crypto or an explicit seed");
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) =>
    v.toString(16).padStart(8, "0"),
  ).join("");
}
function roll(entries, u) {
  const total = Object.values(entries).reduce((a, b) => a + b, 0);
  let t = u * total;
  for (const [k, w] of Object.entries(entries)) if ((t -= w) < 0) return k;
  return Object.keys(entries).at(-1);
}
export function describe(input = {}) {
  const species = input.species ?? "deer";
  if (!Object.hasOwn(profiles, species)) throw Error("Unknown species " + species);
  if (input.version != null && input.version !== 1) throw Error("Unsupported animal record version");
  const p = profiles[species],
    seed = String(input.seed ?? freshSeed());
  const number = (v, f, l, h) => {
    if (v == null) return clamp(f, l, h);
    if (!Number.isFinite(v)) throw TypeError("Expected a finite numeric trait");
    return clamp(v, l, h);
  };
  const r = random(seed, species + "/body"),
    bell = () => r() + r() + r() - 1.5;
  const year = Math.trunc(number(input.year, 0, 0, 99999));
  const pop = populations[p.population];
  const difficulty = Math.round(
    number(input.difficulty, 1 + Number(roll(odds, random(seed, species + "/tier")())), 1, 10),
  );
  const level = (difficulty - 1) / 9;
  const age = number(input.age, Math.round(1.9 + level * (p.mature + 3) + 1.45 * bell()), 1, 30);
  const condition = number(input.condition, 0.43 + 0.36 * level + 0.21 * bell(), 0, 1);
  const size = number(input.size, 1, 0.65, 1.4);
  const maturity = clamp((age - 1) / (p.mature - 1), 0, 1);
  const centers = pop.centers,
    center = centers[difficulty - 1];
  const step = ((centers[difficulty] ?? pop.bounds[1]) - (centers[difficulty - 2] ?? pop.bounds[0])) / 2;
  const weightLb =
    Math.round(
      clamp((center + step * (0.72 * bell() + 0.51 * (condition - 0.55))) * size ** 3, ...pop.bounds) *
        10,
    ) / 10;
  const ratio = weightLb / pop.reference;
  // Heavy bears put on more girth than height. Preserve the volume ratio exactly.
  const long = ratio ** 0.315 * (1 + 0.036 * bell()),
    high =
      ratio ** (p.population === "bear" ? 0.165 : 0.2) *
      (1 + 0.032 * bell() - 0.072 * (condition - 0.55));
  const scale = [long, high, ratio / (long * high)];
  const fur = random(seed, species + "/fur"),
    coat = input.coat ?? roll(pop.coats, fur());
  if (!Object.hasOwn(pop.coats, coat)) throw Error("Unknown coat " + coat);
  const marking = random(seed, species + "/marking");
  const appearance = {
    coat,
    blaze: p.population === "bear" && marking() < 0.25,
    pattern: [marking() * 63, marking() * 63, marking() * 63],
    shade: 0.87 + marking() * 0.29,
    warmth: 0.92 + marking() * 0.16,
  };
  const src = input.rack ?? {},
    cfg = { mode: p.rack ? (src.mode ?? "dynamic") : "none" };
  if (!["none", "dynamic", "stock"].includes(cfg.mode)) throw Error("Invalid rack mode");
  let rack = null;
  if (cfg.mode === "dynamic") {
    const g = random(seed, species + "/genetics"),
      y = random(seed, species + "/year/" + year);
    const quality = number(src.quality, 0.2 + 0.68 * g() + 0.12 * g(), 0, 1);
    const score = clamp(
      0.057 +
        0.255 * maturity +
        0.285 * quality +
        0.115 * condition +
        0.354 * level +
        0.09 * (y() - 0.5) -
        Math.max(0, age - p.mature - 3) * 0.043,
      0.08,
      1.04,
    );
    const growth = number(src.growth, 1, 0, 1);
    const asymmetry = number(src.asymmetry, 0.035 + 0.1 * g(), 0, 0.38);
    const target = Math.round(1 + (p.maxSide - 1) * Math.pow(score, 1.65));
    const total = src.points == null ? null : Math.round(number(src.points, 0, 0, p.maxSide * 2));
    const auto = [target, target + (y() < 0.26 ? (y() < 0.5 ? -1 : 1) : 0)];
    const sides = total === null ? auto : [Math.ceil(total / 2), Math.floor(total / 2)];
    const left = Math.round(number(src.left, sides[0], total === null ? 1 : 0, p.maxSide));
    const right = Math.round(number(src.right, sides[1], total === null ? 1 : 0, p.maxSide));
    const velvet = src.velvet ?? (growth > 0 && growth < 0.96);
    if (typeof velvet !== "boolean") throw TypeError("velvet must be boolean");
    const spread = number(src.spread, 1, 0.55, 1.5),
      height = number(src.height, 1, 0.55, 1.55);
    const thickness = number(src.thickness, 1, 0.65, 1.6),
      palm = number(src.palm, 1, 0.5, 1.5);
    // Keep requested overrides separate from derived values for future growth.
    for (const k of [
      "quality",
      "growth",
      "asymmetry",
      "points",
      "left",
      "right",
      "velvet",
      "spread",
      "height",
      "thickness",
      "palm",
    ])
      if (src[k] != null) cfg[k] = src[k];
    const vigor = 0.47 + 0.61 * score;
    rack = {
      growth,
      quality,
      velvet,
      score,
      left: growth ? left : 0,
      right: growth ? right : 0,
      asymmetry,
      spread: spread * vigor * (0.92 + 0.19 * g()),
      height: height * vigor * (0.88 + 0.27 * g()),
      thickness: thickness * (0.59 + 0.47 * score) * (0.92 + 0.17 * g()),
      palm: palm * (0.63 + 0.44 * score) * (0.9 + 0.23 * g()),
      sweep: 0.87 + 0.24 * g(),
      curve: 0.82 + 0.35 * g(),
      tone: g(),
      annual: year,
    };
  }
  const record = { version: 1, species, seed, year, age, size, condition, difficulty, coat, rack: cfg };
  return {
    record,
    scale,
    rack,
    weightLb,
    appearance,
    dimensions: {
      length: p.length * scale[0],
      shoulder: p.shoulder * scale[1],
      width: p.width * scale[2],
    },
  };
}
