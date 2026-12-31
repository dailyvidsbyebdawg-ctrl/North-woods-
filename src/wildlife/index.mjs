import { imgLoader } from "../core/assets.js";
import { Group, Mesh, MeshStandardMaterial, AnimationMixer, Matrix4, Vector4 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries, deinterleaveAttribute } from "three/addons/utils/BufferGeometryUtils.js";
import { SkinnedMesh } from "three";
import { describe, profiles } from "./traits.mjs";
import { makeAntlers, shadeBone } from "./antlers.mjs";
import { coatMaterial } from "./coat.mjs";
export * from "./traits.mjs";
export { makeAntlers };
// resting length of each crown in metres
const HORN = {
  akmoose: 0.92,
  caribou: 0.86,
  dall: 0.91,
  bison: 0.41,
 rhino: 0.56, axis: 0.76, pronghorn: 0.33, hog: 0.085 };
const testMaterial = (m, rx) => (Array.isArray(m) ? m.some((x) => rx.test(x.name)) : rx.test(m.name));
function freeScene(scene) {
  const resources = new Set();
  scene.traverse((o) => {
    if (o.isSkinnedMesh) resources.add(o.skeleton);
    if (!o.isMesh) return;
    resources.add(o.geometry);
    for (const m of [o.material].flat()) {
      resources.add(m);
      for (const item of Object.values(m)) if (item?.isTexture) resources.add(item);
    }
  });
  for (const v of resources) {
    v.dispose();
    if (v.isTexture) v.source?.data?.close?.();
  }
}
// One draw per material instead of one per ear, eye and foot.
function joinMeshes(g) {
  const by = new Map(), all = [];
  g.scene.updateMatrixWorld(true);
  g.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    all.push(o);
    const a = o.geometry.attributes;
    for (const k in a) if (a[k].isInterleavedBufferAttribute) o.geometry.setAttribute(k, deinterleaveAttribute(a[k]));
  });
  for (const o of all) (by.get(o.material.name) ?? by.set(o.material.name, []).get(o.material.name)).push(o);
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const keys = ["position", "normal", "uv", "skinIndex", "skinWeight"].filter((k) => list.every((o) => o.geometry.attributes[k]));
    const gs = list.map((o) => {
      const c = o.geometry.clone();
      for (const k of Object.keys(c.attributes)) if (!keys.includes(k)) c.deleteAttribute(k);
      return c;
    });
    const m = new SkinnedMesh(mergeGeometries(gs), list[0].material);
    m.name = list[0].name;
    m.bind(list[0].skeleton, list[0].bindMatrix);
    list[0].parent.add(m);
    list.forEach((o) => o.removeFromParent());
  }
  g.scene.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; });
  return g;
}
// Pass a path ending in / or a URL. Only requested species and detail levels are fetched.
export class Wildlife {
  constructor({ baseURL = new URL("./assets/", import.meta.url), loader = imgLoader(new GLTFLoader()) } = {}) {
    this.baseURL = String(baseURL).replace(/\/?$/, "/");
    this.loader = loader;
    this.cache = new Map();
    this.living = new Set();
    this.closed = false;
  }
  preload(species, lod = "high") {
    if (this.closed) throw Error("Wildlife library is disposed");
    if (!Object.hasOwn(profiles, species) || !["high", "distance", "far"].includes(lod))
      throw Error("Unknown species or detail level");
    const p = profiles[species],
      file = p.file + "_" + lod;
    const url = this.baseURL + file + ".glb";
    if (!this.cache.has(url)) {
      const request = this.loader.loadAsync(url).then(joinMeshes).catch((e) => {
        this.cache.delete(url);
        throw e;
      });
      this.cache.set(url, request);
    }
    return this.cache.get(url);
  }
  async spawn(options = {}) {
    const traits = describe(options),
      lod = options.lod ?? "high";
    const src = await this.preload(traits.record.species, lod);
    if (this.closed) throw Error("Wildlife library is disposed");
    const a = new Animal(this, traits);
    a.install(src, lod);
    this.living.add(a);
    return a;
  }
  async dispose() {
    this.closed = true;
    for (const a of this.living) a.dispose();
    const results = await Promise.allSettled(this.cache.values());
    for (const x of results) if (x.status === "fulfilled") freeScene(x.value.scene);
    this.cache.clear();
  }
}
class Animal {
  constructor(library, traits) {
    this.library = library;
    this.traits = traits;
    this.object = new Group();
    this.object.name = traits.record.species + "-" + traits.record.seed;
    this.request = 0;
    this.elapsed = 0;
    this.dead = false;
    this.speed = 1;
    this.wounds = { a: Array.from({ length: 6 }, () => new Vector4()), b: Array.from({ length: 6 }, () => new Vector4()), n: { value: 0 }, xray: { value: 0 } };
  }
  get record() {
    return structuredClone(this.traits.record);
  }
  install(src, lod) {
    const p = profiles[this.traits.record.species],
      body = clone(src.scene);
    const original = [],
      coats = [],
      skeletons = new Set();
    let head, beard;
    body.updateMatrixWorld(true);
    body.traverse((o) => {
      if (o.isBone && o.name === p.bone) head = o;
      if (o.isBone && o.name === "Beard") beard = o;
      if (o.isSkinnedMesh) skeletons.add(o.skeleton);
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (testMaterial(o.material, p.antlerMaterial ?? /Antler/i) || /^Antler[._]?[LR]/.test(o.name))
        original.push(o);
      if (
        !Array.isArray(o.material) &&
        testMaterial(o.material, p.furMaterial ?? /Guard (coat|hair)|Pinna/i)
      )
        coats.push([o, o.material]);
    });
    if (p.rack && !head) throw Error("Missing antler bone " + p.bone);
    const restInverse = head ? new Matrix4().copy(head.matrixWorld).invert() : null;
    this.release();
    Object.assign(this, { body, lod, head, beard, restInverse, original, coats, skeletons });
    this.object.add(body);
    this.applyAppearance();
    this.mixer = new AnimationMixer(body);
    const idle = src.animations.find((a) => /idle/i.test(a.name)) ?? src.animations[0];
    if (idle) {
      const clip = beard ? idle.clone() : idle;
      if (beard) clip.tracks = clip.tracks.filter((t) => !/^Beard\.scale$/.test(t.name));
      this.mixer.clipAction(clip).play();
      this.mixer.setTime(this.elapsed % idle.duration);
    }
    this.object.updateMatrixWorld(true);
  }
  applyAppearance() {
    this.object.scale.fromArray(this.traits.scale);
    if (this.beard) this.beard.scale.y = this.traits.appearance.beardScale;
    for (const [o, base] of this.coats) {
      if (o.material !== base) o.material.dispose();
      o.material = coatMaterial(base, this.traits, this.wounds);
    }
    this.rebuildRack();
  }
  rebuildRack() {
    if (this.antlers) {
      this.antlers.removeFromParent();
      this.antlers.geometry.dispose();
      this.antlers.material.dispose();
      this.antlers = null;
    }
    const mode = this.traits.record.rack.mode;
    for (const obj of this.original) obj.visible = mode === "stock";
    if (profiles[this.record.species].rack === "scaled") {
      // Horns, tusks and beams are part of the model. Their bones stretch to the animal's own trait values, so they match at every detail level
      const r = this.traits.rack, sp = this.record.species;
      this.spreadM = null;
      this.hornM = 0;
      this.body.traverse((o) => {
        if (!o.isBone || !o.name.startsWith("Crown")) return;
        const first = /L$|Front$/.test(o.name), wear = r ? (first ? r.left : r.right) : 1;
        const extent = mode === "none" ? 0 : r ? r.growth * wear * (0.54 + 0.49 * r.length) : 1;
        const girth = r ? 0.67 + 0.35 * r.thickness : 1;
        const h = Math.max(0.0001, extent * (1 + (first ? 1 : -1) * (r?.asymmetry ?? 0) * 0.4));
        const spread = sp === "rhino" ? 1 : (r?.spread ?? 1);
        o.scale.set(h ** 0.74 * girth, h, h ** 0.56 * girth * spread);
        o.rotation.z = ((r?.curve ?? 1) - 1) * 0.22;
        this.hornM = Math.max(this.hornM, h * (HORN[sp] || 0) * this.traits.scale[1]);
      });
      return;
    }
    const geometry = makeAntlers(this.traits, this.lod);
    this.spreadM = geometry?.userData.spreadM ?? (mode === "stock" ? null : 0);
    if (!geometry) return;
    geometry.applyMatrix4(this.restInverse);
    const material = new MeshStandardMaterial({
      vertexColors: true,
      roughness: this.traits.rack.velvet ? 0.97 : 0.63,
    });
    shadeBone(material);
    this.antlers = new Mesh(geometry, material);
    this.antlers.name = "Generated rack";
    this.antlers.castShadow = this.antlers.receiveShadow = true;
    this.head.add(this.antlers);
  }
  set(changes) {
    if (this.dead) throw Error("Animal is disposed");
    const r = this.record;
    if (changes.species && changes.species !== r.species) throw Error("Spawn another species instead");
    if (changes.seed !== undefined && String(changes.seed) !== r.seed)
      throw Error("Spawn a new identity instead");
    const rack = changes.rack === null ? {} : { ...r.rack, ...changes.rack };
    this.traits = describe({ ...r, ...changes, rack });
    if (Object.keys(changes).every((k) => k === "rack" || k === "year" || k === "age"))
      this.rebuildRack();
    else this.applyAppearance();
    return this;
  }
  async setLOD(lod) {
    const id = ++this.request;
    if (this.dead || lod === this.lod) return;
    const src = await this.library.preload(this.traits.record.species, lod);
    if (this.dead || id !== this.request) return;
    this.install(src, lod);
  }
  update(dt) {
    if (this.dead) return;
    const t = dt * this.speed;
    this.elapsed += t;
    this.mixer.update(t);
  }
  release() {
    if (!this.body) return;
    this.mixer?.stopAllAction();
    this.mixer?.uncacheRoot(this.body);
    for (const [o, base] of this.coats) if (o.material !== base) o.material.dispose();
    for (const s of this.skeletons) s.dispose();
    this.antlers?.geometry.dispose();
    this.antlers?.material.dispose();
    this.antlers = null;
    this.body.removeFromParent();
    this.body = null;
  }
  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.request++;
    this.release();
    this.object.removeFromParent();
    this.library.living.delete(this);
  }
}
