import { useMemo } from "react";

export type IconName =
  | "house"
  | "tower"
  | "farm"
  | "mine"
  | "market"
  | "factory"
  | "temple"
  | "park"
  | "windmill"
  | "gold"
  | "hotel"
  | "stadium";

export const ICON_NAMES: IconName[] = [
  "house",
  "tower",
  "farm",
  "mine",
  "market",
  "factory",
  "temple",
  "park",
  "windmill",
  "gold",
  "hotel",
  "stadium",
];

export const ICON_LABELS: Record<IconName, string> = {
  house: "House",
  tower: "Tower",
  farm: "Farm",
  mine: "Mine",
  market: "Market",
  factory: "Factory",
  temple: "Temple",
  park: "Park",
  windmill: "Windmill",
  gold: "Gold mine",
  hotel: "Hotel",
  stadium: "Stadium",
};

const C = {
  outline: "#2B1B4D",
  cream: "#FFF8E7",
  cream2: "#F6E7C1",
  red: "#E53935",
  redDark: "#C0493F",
  green: "#3DCB6B",
  greenDark: "#2E9E4F",
  blue: "#3AA0FF",
  blueLight: "#9FD8F5",
  sky: "#4FC3F7",
  gold: "#FFC83D",
  goldLight: "#FFE27A",
  goldDark: "#E8A91F",
  purple: "#8B5CF6",
  purpleLight: "#B98CFF",
  wood: "#A86A3C",
  woodDark: "#7A4C2C",
  stone: "#E4E8F0",
  stoneDark: "#A8946A",
  ink: "#1d1233",
};

const SIZE = 12;
type Grid = (string | null)[][];

const mk = (): Grid =>
  Array.from({ length: SIZE }, () => new Array<string | null>(SIZE).fill(null));

function rect(g: Grid, x: number, y: number, w: number, h: number, c: string) {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      if (i >= 0 && i < SIZE && j >= 0 && j < SIZE) g[j][i] = c;
    }
  }
}

function tri(g: Grid, x: number, y: number, w: number, h: number, c: string) {
  for (let j = 0; j < h; j++) {
    const inset = Math.floor((j * w) / (2 * h));
    rect(g, x + inset, y + j, Math.max(1, w - 2 * inset), 1, c);
  }
}

function outline(g: Grid): Grid {
  const out: Grid = g.map((r) => r.slice());
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (g[y][x]) continue;
      const touches = dirs.some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return (
          nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE && !!g[ny][nx]
        );
      });
      if (touches) out[y][x] = C.outline;
    }
  }
  return out;
}

function house(): Grid {
  const g = mk();
  rect(g, 8, 2, 2, 2, C.woodDark);
  tri(g, 1, 3, 10, 4, C.red);
  rect(g, 3, 7, 6, 4, C.cream);
  rect(g, 3, 7, 6, 1, C.redDark);
  rect(g, 4, 9, 1, 1, C.blueLight);
  rect(g, 7, 9, 1, 1, C.blueLight);
  rect(g, 5, 9, 2, 2, C.wood);
  return outline(g);
}

function tower(): Grid {
  const g = mk();
  rect(g, 4, 1, 4, 2, C.blueLight);
  rect(g, 3, 3, 6, 8, C.blue);
  rect(g, 3, 3, 6, 1, C.sky);
  rect(g, 4, 5, 1, 1, C.cream);
  rect(g, 7, 5, 1, 1, C.cream);
  rect(g, 4, 8, 1, 1, C.cream);
  rect(g, 7, 8, 1, 1, C.cream);
  rect(g, 5, 10, 2, 1, C.stone);
  return outline(g);
}

function farm(): Grid {
  const g = mk();
  rect(g, 9, 1, 2, 2, C.gold);
  tri(g, 1, 3, 5, 2, C.redDark);
  rect(g, 1, 5, 5, 4, C.red);
  rect(g, 3, 7, 2, 2, C.wood);
  rect(g, 0, 9, 12, 2, C.green);
  rect(g, 0, 9, 12, 1, C.greenDark);
  rect(g, 2, 10, 1, 1, C.goldLight);
  rect(g, 5, 10, 1, 1, C.goldLight);
  rect(g, 8, 10, 1, 1, C.goldLight);
  return outline(g);
}

function mine(): Grid {
  const g = mk();
  tri(g, 0, 3, 12, 6, C.stone);
  tri(g, 2, 3, 8, 4, C.stoneDark);
  rect(g, 4, 8, 4, 3, C.ink);
  rect(g, 7, 8, 4, 2, C.wood);
  rect(g, 7, 10, 1, 1, C.woodDark);
  rect(g, 10, 10, 1, 1, C.woodDark);
  rect(g, 9, 6, 2, 2, C.gold);
  return outline(g);
}

function market(): Grid {
  const g = mk();
  for (let i = 0; i < 5; i++) rect(g, 1 + i * 2, 3, 2, 2, i % 2 ? C.cream : C.red);
  rect(g, 2, 5, 8, 5, C.cream2);
  rect(g, 2, 5, 8, 1, C.cream);
  rect(g, 2, 8, 8, 2, C.wood);
  rect(g, 5, 6, 2, 2, C.gold);
  return outline(g);
}

function factory(): Grid {
  const g = mk();
  rect(g, 8, 1, 2, 5, C.stoneDark);
  rect(g, 9, 0, 1, 1, C.blueLight);
  rect(g, 7, 0, 1, 1, C.blueLight);
  rect(g, 2, 5, 8, 6, C.purple);
  rect(g, 2, 5, 8, 1, C.purpleLight);
  rect(g, 3, 7, 2, 2, C.goldLight);
  rect(g, 7, 7, 2, 2, C.goldLight);
  rect(g, 5, 9, 2, 2, C.ink);
  return outline(g);
}

function temple(): Grid {
  const g = mk();
  tri(g, 2, 1, 8, 4, C.gold);
  rect(g, 3, 4, 6, 1, C.goldLight);
  rect(g, 2, 5, 8, 1, C.goldDark);
  rect(g, 2, 6, 1, 4, C.cream);
  rect(g, 5, 6, 1, 4, C.cream);
  rect(g, 9, 6, 1, 4, C.cream);
  rect(g, 1, 10, 10, 1, C.stone);
  return outline(g);
}

function park(): Grid {
  const g = mk();
  rect(g, 3, 6, 2, 5, C.woodDark);
  rect(g, 1, 3, 6, 3, C.green);
  rect(g, 2, 2, 4, 1, C.green);
  rect(g, 8, 7, 2, 4, C.woodDark);
  rect(g, 7, 5, 4, 2, C.greenDark);
  rect(g, 0, 10, 12, 1, C.greenDark);
  rect(g, 10, 3, 1, 1, C.goldLight);
  return outline(g);
}

function windmill(): Grid {
  const g = mk();
  rect(g, 6, 1, 1, 4, C.red);
  rect(g, 3, 4, 7, 1, C.red);
  rect(g, 4, 5, 4, 6, C.cream);
  rect(g, 4, 5, 4, 1, C.cream2);
  rect(g, 5, 9, 2, 2, C.wood);
  rect(g, 0, 11, 12, 1, C.greenDark);
  return outline(g);
}

function gold(): Grid {
  const g = mk();
  rect(g, 1, 8, 3, 3, C.goldDark);
  rect(g, 4, 8, 3, 3, C.goldDark);
  rect(g, 7, 8, 3, 3, C.goldDark);
  rect(g, 4, 3, 4, 4, C.gold);
  rect(g, 5, 2, 2, 1, C.goldLight);
  rect(g, 4, 6, 4, 1, C.goldLight);
  return outline(g);
}

function hotel(): Grid {
  const g = mk();
  rect(g, 1, 1, 10, 1, C.red);
  rect(g, 2, 2, 8, 9, C.cream);
  rect(g, 2, 2, 8, 1, C.cream2);
  for (let r = 0; r < 3; r++) {
    rect(g, 3, 4 + r * 2, 1, 1, C.blueLight);
    rect(g, 8, 4 + r * 2, 1, 1, C.blueLight);
  }
  rect(g, 5, 9, 2, 2, C.wood);
  return outline(g);
}

function stadium(): Grid {
  const g = mk();
  rect(g, 1, 3, 10, 6, C.stone);
  rect(g, 2, 4, 8, 4, C.green);
  rect(g, 3, 5, 6, 2, C.greenDark);
  rect(g, 0, 9, 12, 2, C.stoneDark);
  rect(g, 5, 5, 2, 2, C.cream);
  return outline(g);
}

const BUILDERS: Record<IconName, () => Grid> = {
  house,
  tower,
  farm,
  mine,
  market,
  factory,
  temple,
  park,
  windmill,
  gold,
  hotel,
  stadium,
};

export function PixelIcon({
  name,
  size = 28,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const cells = useMemo(() => {
    const g = (BUILDERS[name] ?? BUILDERS.house)();
    const out: { x: number; y: number; c: string }[] = [];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const c = g[y][x];
        if (c) out.push({ x, y, c });
      }
    }
    return out;
  }, [name]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
      role="presentation"
    >
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={1} height={1} fill={c.c} />
      ))}
    </svg>
  );
}
