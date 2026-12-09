import { SpectrumId } from './spectra';

export const TILE = 16;
export const ROOM_W = 30 * TILE; // 480
export const ROOM_H = 17 * TILE; // 272

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlatformDef extends Rect {
  kind: 'structural' | 'extra';
  /** Espectro dono da plataforma extra: só fica sólida com esse espectro ativo. */
  spectrum?: SpectrumId;
  /** Quebra com o Impacto (amarelo). */
  cracked?: boolean;
  /** Só aparece durante o Olhar (verde). */
  hidden?: boolean;
  /** Parede ilusória: bloqueia o andar, mas o Vislumbre (roxo) atravessa. */
  illusion?: boolean;
}

export interface SpikeDef extends Rect {
  dir?: 'up' | 'down';
}

export interface OrbDef extends Rect {
  axis: 'x' | 'y';
  range: number;
  speed: number;
}

export interface CoinDef {
  x: number;
  y: number;
  spectrum: SpectrumId;
}

export interface ChipDef {
  x: number;
  y: number;
  target: 'player' | 'env';
  spectrum: SpectrumId;
  duration: number;
}

export interface RoomDef {
  id: string;
  name: string;
  env: SpectrumId;
  spawn: { x: number; y: number };
  goal: Rect;
  platforms: PlatformDef[];
  spikes: SpikeDef[];
  orbs: OrbDef[];
  coins: CoinDef[];
  chips: ChipDef[];
  hint?: string;
}

const t = (n: number) => n * TILE;

const rect = (x: number, y: number, w: number, h: number): Rect => ({
  x: t(x),
  y: t(y),
  w: t(w),
  h: t(h),
});

const structural = (x: number, y: number, w: number, h: number): PlatformDef => ({
  ...rect(x, y, w, h),
  kind: 'structural',
});

const extra = (
  x: number,
  y: number,
  w: number,
  h: number,
  spectrum: SpectrumId,
  opts: { cracked?: boolean; hidden?: boolean } = {},
): PlatformDef => ({
  ...rect(x, y, w, h),
  kind: 'extra',
  spectrum,
  ...opts,
});

const sideWalls = (): PlatformDef[] => [
  { x: 0, y: 0, w: 6, h: ROOM_H, kind: 'structural' },
  { x: ROOM_W - 6, y: 0, w: 6, h: ROOM_H, kind: 'structural' },
];

const goalDoor = (): Rect => ({ x: t(28), y: t(13), w: TILE, h: t(2) });

export const ROOMS: RoomDef[] = [
  {
    id: 'primeiro-tom',
    name: 'Primeiro Tom',
    env: 'azul',
    spawn: { x: t(1.5), y: t(13) },
    goal: goalDoor(),
    hint: '← → mover · Espaço pular · 1-5 trocar espectro',
    platforms: [
      ...sideWalls(),
      structural(0, 15, 30, 2),
      structural(3, 13, 4, 1),
      structural(9, 11, 4, 1),
      structural(15, 13, 3, 1),
      structural(20, 10, 4, 1),
      structural(24, 12, 4, 1),
      extra(8, 8, 3, 1, 'azul'),
      extra(21, 7, 2, 1, 'azul'),
      extra(13, 8, 2, 1, 'vermelho'),
    ],
    spikes: [],
    orbs: [],
    coins: [
      { x: t(9.5), y: t(7.2), spectrum: 'azul' },
      { x: t(22), y: t(6.2), spectrum: 'azul' },
      { x: t(16.5), y: t(12.2), spectrum: 'azul' },
      { x: t(14), y: t(7.2), spectrum: 'vermelho' },
    ],
    chips: [],
  },
  {
    id: 'contratempo',
    name: 'Contratempo',
    env: 'vermelho',
    spawn: { x: t(1.5), y: t(13) },
    goal: goalDoor(),
    hint: 'Plataformas da SUA cor ficam sólidas. Trocar no ar é permitido.',
    platforms: [
      ...sideWalls(),
      structural(0, 15, 6, 2),
      structural(10, 15, 5, 2),
      structural(19, 15, 11, 2),
      structural(4, 12, 3, 1),
      structural(11, 10, 3, 1),
      structural(17, 12, 3, 1),
      structural(23, 9, 4, 1),
      extra(7, 13, 2, 1, 'vermelho'),
      extra(16, 13, 2, 1, 'vermelho'),
      extra(11, 7, 2, 1, 'azul'),
    ],
    spikes: [
      { x: t(6), y: t(16), w: t(4), h: t(1) },
      { x: t(15), y: t(16), w: t(4), h: t(1) },
    ],
    orbs: [{ x: t(20), y: t(13.5), w: 12, h: 12, axis: 'x', range: t(3), speed: 38 }],
    coins: [
      { x: t(7.5), y: t(12.2), spectrum: 'vermelho' },
      { x: t(16.5), y: t(12.2), spectrum: 'vermelho' },
      { x: t(12), y: t(6.2), spectrum: 'azul' },
      { x: t(24.5), y: t(8.2), spectrum: 'verde' },
    ],
    chips: [],
  },
  {
    id: 'afinacao',
    name: 'Afinação',
    env: 'verde',
    spawn: { x: t(1.5), y: t(13) },
    goal: goalDoor(),
    hint: 'X usa o verbo do espectro. Segure o pulo para planar.',
    platforms: [
      ...sideWalls(),
      structural(0, 15, 8, 2),
      structural(12, 15, 18, 2),
      structural(25, 9, 3, 1),
      extra(8, 13, 2, 1, 'verde', { hidden: true }),
      extra(10.5, 13, 2, 1, 'verde', { hidden: true }),
      extra(13, 12, 2, 1, 'azul'),
      extra(22, 12, 3, 1, 'amarelo'),
      { ...rect(15, 10, 1, 5), kind: 'extra', spectrum: 'amarelo', cracked: true },
    ],
    spikes: [{ x: t(8), y: t(15), w: t(4), h: t(1) }],
    orbs: [],
    coins: [
      { x: t(14), y: t(11.2), spectrum: 'azul' },
      { x: t(23.5), y: t(11.2), spectrum: 'amarelo' },
      { x: t(26), y: t(8.2), spectrum: 'verde' },
      { x: t(9), y: t(12.2), spectrum: 'verde' },
    ],
    chips: [
      { x: t(13.5), y: t(14.2), target: 'player', spectrum: 'azul', duration: 12000 },
      { x: t(19), y: t(14.2), target: 'env', spectrum: 'amarelo', duration: 12000 },
    ],
  },
  {
    id: 'acorde',
    name: 'Acorde Final',
    env: 'roxo',
    spawn: { x: t(1.5), y: t(13) },
    goal: goalDoor(),
    hint: 'Acorde final: combine todos os tons.',
    platforms: [
      ...sideWalls(),
      structural(0, 15, 5, 2),
      structural(19, 15, 11, 2),
      structural(22, 12, 4, 1),
      extra(6, 12, 3, 1, 'vermelho'),
      extra(10, 12, 3, 1, 'azul'),
      extra(14, 12, 3, 1, 'amarelo'),
      extra(19, 12, 2, 1, 'verde', { hidden: true }),
      { ...rect(17, 8, 1, 8), kind: 'structural', illusion: true },
    ],
    spikes: [{ x: t(21), y: t(15), w: t(3), h: t(1) }],
    orbs: [{ x: t(20), y: t(13.5), w: 12, h: 12, axis: 'x', range: t(3), speed: 44 }],
    coins: [
      { x: t(7), y: t(11.2), spectrum: 'vermelho' },
      { x: t(11), y: t(11.2), spectrum: 'azul' },
      { x: t(15), y: t(11.2), spectrum: 'amarelo' },
      { x: t(20), y: t(11.2), spectrum: 'verde' },
      { x: t(24), y: t(11.2), spectrum: 'roxo' },
    ],
    chips: [{ x: t(15.5), y: t(11), target: 'player', spectrum: 'roxo', duration: 12000 }],
  },
];
