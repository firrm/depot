// Seed-Zufall: mulberry32 plus Box-Muller
export function zufall(seed) {
  let a = seed >>> 0;
  const gleich = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let vorrat = null;
  return {
    normal() {
      if (vorrat !== null) { const z = vorrat; vorrat = null; return z; }
      const u = 1 - gleich(), v = gleich();
      const r = Math.sqrt(-2 * Math.log(u));
      vorrat = r * Math.sin(2 * Math.PI * v);
      return r * Math.cos(2 * Math.PI * v);
    },
  };
}
