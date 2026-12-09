export type SpectrumId = 'azul' | 'vermelho' | 'verde' | 'amarelo' | 'roxo';

export type SpectrumSymbol = 'circle' | 'triangle' | 'leaf' | 'square' | 'diamond';

export interface SpectrumConfig {
  id: SpectrumId;
  name: string;
  alias: string;
  color: number;
  css: string;
  symbol: SpectrumSymbol;
  verb: string;
  /** Posição na roda: vizinhos compartilham "ressonância parcial". */
  wheel: number;
  /** Frequência base para os efeitos sonoros. */
  pitch: number;
  item: string;
  speed: number;
  jump: number;
  gravity: number;
  drag: number;
}

export const SPECTRUM_IDS: SpectrumId[] = ['azul', 'vermelho', 'verde', 'amarelo', 'roxo'];

/** Ordem da roda (adjacência): azul - verde - roxo - vermelho - amarelo - azul */
export const WHEEL: SpectrumId[] = ['azul', 'verde', 'roxo', 'vermelho', 'amarelo'];

export const SPECTRA: Record<SpectrumId, SpectrumConfig> = {
  azul: {
    id: 'azul',
    name: 'Azul',
    alias: 'Sereno',
    color: 0x4aa3ff,
    css: '#4aa3ff',
    symbol: 'circle',
    verb: 'Planar',
    wheel: 0,
    pitch: 330,
    item: 'Gotas',
    speed: 0.85,
    jump: 1.0,
    gravity: 0.82,
    drag: 1.15,
  },
  vermelho: {
    id: 'vermelho',
    name: 'Vermelho',
    alias: 'Intenso',
    color: 0xff5a5a,
    css: '#ff5a5a',
    symbol: 'triangle',
    verb: 'Ímpeto',
    wheel: 3,
    pitch: 440,
    item: 'Faíscas',
    speed: 1.25,
    jump: 1.1,
    gravity: 1.05,
    drag: 0.55,
  },
  verde: {
    id: 'verde',
    name: 'Verde',
    alias: 'Curioso',
    color: 0x5ad46a,
    css: '#5ad46a',
    symbol: 'leaf',
    verb: 'Olhar',
    wheel: 1,
    pitch: 392,
    item: 'Sementes',
    speed: 1.0,
    jump: 1.0,
    gravity: 1.0,
    drag: 1.0,
  },
  amarelo: {
    id: 'amarelo',
    name: 'Amarelo',
    alias: 'Determinado',
    color: 0xffd04a,
    css: '#ffd04a',
    symbol: 'square',
    verb: 'Impacto',
    wheel: 4,
    pitch: 262,
    item: 'Âncoras',
    speed: 0.8,
    jump: 0.95,
    gravity: 1.15,
    drag: 1.3,
  },
  roxo: {
    id: 'roxo',
    name: 'Roxo',
    alias: 'Astuto',
    color: 0xb06aff,
    css: '#b06aff',
    symbol: 'diamond',
    verb: 'Vislumbre',
    wheel: 2,
    pitch: 494,
    item: 'Máscaras',
    speed: 1.05,
    jump: 1.0,
    gravity: 1.0,
    drag: 0.9,
  },
};
