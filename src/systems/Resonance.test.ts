import { describe, expect, it } from 'vitest';
import { resonanceLevel, resolveSpectrum, wheelDistance } from './Resonance';

describe('roda de espectros', () => {
  it('mesmo espectro tem distância 0', () => {
    expect(wheelDistance('azul', 'azul')).toBe(0);
  });

  it('vizinhos têm distância 1 nas duas direções', () => {
    expect(wheelDistance('azul', 'verde')).toBe(1);
    expect(wheelDistance('verde', 'azul')).toBe(1);
    expect(wheelDistance('amarelo', 'azul')).toBe(1);
  });

  it('espectros não vizinhos têm distância 2', () => {
    expect(wheelDistance('azul', 'roxo')).toBe(2);
    expect(wheelDistance('vermelho', 'azul')).toBe(2);
  });

  it('mapeia distância para nível de ressonância', () => {
    expect(resonanceLevel('verde', 'verde')).toBe(0);
    expect(resonanceLevel('verde', 'roxo')).toBe(1);
    expect(resonanceLevel('verde', 'amarelo')).toBe(2);
  });
});

describe('afinadores', () => {
  it('o afinador sobrescreve o espectro base', () => {
    expect(resolveSpectrum('azul', 'vermelho')).toBe('vermelho');
    expect(resolveSpectrum('azul', null)).toBe('azul');
  });
});
