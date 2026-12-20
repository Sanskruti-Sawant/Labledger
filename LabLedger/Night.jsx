import React from "react";
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const rand = random(112);
const stars = Array.from({ length: 129 }, (_, i) => {
  const x = rand() * 990,
    y = rand() * 202;
  return i % 20 === 0 ? (
    <path key={i} d={`M${x} ${y - 5}l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z`} />
  ) : (
    <circle
      key={i}
      cx={x}
      cy={y}
      r={rand() * 0.98 + 0.25}
      opacity={rand() * 0.7 + 0.25}
    />
  );
});
function ridge(y, color, ink, seed) {
  const r = random(seed);
  const points = Array.from({ length: 501 }, (_, i) => {
    const t = (i / 500) * (y.length - 1),
      j = Math.floor(t),
      v = t - j;
    return (
      y[j] * (1 - v) +
      (y[j + 1] ?? 0) * v +
      2 * Math.sin(i * 0.23) +
      3 * Math.cos(i * 0.53) +
      r() * 5
    );
  });
  const path = points.map((h, i) => i * 2 + "," + h.toFixed(1)).join(" ");
  const lines = points
    .map((h, i) => {
      const len =
        8 + r() * 28 + Math.max(0, points[Math.max(0, i - 10)] - h) * 1.6;
      return `M${i * 2} ${h.toFixed(1)}l-8 8 -2 5 -${Math.round(len)} ${Math.round(0.74 * len)}`;
    })
    .join("");
  return (
    <g>
      <polygon points={"0,230 " + path + " 1000,230"} fill={color} />
      <path d={lines} stroke={ink} fill="none" opacity=".45" strokeWidth=".8" />
      <polyline points={path} fill="none" stroke={ink} strokeWidth="1.2" />
    </g>
  );
}
const terrain = (
  <svg
    className="night"
    viewBox="0 0 1000 220"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#02122f" />
        <stop offset=".67" stopColor="#495b7d" />
        <stop offset="1" stopColor="#8ba3c5" />
      </linearGradient>
      <linearGradient id="fade">
        <stop stopColor="#02122f" />
        <stop offset=".56" stopColor="#02122f" stopOpacity="0" />
      </linearGradient>
      <filter id="paper">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".7"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
    </defs>
    <rect width="1000" height="220" fill="url(#sky)" />
    <g fill="#f0ecdd">
      {stars}
      <circle cx="670" cy="99" r="46" />
    </g>
    {ridge(
      [
        215, 196, 197, 190, 170, 156, 117, 139, 91, 130, 152, 122, 144, 115, 83,
        126, 78, 122, 90,
      ],
      "#8ba3c5",
      "#f0ecdd",
      40,
    )}
    {ridge(
      [
        222, 215, 200, 170, 181, 150, 171, 140, 100, 141, 163, 144, 175, 146,
        131, 149, 100, 65, 112, 88,
      ],
      "#495b7d",
      "#b9cce2",
      52,
    )}
    {ridge(
      [
        218, 210, 208, 189, 163, 135, 165, 159, 186, 172, 192, 178, 158, 135,
        148, 116, 98,
      ],
      "#23354d",
      "#8ba3c5",
      10,
    )}
    {ridge(
      [226, 225, 213, 198, 191, 174, 194, 202, 206, 192, 184, 151, 162, 121],
      "#02122f",
      "#495b7d",
      951,
    )}
    <rect width="1000" height="220" filter="url(#paper)" opacity=".14" />
    <rect width="1000" height="220" fill="url(#fade)" />
  </svg>
);
export default function Night() {
  return terrain;
}
