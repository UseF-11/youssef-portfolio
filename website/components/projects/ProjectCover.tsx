import Image from "next/image";
import type { Project } from "@/lib/types/content";
import { cn } from "@/lib/utils";

function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Project cover: uses `coverImage` when provided, otherwise generates a
 * deterministic "neural graph" artwork from the slug and accent hue.
 */
export function ProjectCover({ project, alt, className, priority }: { project: Project; alt: string; className?: string; priority?: boolean }) {
  if (project.coverImage) {
    return (
      <div className={cn("relative overflow-hidden bg-[#0c0a09]", className)}>
        <Image
          src={project.coverImage}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 1200px"
          className="object-contain"
        />
      </div>
    );
  }

  const rand = seeded(project.slug);
  const hue = project.hue;
  const nodes = Array.from({ length: 22 }, () => ({ x: 60 + rand() * 680, y: 50 + rand() * 400, r: 1.5 + rand() * 3.5 }));
  const edges: [number, number][] = [];
  nodes.forEach((a, i) =>
    nodes.forEach((b, j) => {
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 170) edges.push([i, j]);
    }),
  );
  const hubs = [0, 5, 11].map((i) => nodes[i]);
  const gid = `g-${project.slug}`;

  return (
    <div className={cn("on-dark relative overflow-hidden", className)} aria-hidden>
      <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-[1.04] light:group-hover:scale-100">
        <defs>
          <radialGradient id={`${gid}-bg`} cx="0.3" cy="0.2" r="1">
            <stop offset="0" stopColor={`hsl(${hue} 70% 16%)`} />
            <stop offset="0.55" stopColor={`hsl(${hue} 45% 7%)`} />
            <stop offset="1" stopColor="#040507" />
          </radialGradient>
          <pattern id={`${gid}-grid`} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="#fff" strokeOpacity="0.045" />
          </pattern>
          <filter id={`${gid}-blur`}>
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <rect width="800" height="500" fill={`url(#${gid}-bg)`} />
        <rect width="800" height="500" fill={`url(#${gid}-grid)`} />
        {hubs.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={60} fill={`hsl(${hue} 90% ${52 + i * 6}%)`} opacity="0.18" filter={`url(#${gid}-blur)`} />
        ))}
        {edges.map(([i, j], k) => (
          <line
            key={k}
            x1={nodes[i].x}
            y1={nodes[i].y}
            x2={nodes[j].x}
            y2={nodes[j].y}
            stroke={`hsl(${hue} 90% 70%)`}
            strokeOpacity={0.18}
            strokeWidth={1}
            className={k % 4 === 0 ? "anim-flow" : undefined}
          />
        ))}
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={i % 5 === 0 ? `hsl(${hue} 95% 72%)` : "#fff"} opacity={i % 5 === 0 ? 1 : 0.55} />
        ))}
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
    </div>
  );
}
