// One JSON record per persistent animal. Pure functions, no renderer dependencies.
import { DINO } from "../sim/dinos.js";
const small = (file, population, biome, shoulder, length, width, overall, mature, endAge) => ({
  file,
  population,
  biome,
  shoulder,
  length,
  width,
  overall,
  mature,
  endAge,
  adult: 1,
  bone: "Head",
});
export const profiles = {
  akmoose: {"file": "AlaskaMoose", "population": "akmoose", "biome": "Alaska", "shoulder": 2.02, "length": 3.1583, "width": 0.866, "overall": 2.0216, "mature": 8, "endAge": 18, "adult": 3, "bone": "Head", "rack": "scaled", "crown": "beam"},
  caribou: {"file": "Caribou", "population": "caribou", "biome": "Alaska", "shoulder": 1.28, "length": 2.4468, "width": 0.5459, "overall": 1.3516, "mature": 6, "endAge": 15, "adult": 3, "bone": "Head", "rack": "scaled", "crown": "beam"},
  dall: {"file": "DallSheep", "population": "dall", "biome": "Alaska", "shoulder": 0.95, "length": 1.4136, "width": 0.3688, "overall": 1.0266, "mature": 9, "endAge": 16, "adult": 3, "bone": "Head", "rack": "scaled", "crown": "horn"},
  grizzly: {"file": "AlaskaGrizzly", "population": "grizzly", "biome": "Alaska", "shoulder": 1.29, "length": 2.0157, "width": 0.6545, "overall": 1.3062, "mature": 12, "endAge": 27, "adult": 3, "bone": "Head"},
  wolf: {"file": "GrayWolf", "population": "wolf", "biome": "Alaska", "shoulder": 0.83, "length": 1.4017, "width": 0.2723, "overall": 0.9346, "mature": 5, "endAge": 12, "adult": 3, "bone": "Head"},
  arcticfox: {"file": "ArcticFox", "population": "arcticfox", "biome": "Alaska", "shoulder": 0.31, "length": 0.5449, "width": 0.1243, "overall": 0.3398, "mature": 3, "endAge": 8, "adult": 2, "bone": "Head"},
  ptarmigan: {"file": "WillowPtarmigan", "population": "ptarmigan", "biome": "Alaska", "shoulder": 0.222, "length": 0.4368, "width": 0.1491, "overall": 0.3028, "mature": 2, "endAge": 6, "adult": 1, "bone": "Head"},
  bison: {"file": "PlainsBison", "population": "bison", "biome": "Alaska", "shoulder": 1.82, "length": 2.7678, "width": 0.8525, "overall": 1.8415, "mature": 8, "endAge": 22, "adult": 3, "bone": "Head", "rack": "scaled", "crown": "horn"},

  rhino: { ...small("WhiteRhino", "rhino", "Savanna", 1.8, 3.674, 1.072, 1.8, 16, 44), rack: "scaled", adult: 7, crown: "horn" },
  coyote: small("EasternCoyote", "coyote", "Maine", 0.64, 1.196, 0.207, 0.7453, 4, 13),
  hog: { ...small("FeralHog", "hog", "Texas", 0.88, 1.556, 0.41, 0.8909, 6, 15), rack: "scaled", adult: 2, crown: "tusk" },
  axis: { ...small("AxisStag", "axis", "Texas", 0.945, 1.547, 0.347, 1.5203, 6, 15), rack: "scaled", adult: 2, crown: "beam" },
  pronghorn: { ...small("Pronghorn", "pronghorn", "Texas", 0.91, 1.308, 0.298, 1.2347, 5, 13), rack: "scaled", adult: 2, crown: "prong" },
  javelina: small("CollaredPeccary", "javelina", "Texas", 0.545, 0.872, 0.207, 0.5571, 5, 13),
  bobcat: small("Bobcat", "bobcat", "Texas", 0.54, 1.072, 0.207, 0.6402, 4, 13),
  jackrabbit: small("BlacktailJackrabbit", "jackrabbit", "Texas", 0.24, 0.52, 0.14, 0.4042, 2, 6),
  mallard: small("Mallard", "mallard", "Maine", 0.219, 0.563, 0.144, 0.367, 2, 6),
  blackduck: small("AmericanBlackDuck", "blackduck", "Maine", 0.219, 0.563, 0.144, 0.367, 2, 6),
  yellowbill: small("YellowBilledDuck", "yellowbill", "Savanna", 0.21, 0.539, 0.138, 0.352, 2, 6),
  woodduck: small("WoodDuck", "woodduck", "Maine", 0.184, 0.511, 0.121, 0.307, 2, 6),
  pintail: small("NorthernPintail", "pintail", "Alaska", 0.209, 0.648, 0.127, 0.403, 2, 6),
  teal: small("GreenWingedTeal", "teal", "Maine", 0.145, 0.374, 0.095, 0.241, 2, 6),
  canada: small("CanadaGoose", "canada", "Maine", 0.362, 0.938, 0.225, 0.804, 2, 6),
  snow: small("SnowGoose", "snow", "Alaska", 0.309, 0.773, 0.192, 0.593, 2, 6),
  egyptian: small("EgyptianGoose", "egyptian", "Savanna", 0.35, 0.741, 0.182, 0.633, 2, 6),
  grouse: small("RuffedGrouse", "grouse", "Maine", 0.204, 0.48, 0.13, 0.295, 2, 6),
  dove: small("MourningDove", "dove", "Texas", 0.105, 0.358, 0.068, 0.165, 2, 6),
  bobwhite: small("NorthernBobwhite", "bobwhite", "Texas", 0.154, 0.204, 0.07, 0.1569, 2, 5),
  snowshoe: small("SnowshoeHare", "snowshoe", "Maine", 0.218, 0.495, 0.148, 0.345, 2, 6),
  fox: small("RedFox", "fox", "Maine", 0.412, 0.826, 0.15, 0.535, 3, 8),
  turkey: small("WildTurkey", "turkey", "Maine", 0.631, 1.11, 0.39, 0.745, 3, 8),
  scrub: small("ScrubHare", "scrub", "Savanna", 0.253, 0.575, 0.168, 0.433, 2, 6),
  guinea: small("HelmetedGuineafowl", "guinea", "Savanna", 0.326, 0.517, 0.199, 0.364, 3, 8),
  duiker: {
    ...small("CommonDuiker", "duiker", "Savanna", 0.5, 0.868, 0.225, 0.644, 4, 10),
    rack: "spike",
    socket: [-0.2976, 0.5432, 0.0315],
    units: 1,
  },

  buffalo: {
    file: "CapeBuffalo",
    shoulder: 1.55,
    length: 2.41,
    width: 0.815,
    population: "buffalo",
    mature: 9,
    adult: 5,
    endAge: 20,
    bone: "Head",
    rack: "boss",
    socket: [-0.833, 1.413, 0.004],
    units: 1,
  },
  kudu: {
    file: "GreaterKudu",
    shoulder: 1.42,
    length: 2.065,
    width: 0.54,
    population: "kudu",
    mature: 6,
    adult: 4,
    endAge: 15,
    bone: "Head",
    rack: "spiral",
    socket: [-0.781, 1.572, 0.055],
    units: 1,
  },
  elephant: {
    file: "AfricanElephant",
    shoulder: 3.25,
    length: 4.4,
    width: 1.66,
    population: "elephant",
    mature: 42,
    adult: 19,
    endAge: 62,
    bone: "Head",
    rack: "tusk",
    socket: [-1.727, 2.146, 0.323],
    units: 1,
  },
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
  akmoose: {"reference": 1350, "bounds": [820, 1730], "centers": [873.0, 992.25, 1111.5, 1230.75, 1350.0, 1419.16, 1488.32, 1557.48, 1626.64, 1695.8], "coats": {"chocolate": 54, "espresso": 24, "grizzled": 16, "dark": 6}},
  caribou: {"reference": 365, "bounds": [205, 575], "centers": [221.0, 257.0, 293.0, 329.0, 365.0, 403.22, 441.44, 479.66, 517.88, 556.1], "coats": {"autumn": 54, "tawny": 24, "smoke": 16, "dark": 6}},
  dall: {"reference": 189, "bounds": [125, 250], "centers": [131.4, 145.8, 160.2, 174.6, 189.0, 200.102, 211.204, 222.306, 233.408, 244.51], "coats": {"pearl": 54, "sand": 24, "silver": 16, "stone": 6}},
  grizzly: {"reference": 560, "bounds": [280, 1030], "centers": [308.0, 371.0, 434.0, 497.0, 560.0, 645.54, 731.08, 816.62, 902.16, 987.7], "coats": {"chocolate": 46, "grizzled": 38, "dark": 16}},
  wolf: {"reference": 104, "bounds": [64, 163], "centers": [68.0, 77.0, 86.0, 95.0, 104.0, 114.738, 125.476, 136.214, 146.952, 157.69], "coats": {"agouti": 54, "silver": 24, "dark": 16, "tawny": 6}},
  arcticfox: {"reference": 9, "bounds": [5, 18], "centers": [5.4, 6.3, 7.2, 8.1, 9.0, 10.638, 12.276, 13.914, 15.552, 17.19], "coats": {"pearl": 54, "silver": 24, "stone": 16, "smoky": 6}},
  ptarmigan: {"reference": 1.37, "bounds": [0.84, 1.88], "centers": [0.893, 1.0123, 1.1315, 1.2508, 1.37, 1.4628, 1.5556, 1.6485, 1.7413, 1.8341], "coats": {"bronze": 54, "umber": 24, "sepia": 16, "stone": 6}},
  bison: {"reference": 1650, "bounds": [1010, 2290], "centers": [1074.0, 1218.0, 1362.0, 1506.0, 1650.0, 1766.48, 1882.96, 1999.44, 2115.92, 2232.4], "coats": {"chocolate": 54, "espresso": 24, "copper": 16, "dark": 6}},

  rhino: {"reference": 4900, "bounds": [3400, 7100], "centers": [3580.0, 3910.0, 4240.0, 4570.0, 4900.0, 5296.0, 5692.0, 6088.0, 6484.0, 6880.0], "coats": {"slate": 54, "granite": 24, "ochre": 16, "wet": 6}},
  coyote: {"reference": 38, "bounds": [23, 57], "centers": [24.8, 28.1, 31.4, 34.7, 38.0, 41.42, 44.84, 48.26, 51.68, 55.1], "coats": {"agouti": 54, "gray": 24, "tawny": 16, "dark": 6}},
  hog: {"reference": 205, "bounds": [90, 410], "centers": [103.8, 129.1, 154.4, 179.7, 205.0, 241.9, 278.8, 315.7, 352.6, 389.5], "coats": {"chocolate": 54, "coal": 24, "copper": 16, "grizzled": 6}},
  axis: {"reference": 173, "bounds": [115, 245], "centers": [121.96, 134.72, 147.48, 160.24, 173.0, 185.96, 198.92, 211.88, 224.84, 237.8], "coats": {"chestnut": 54, "tawny": 24, "smoke": 16, "russet": 6}},
  pronghorn: {"reference": 122, "bounds": [87, 162], "centers": [91.2, 98.9, 106.6, 114.3, 122.0, 129.2, 136.4, 143.6, 150.8, 158.0], "coats": {"fawn": 54, "sand": 24, "smoke": 16, "tawny": 6}},
  javelina: {"reference": 48, "bounds": [32, 68], "centers": [33.92, 37.44, 40.96, 44.48, 48.0, 51.6, 55.2, 58.8, 62.4, 66.0], "coats": {"agouti": 54, "coal": 24, "umber": 16, "ash": 6}},
  bobcat: {"reference": 24, "bounds": [14, 39], "centers": [15.2, 17.4, 19.6, 21.8, 24.0, 26.7, 29.4, 32.1, 34.8, 37.5], "coats": {"agouti": 54, "sand": 24, "gray": 16, "russet": 6}},
  jackrabbit: {"reference": 5.7, "bounds": [3.5, 8.2], "centers": [3.764, 4.248, 4.732, 5.216, 5.7, 6.15, 6.6, 7.05, 7.5, 7.95], "coats": {"agouti": 54, "honey": 24, "stone": 16, "bark": 6}},
mallard: {"reference": 2.7, "bounds": [2.106, 3.294], "centers": [2.16, 2.268, 2.376, 2.484, 2.592, 2.713, 2.835, 2.957, 3.078, 3.2], "coats": {"natural": 100}},
   blackduck: {"reference": 2.7, "bounds": [2.106, 3.294], "centers": [2.16, 2.268, 2.376, 2.484, 2.592, 2.713, 2.835, 2.957, 3.078, 3.2], "coats": {"natural": 100}},
   yellowbill: {"reference": 2.1, "bounds": [1.638, 2.562], "centers": [1.68, 1.764, 1.848, 1.932, 2.016, 2.111, 2.205, 2.3, 2.394, 2.489], "coats": {"natural": 100}},
   woodduck: {"reference": 1.5, "bounds": [1.17, 1.83], "centers": [1.2, 1.26, 1.32, 1.38, 1.44, 1.507, 1.575, 1.643, 1.71, 1.778], "coats": {"natural": 100}},
   pintail: {"reference": 2.2, "bounds": [1.716, 2.684], "centers": [1.76, 1.848, 1.936, 2.024, 2.112, 2.211, 2.31, 2.409, 2.508, 2.607], "coats": {"natural": 100}},
   teal: {"reference": 0.75, "bounds": [0.585, 0.915], "centers": [0.6, 0.63, 0.66, 0.69, 0.72, 0.754, 0.788, 0.821, 0.855, 0.889], "coats": {"natural": 100}},
   canada: {"reference": 9.2, "bounds": [7.176, 11.224], "centers": [7.36, 7.728, 8.096, 8.464, 8.832, 9.246, 9.66, 10.074, 10.488, 10.902], "coats": {"natural": 100}},
   snow: {"reference": 5.6, "bounds": [4.368, 6.832], "centers": [4.48, 4.704, 4.928, 5.152, 5.376, 5.628, 5.88, 6.132, 6.384, 6.636], "coats": {"natural": 100}},
   egyptian: {"reference": 4.6, "bounds": [3.588, 5.612], "centers": [3.68, 3.864, 4.048, 4.232, 4.416, 4.623, 4.83, 5.037, 5.244, 5.451], "coats": {"natural": 100}},
   grouse: {"reference": 1.3, "bounds": [1.014, 1.586], "centers": [1.04, 1.092, 1.144, 1.196, 1.248, 1.306, 1.365, 1.423, 1.482, 1.541], "coats": {"natural": 100}},
   dove: {"reference": 0.28, "bounds": [0.218, 0.342], "centers": [0.224, 0.235, 0.246, 0.258, 0.269, 0.281, 0.294, 0.307, 0.319, 0.332], "coats": {"natural": 100}},
     bobwhite: {"reference": 0.36, "bounds": [0.28, 0.47], "centers": [0.29, 0.307, 0.325, 0.342, 0.36, 0.38, 0.4, 0.419, 0.439, 0.459], "coats": {"bronze": 54, "umber": 24, "sepia": 16, "smoky": 6}},
  snowshoe: {
    reference: 3.4,
    centers: [2.72, 2.91, 3.09, 3.27, 3.44, 3.59, 3.77, 3.95, 4.14, 4.32],
    bounds: [2.6, 4.5],
    coats: { chestnut: 50, bark: 32, honey: 18 },
  },
  fox: {
    reference: 11,
    centers: [7.5, 8.35, 9.25, 10.15, 11, 11.8, 12.6, 13.35, 14, 14.65],
    bounds: [7, 15],
    coats: { red: 68, russet: 17, flame: 12, silver: 3 },
  },
  turkey: {
    reference: 18,
    centers: [11.85, 13.25, 14.86, 16.45, 18, 19.45, 20.75, 22, 23.2, 24.4],
    bounds: [11, 25],
    coats: { bronze: 65, umber: 21, iridescent: 12, smoky: 2 },
  },
  scrub: {
    reference: 5.95,
    centers: [3.7, 4.35, 5, 5.71, 6.3, 6.95, 7.66, 8.29, 8.95, 9.56],
    bounds: [3.31, 9.92],
    coats: { agouti: 50, ochre: 23, stone: 27 },
  },
  guinea: {
    reference: 2.65,
    centers: [1.68, 1.89, 2.12, 2.34, 2.56, 2.77, 2.96, 3.14, 3.3, 3.46],
    bounds: [1.55, 3.52],
    coats: { pearl: 64, slate: 21, sepia: 15 },
  },
  duiker: {
    reference: 39.68,
    centers: [33.7, 35.1, 36.5, 37.9, 39.3, 40.6, 41.9, 43.25, 44.6, 45.82],
    bounds: [33.1, 46.3],
    coats: { fawn: 49, sand: 24, smoke: 17, umber: 10 },
  },

  buffalo: {
    reference: 1660,
    centers: [1460, 1520, 1580, 1640, 1690, 1740, 1790, 1840, 1900, 1950],
    bounds: [1433, 1984],
    coats: { charcoal: 49, espresso: 24, ash: 17, umber: 10 },
  },
  kudu: {
    reference: 518,
    centers: [410, 446, 478, 510, 538, 564, 592, 621, 651, 677],
    bounds: [384, 694],
    coats: { fawn: 46, smoke: 22, sand: 22, russet: 10 },
  },
  elephant: {
    reference: 13200,
    centers: [9000, 10600, 11900, 13100, 14100, 14900, 15800, 16600, 17500, 19000],
    bounds: [7700, 21000],
    coats: { slate: 43, granite: 24, ochre: 16, clay: 12, wet: 5 },
  },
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
// Dinosaurs: body sizes and weights come from src/sim/dinos.js. Ten sizes, from young adult to the biggest there is
for (const [k, d] of Object.entries(DINO)) {
  const [file, shoulder, length, width, overall, mature, endAge, adult] = d.p, [mid, lo, hi] = d.lb;
  profiles[k] = { ...small(file, k, "Jurassic", shoulder, length, width, overall, mature, endAge), adult };
  populations[k] = { reference: mid, bounds: [lo, hi], centers: Array.from({ length: 10 }, (_, i) => i < 4 ? lo + (mid - lo) * (0.12 + 0.22 * i) : mid + (hi - mid) * (i - 4) * 0.18), coats: d.coats };
}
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
  const species = input.species ?? "snowshoe";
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
  const age = number(
    input.age,
    p.adult
      ? Math.round(
          p.adult +
            level * (p.mature + (p.biome ? 1 : p.rack === "tusk" ? 7 : 4) - p.adult) +
            p.adult * 0.36 * bell(),
        )
      : Math.round(1.9 + level * (p.mature + 3) + 1.45 * bell()),
    p.adult ?? 1,
    p.endAge ?? 30,
  );
  const condition = number(input.condition, 0.43 + 0.36 * level + 0.21 * bell(), 0, 1);
  const size = number(input.size, 1, 0.65, 1.4);
  const maturity = clamp((age - 1) / (p.mature - 1), 0, 1);
  const centers = pop.centers,
    center = centers[difficulty - 1];
  const step =
    ((centers[difficulty] ?? pop.bounds[1]) - (centers[difficulty - 2] ?? pop.bounds[0])) / 2;
  const precision = p.biome ? 100 : 10;
  const weightLb =
    Math.round(
      clamp((center + step * (0.72 * bell() + 0.51 * (condition - 0.55))) * size ** 3, ...pop.bounds) *
        precision,
    ) / precision;
  const ratio = weightLb / pop.reference;
  // Heavy bears put on more girth than height. Preserve the volume ratio exactly.
  const long = ratio ** 0.315 * (1 + 0.036 * bell()),
    high =
      ratio ** (p.population === "bear" ? 0.165 : 0.2) *
      (1 + 0.032 * bell() - 0.072 * (condition - 0.55));
  const stature = p.adult
    ? clamp(
        high,
        p.rack === "boss" ? 0.935 : p.rack === "spiral" ? 0.902 : 0.89,
        p.rack === "boss" ? 1.064 : p.rack === "spiral" ? 1.07 : 1.138,
      )
    : high;
  const scale = [long, stature, ratio / (long * stature)];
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
  if (cfg.mode === "dynamic" && p.adult) {
    const g = random(seed, species + "/permanent");
    const get = (key, base, min, max) => {
      const value = number(src[key], base, min, max);
      if (src[key] != null) cfg[key] = value;
      return value;
    };
    const quality = get("quality", g(), 0, 1);
    const score = 0.47 * level + 0.29 * quality + 0.24 * maturity;
    const asymmetry = get("asymmetry", 0.02 + 0.12 * g(), 0, 0.28);
    const wear = () => {
      const u = g();
      return u < 0.006 ? 0 : u < 0.057 ? 0.31 + 0.5 * g() : 0.94 + 0.06 * g();
    };
    rack = {
      quality,
      score,
      asymmetry,
      left: get("left", wear(), 0, 1),
      right: get("right", wear(), 0, 1),
      growth: get("growth", 1, 0, 1),
      spread: get("spread", 1, 0.55, 1.5) * (0.83 + 0.34 * g()),
      thickness: get("thickness", 1, 0.65, 1.4) * (0.74 + 0.43 * score) * (0.91 + 0.18 * g()),
      length: get("length", 1, 0.6, 1.4) * (0.35 + 1.21 * score) * (0.89 + 0.22 * g()),
      curve: get("curve", 1, 0.55, 1.5) * (0.75 + 0.5 * g()),
      tone: g(),
    };
  } else if (cfg.mode === "dynamic") {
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
  if (species === "snowshoe") record.winter = number(input.winter, 0, 0, 1);
  if (species === "turkey") {
    const b = random(seed, "turkey/beard");
    appearance.beardScale = number(input.beard, 0.33 + 0.45 * level + 0.34 * b(), 0.1, 1.12);
    if (input.beard != null) record.beard = appearance.beardScale;
  }
  return {
    record,
    scale,
    rack,
    weightLb,
    appearance,
    dimensions: {
      length: p.length * scale[0],
      ...(p.biome ? { overall: p.overall * scale[1] } : {}),
      shoulder: p.shoulder * scale[1],
      width: p.width * scale[2],
    },
  };
}
