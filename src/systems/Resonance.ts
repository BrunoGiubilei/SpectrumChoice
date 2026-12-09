import { SPECTRA, SpectrumId, WHEEL } from '../data/spectra';

/** 0 = plena, 1 = parcial, 2 = dissonância */
export type ResonanceLevel = 0 | 1 | 2;

/** Distância mínima entre dois espectros na roda. */
export function wheelDistance(a: SpectrumId, b: SpectrumId, wheel: SpectrumId[] = WHEEL): number {
  const ia = wheel.indexOf(a);
  const ib = wheel.indexOf(b);
  if (ia < 0 || ib < 0) return wheel.length;
  const raw = Math.abs(ia - ib);
  return Math.min(raw, wheel.length - raw);
}

export function resonanceLevel(player: SpectrumId, env: SpectrumId): ResonanceLevel {
  const d = wheelDistance(player, env);
  if (d === 0) return 0;
  if (d === 1) return 1;
  return 2;
}

export interface ResonanceEffect {
  label: string;
  /** Multiplicador de velocidade de perigos. */
  hazardSpeed: number;
  /** Carga do anel de ressonância por segundo. */
  ringRate: number;
  /** Intensidade do tingimento da sala. */
  tintAlpha: number;
}

export const RESONANCE_EFFECTS: Record<ResonanceLevel, ResonanceEffect> = {
  0: { label: 'Ressonância plena', hazardSpeed: 1, ringRate: 20, tintAlpha: 0.1 },
  1: { label: 'Ressonância parcial', hazardSpeed: 1.15, ringRate: 0, tintAlpha: 0.07 },
  2: { label: 'Dissonância', hazardSpeed: 1.35, ringRate: -14, tintAlpha: 0.04 },
};

/** Resolve o espectro efetivo quando há afinadores ativos. */
export function resolveSpectrum(base: SpectrumId, chip?: SpectrumId | null): SpectrumId {
  return chip ?? base;
}

export function spectraAdjective(id: SpectrumId): string {
  const s = SPECTRA[id];
  return `${s.name} · ${s.alias}`;
}
