// Tusks and horns retain their shape and wear across years.
import { CatmullRomCurve3, BufferGeometry, Float32BufferAttribute, Vector3 as V, Color } from "three";
import { profiles, random } from "./traits.mjs";
export function growPair({ record, scale, rack: r }, lod) {
  if (!r.growth) return null;
  const p = profiles[record.species],
    low = lod !== "high";
  const vertices = [],
    colors = [],
    indices = [],
    lengths = [];
  for (const side of [1, -1]) {
    const wear = side === 1 ? r.left : r.right;
    if (!wear) {
      lengths.push(0);
      continue;
    }
    const rnd = random(record.seed, record.species + "/side/" + side);
    const length = r.length * r.growth * (1 + (2 * rnd() - 1) * r.asymmetry);
    const bend = r.curve * (0.94 + 0.12 * rnd());
    const spread = r.spread * (0.91 + 0.18 * rnd());
    const radius = r.thickness * (0.97 + 0.06 * rnd());
    const root = new V(p.socket[0], p.socket[1], side * p.socket[2]);
    const buffalo = p.rack === "boss",
      kudu = p.rack === "spiral";
    const L = (0.4 + 0.6 * length) * r.growth;
    const span = Math.max(0.58, Math.min(1.38, (0.66 + 0.34 * spread) * (0.72 + 0.28 * L)));
    const spiral = 2 * Math.PI * (1.35 + 0.96 * r.score + 0.23 * rnd());
    const lift = 0.91 + 0.18 * rnd();
    const sweep = buffalo
      ? new CatmullRomCurve3(
          [
            new V(0, 0, 0),
            new V(0.006, 0.026, 0.091),
            new V(0.018, -0.011, 0.182),
            new V(0.012, -0.102 * bend, 0.298 * span),
            new V(-0.028, -0.144 * bend, 0.405 * span),
            new V(-0.11 * L, -0.102 * bend, 0.463 * span),
            new V(-0.185 * L, 0.018 * L, 0.455 * span),
            new V(-0.207 * L, 0.135 * L * lift, 0.37 * span),
          ].map((a) => {
            a.z *= side;
            return a.add(root);
          }),
        )
      : null;
    function path(t) {
      if (p.rack === "spike") {
        const size = (0.43 + 0.57 * length) * r.growth;
        return root
          .clone()
          .add(
            new V(
              0.023 * bend * t * size + 0.007 * t * t * size,
              0.105 * size * t,
              side * 0.018 * spread * size * t,
            ),
          );
      }
      if (buffalo) return sweep.getPoint(Math.min(1, Math.max(0, t)));
      if (kudu) {
        const a = spiral * t,
          amp = 0.075 * (0.65 + 0.35 * bend) * (0.65 + 0.35 * L) * (1 - 0.26 * t);
        const wave = amp * Math.sin(a);
        return root
          .clone()
          .add(
            new V(
              0.52 * t * L + 0.82 * wave,
              0.73 * t * L * lift - 0.52 * wave,
              side * (t * 0.195 * span + amp * span * (1 - Math.cos(a))),
            ),
          );
      }
      // Offset from the fixed root. The buried base stays under the cheek.
      const run = length * t;
      return root
        .clone()
        .add(
          new V(
            -0.94 * run,
            -length * (1.32 * t - 0.84 * t * t - 0.255 * bend * t ** 3),
            side * (0.105 * (1 - Math.exp(-8 * t)) + 0.16 * run * spread),
          ),
        );
    }
    function width(t) {
      if (p.rack === "spike")
        return radius * (0.0007 + 0.0104 * (1 - t) ** 0.83) * (1 + 0.042 * Math.sin(73 * t));

      if (buffalo)
        return (
          (0.003 + 0.086 * (1 - t) ** 1.1 + 0.035 * Math.exp(-((t - 0.09) ** 2) / 0.009)) *
          (0.63 + 0.37 * radius)
        );
      if (kudu) return (0.002 + 0.046 * (1 - t) ** 0.77) * radius * (1 + 0.037 * Math.sin(201 * t));
      return radius * (0.003 + 0.102 * (1 - t ** 1.46)) * (1 - 0.2 * Math.max(0, (t - 0.91) / 0.09));
    }
    function pigment(t) {
      if (p.rack === "spike")
        return new Color(0x42372f).lerp(new Color(0x161315), t).multiplyScalar(0.86 + r.tone * 0.28);
      if (buffalo || kudu) {
        const c = new Color(buffalo ? 0x89796a : 0x655447).lerp(
          new Color(buffalo ? 0x282322 : 0x342a20),
          Math.min(1, t * 1.6),
        );
        if (kudu) c.lerp(new Color(0xa98c65), Math.max(0, t * 6 - 5));
        return c.multiplyScalar((0.85 + 0.29 * r.tone) * (1 + 0.09 * Math.sin(t * 210)));
      }
      return new Color(0x927655)
        .lerp(new Color(0xfff1cc), Math.min(1, 0.18 + t * 1.44))
        .multiplyScalar(0.88 + 0.14 * r.tone);
    }
    const rows = low ? 40 : kudu ? 152 : 80,
      k = low ? 10 : 22;
    const at = vertices.length / 3;
    let u = buffalo ? new V(1, 0, 0) : new V(0, 0, 1),
      measured = 0,
      prev;
    for (let i = 0; i <= rows; i++) {
      const t = (i * wear) / rows;
      const c = path(t),
        tangent = path(t + 0.0001)
          .sub(path(t - 0.0001))
          .normalize();
      u.addScaledVector(tangent, -tangent.dot(u)).normalize();
      const v = new V().crossVectors(tangent, u),
        color = pigment(t);
      const scaled = new V(...c.toArray().map((a, j) => a * scale[j]));
      if (prev) measured += scaled.distanceTo(prev);
      prev = scaled;
      for (let j = 0; j < k; j++) {
        const a = (Math.PI * 2 * j) / k;
        const rad =
          width(t) *
          (1 +
            (buffalo ? 0.07 * (1 - t) : 0.012) * Math.sin(13 * a + 7 * t) +
            (kudu ? 0.057 * Math.cos(3 * a - spiral * t) : 0));
        const pos = c
          .clone()
          .addScaledVector(u, rad * Math.cos(a) * (buffalo ? 1 + 0.38 * Math.exp((-t * t) / 0.06) : 1))
          .addScaledVector(v, rad * Math.sin(a) * (buffalo ? 1 - 0.38 * Math.exp((-t * t) / 0.06) : 1));
        vertices.push(...pos.toArray());
        colors.push(
          ...color
            .clone()
            .multiplyScalar(1 + 0.035 * Math.cos(6 * a + 9 * t))
            .toArray(),
        );
        if (i) {
          const b = at + (i - 1) * k + j,
            d = at + (i - 1) * k + ((j + 1) % k);
          indices.push(b, d, b + k, d, d + k, b + k);
        }
      }
    }
    lengths.push(measured);
    for (const end of [0, 1]) {
      const off = at + rows * k * end;
      for (let j = 1; j < k - 1; j++) indices.push(off, off + j + 1 - end, off + j + end);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.userData.spreadM = (g.boundingBox.max.z - g.boundingBox.min.z) * scale[2];
  g.userData.centerlineM = lengths;
  return g;
}
