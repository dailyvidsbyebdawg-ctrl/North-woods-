import { growPair } from "./permanent.mjs";
import { Vector3 as V, BufferGeometry, Float32BufferAttribute, Color } from "three";
import { random, profiles, clamp } from "./traits.mjs";
const mix = (a, b, t) => a + (b - a) * t;
function sample(path, t) {
  const u = clamp(t, 0, 1) * (path.length - 1),
    i = Math.min(path.length - 2, Math.floor(u)),
    f = u - i;
  return path[i].map((b, j) => {
    const a = path[Math.max(0, i - 1)][j],
      c = path[i + 1][j],
      d = path[Math.min(i + 2, path.length - 1)][j];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  });
}
// All shapes built in rest-space centimetres relative to a socket. One draw per pair.
export function makeAntlers(traits, lod = "high") {
  const { record, scale, rack: r } = traits;
  if (!r || !(r.left + r.right)) return null;
  if (profiles[record.species].adult) return growPair(traits, lod);
  const p = profiles[record.species],
    moose = p.rack === "palm",
    low = lod !== "high";
  const verts = [],
    colors = [],
    indices = [],
    capCenters = [];
  const K = low ? 7 : 16;
  const start = new Color(r.velvet ? 0x564034 : moose ? 0x65452d : 0x705035);
  const end = new Color(r.velvet ? 0x987759 : moose ? 0xc29b70 : 0xe2c59a);
  const sockets = p.sockets ?? [p.socket, [p.socket[0], p.socket[1], -p.socket[2]]];
  const growth = r.growth,
    girth = r.thickness * (r.velvet ? 1.19 : 1) * (0.64 + 0.36 * growth);
  for (let side = 0; side < 2; side++) {
    const sign = 1 - 2 * side,
      count = side ? r.right : r.left;
    if (count === 0) continue;
    const socket = sockets[side];
    const rng = random(record.seed, record.species + "/rack/" + r.annual + "/" + side);
    const vary = (amount = 1) => 1 + (rng() * 2 - 1) * r.asymmetry * amount;
    const breadth = r.spread * vary(0.6) * (moose ? 0.94 : 0.91),
      rise = r.height * vary(0.63),
      sweep = r.sweep * vary(0.55);
    const size = p.units * 0.01;
    // Compensation keeps nonuniform body scaling from flattening the rack.
    const toWorld = (local) => [
      socket[0] + local.x * size,
      socket[1] + (local.y * size * scale[0]) / scale[1],
      socket[2] + (sign * local.z * size * scale[0]) / scale[2],
    ];
    function coord(a) {
      return new V(a[0] * sweep * growth, a[1] * rise * growth, a[2] * breadth * growth);
    }
    function branch(path, kind = "beam") {
      const rings = (path.length - 1) * (low ? 2 : 5),
        segs = K;
      let axis = new V(1, 0.12, 0);
      const base = verts.length / 3;
      const tri = (a, b, c) => (sign === 1 ? indices.push(a, b, c) : indices.push(a, c, b));
      for (let i = 0; i <= rings; i++) {
        const t = i / rings,
          section = sample(path, t),
          pos = coord(section);
        const dir = coord(sample(path, t + 0.001))
          .sub(coord(sample(path, t - 0.001)))
          .normalize();

        axis.addScaledVector(dir, -axis.dot(dir)).normalize();
        const cross = new V().crossVectors(dir, axis).normalize();
        const surface =
          kind === "burr" ? 0.11 : kind === "tip" ? 0.36 + 0.64 * t ** 1.7 : 0.12 + 0.72 * t;
        const tone = start
          .clone()
          .lerp(end, surface)
          .multiplyScalar(0.9 + 0.22 * r.tone);
        const rim = kind === "burr" ? 0.14 : 0.052;
        for (let j = 0; j < segs; j++) {
          const angle = (j * 2 * Math.PI) / segs,
            ripple = Math.cos(angle * 5 + t * 3) + 0.38 * Math.cos(angle * 7 - t * 7);
          const a = Math.max(0.045, section[3]) * girth * (1 + rim * ripple);
          const b = a;
          const v = pos
            .clone()
            .addScaledVector(axis, Math.cos(angle) * a)
            .addScaledVector(cross, Math.sin(angle) * b);
          verts.push(...toWorld(v));
          const c = tone
            .clone()
            .multiplyScalar(0.96 + 0.1 * ripple + 0.049 * Math.sin(i * 2.6 + j * 4.1));
          colors.push(c.r, c.g, c.b);
          if (i) {
            const a = base + i * segs + j,
              b = base + i * segs + ((j + 1) % segs);
            tri(a - segs, b - segs, a);
            tri(a, b - segs, b);
          }
        }
      }
      const last = base + rings * segs;
      for (let j = 1; j < segs - 1; j++) {
        tri(base, base + j + 1, base + j);
        tri(last, last + j, last + j + 1);
      }
      if (kind !== "burr") capCenters.push(toWorld(coord(path.at(-1))));
    }
    const root = moose ? 4.25 : 2.24;
    branch(
      [
        [0, -1, -0.65, root * 0.74],
        [0, 1.1, 1, root],
        [0, 2.4, 2, root * 1.12],
        [0.2, 3, 2.6, root * 0.8],
      ],
      "burr",
    );
    if (count === 1) {
      const h = moose ? 39 : 24;
      branch(
        [
          [0, 0, 0, root * 0.86],
          [1, 5, 5, root * 0.67],
          [3, h * 0.6, h * 0.4, root * 0.43],
          [1, h * vary(1.8), h * 0.51, 0.17],
        ],
        "tip",
      );
      continue;
    }
    if (!moose) {
      const reach = (0.77 + 0.042 * count) * vary(0.55);
      const bow = r.curve,
        k = count <= 2 ? 0.76 : 1;
      const beam = [
        [0, 0, 0, 2.05],
        [1, 4, 4, 1.92],
        [4.4, 8, 10 * k, 1.79],
        [5.7, 11, 17 * k, 1.65],
        [3, 12.6, 22 * k, 1.5],
        [-4 * reach, 13.5, 25 * k, 1.34],
        [-12 * reach, 14, 25 * k, 1.13],
        [-18 * reach, 15.1, 21 * k, 0.86],
        [-22 * reach, 16.8, 16 * k, 0.58],
        [-24 * reach, 20 * bow, 10 * k, 0.12],
      ];
      branch(beam);
      const b = sample(beam, 0.21),
        h = 10.8 * vary(1.6);
      branch(
        [
          [...b.slice(0, 3), 1.35],
          [b[0] - 1, b[1] + 3, b[2], 1.13],
          [b[0] - 3, b[1] + h * 0.72, b[2] - 1, 0.73],
          [b[0] - 4 * bow, b[1] + h, b[2] - 2, 0.13],
        ],
        "tip",
      );
      for (let j = 0; j < count - 2; j++) {
        const f = (j + 0.2) / (count - 2);
        const [x, y, z] = sample(beam, 0.35 + 0.46 * f + 0.026 * (rng() - 0.5));
        const h = (19.3 - 10.8 * f ** 1.65) * vary(1.95),
          d = (0.35 - f) * 6 + 2 * (rng() - 0.5),
          lean = 2.3 + 2 * (rng() - 0.5);
        branch(
          [
            [x, y, z, 1.35 - 0.42 * f],
            [x + d * 0.21, y + h * 0.23, z + lean * 0.47, 1.16 - 0.25 * f],
            [x + d * 0.56, y + h * 0.68, z + lean, 0.78 - 0.13 * f],
            [x + d - 2.4 * bow, y + h, z + lean * 0.48, 0.12],
          ],
          "tip",
        );
      }
    } else {
      const width = r.palm * clamp((count - 1) / 5, 0.19, 1.1);
      const L = clamp(0.41 + 0.064 * count, 0.53, 1.05);
      const back = [
        [0, 0, 0, 4.4, 3.7],
        [-1, 6, 8, 4.5, 3.8],
        [-2, 11, 22, 4.9, 3.5],
        [0, 15, 33, 5.9, 3.3],
        [10, 20, 42, 10 * width + 2, 3],
        [25, 25, 48, 15 * width + 2, 2.8],
        [42, 31, 51, 16 * width + 1, 2.6],
        [57, 37, 54, 11 * width + 1, 2.2],
        [68, 44, 55, 5 * width + 0.65, 1.5],
        [75, 50, 56, 0.23, 0.2],
      ];
      const front = [
        [0, 15, 32, 4.7, 3.1],
        [-10, 14, 35, 6 * width + 2, 2.7],
        [-24, 14.9, 35, 8 * width + 1, 2.2],
        [-37, 18, 32, 4 * width + 1, 1.7],
        [-46, 23, 27, 2, 1.18],
        [-52, 31, 21, 0.24, 0.21],
      ];
      // One continuous surface per palm. The edge runs through each tip and
      // intervening saddle, with nonuniform sampling around the narrow peaks.
      const extra = count - 2,
        brow = Math.round(extra * 0.275);
      function palm(path, num, fore) {
        for (const a of path) {
          a[0] *= L;
          a[1] *= L;
          a[2] *= L;
        }
        const begin = fore ? 0.14 : 0.357,
          extent = fore ? 0.63 : 0.54;
        const samples = Array.from({ length: (low ? 28 : 60) + 1 }, (_, i) => [
          i / (low ? 28 : 60),
          0,
          0,
        ]);
        for (let i = 0; i < num; i++) {
          const f = (i + 0.5) / num,
            cell = extent / num;
          const at = begin + f * extent + 0.12 * cell * (rng() - 0.5);
          const ht =
            (fore ? 14 : 17) * (0.76 + 0.22 * Math.sin(f * Math.PI)) * vary(1.9) * growth * rise;
          const w = Math.min(0.086, cell * 0.485);
          const lean = (fore ? -1 : 1) * (f - 0.5) * 0.43;
          for (let z = samples.length - 1; z >= 0; z--)
            if (Math.abs(samples[z][0] - at) < w * 1.02) samples.splice(z, 1);
          const curve = low
            ? [
                [1, 0],
                [0.52, 0.16],
                [0.2, 0.63],
                [0, 1],
              ]
            : [
                [1, 0],
                [0.76, 0.032],
                [0.55, 0.11],
                [0.43, 0.22],
                [0.29, 0.47],
                [0.16, 0.76],
                [0.067, 0.956],
                [0, 1],
              ];
          for (const [d, u] of curve) {
            samples.push([at - d * w, ht * u, lean]);
            if (d) samples.push([at + d * w, ht * u, lean]);
          }
        }
        samples.sort((a, b) => a[0] - b[0]);
        const startIndex = verts.length / 3,
          segments = low ? 12 : 28;
        const tri = (a, b, c) => (sign === 1 ? indices.push(a, b, c) : indices.push(a, c, b));
        for (let i = 0; i < samples.length; i++) {
          const [t, h, lean] = samples[i],
            section = sample(path, t),
            center = coord(section);
          const dir = coord(sample(path, t + 0.001))
            .sub(coord(sample(path, t - 0.001)))
            .normalize();
          const up = new V(0, 0.82, 0.57);
          up.addScaledVector(dir, -up.dot(dir)).normalize();
          const normal = new V().crossVectors(dir, up).normalize();
          const span = Math.max(0.1, section[3]) * growth * Math.sqrt(rise * breadth);
          const thick = Math.max(0.08, section[4]) * girth;
          const tip = center
            .clone()
            .addScaledVector(up, span + h)
            .addScaledVector(dir, h * lean * (fore ? -1 : 1));
          if (h > 0 && h > samples[i - 1][1] && h > samples[i + 1][1]) capCenters.push(toWorld(tip));
          if (i === samples.length - 1) capCenters.push(toWorld(center));
          for (let j = 0; j < segments; j++) {
            const a = (2 * Math.PI * j) / segments,
              v = Math.cos(a),
              upper = Math.max(v, 0),
              d = upper ** 3;
            const rib = 0.045 * Math.cos(18 * t + 3 * v) + 0.022 * Math.sin(57 * t + v * 4);
            const pt = center
              .clone()
              .addScaledVector(up, span * v * (1 + rib) + h * d)
              .addScaledVector(normal, thick * Math.sin(a) * (1 + rib * 1.6))
              .addScaledVector(dir, h * d * lean * (fore ? -1 : 1));
            const tone = start
              .clone()
              .lerp(end, clamp(0.16 + 0.44 * t + 0.3 * upper ** 4 + h * d * 0.025, 0, 1));
            tone.multiplyScalar(0.89 + 0.2 * r.tone + rib * 1.4);
            verts.push(...toWorld(pt));
            colors.push(tone.r, tone.g, tone.b);
            if (i) {
              const a = startIndex + i * segments + j,
                b = startIndex + i * segments + ((j + 1) % segments);
              tri(a - segments, b - segments, a);
              tri(a, b - segments, b);
            }
          }
        }
        const last = startIndex + (samples.length - 1) * segments;
        for (let j = 1; j < segments - 1; j++) {
          tri(startIndex, startIndex + j + 1, startIndex + j);
          tri(last, last + j, last + j + 1);
        }
      }
      palm(front, brow, true);
      palm(back, extra - brow, false);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(verts, 3));
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  g.userData = { tips: capCenters, spreadM: (g.boundingBox.max.z - g.boundingBox.min.z) * scale[2] };
  return g;
}

// Fine mineral staining in rest space. No external textures or animation uniforms.
export function shadeBone(material) {
  material.customProgramCacheKey = () => "wildlife-antler-v2";
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 boneP;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nboneP=position;",
      );
    shader.fragmentShader =
      `varying vec3 boneP;
   float tooth(vec3 p){
     return sin(p.x+1.2*sin(p.y*.83))*.4 + cos(p.y+p.z)*.35 + sin(p.z+1.7*cos(p.x))*.25;
   }
  ` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
   #include <color_fragment>
   vec3 q=boneP*vec3(140.,190.,220.);
   float grain=tooth(q)+.57*tooth(3.2*q)+.46*tooth(q*8.);
   diffuseColor.rgb*=.94+.205*grain;
  `,
      );
  };
}
