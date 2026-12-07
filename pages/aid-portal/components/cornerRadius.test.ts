import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PARAMS,
  cornerGap,
  fitOf,
  radiusToken,
  resolveChain,
  roundedRectPath,
  uniform,
} from '../cornerRadiusModel';

describe('стенд концентрических скруглений (presentbook-16)', () => {
  const p = DEFAULT_PARAMS;

  it('А — каскад от угла экрана, не меньше минимума', () => {
    expect(resolveChain('A', 55, p)).toEqual({ inset: 16, rDialog: 39, rButton: 23 });
    expect(resolveChain('A', 0, p)).toEqual({ inset: 16, rDialog: 8, rButton: 8 });
  });

  it('Б — радиусы постоянные, inset плавает в пределах clamp', () => {
    expect(resolveChain('B', 55, p)).toEqual({ inset: 23, rDialog: 32, rButton: 16 });
    expect(resolveChain('B', 0, p).inset).toBe(16);
    expect(resolveChain('B', 80, p).inset).toBe(32);
  });

  it('Г — кнопка-капсула', () => {
    expect(resolveChain('G', 55, p)).toEqual({ inset: 16, rDialog: 40, rButton: 24 });
  });

  it('зазор в углу: при концентричности равен отступу, меньший радиус его сужает', () => {
    expect(cornerGap(55, 16, 39)).toBeCloseTo(16, 6);
    expect(cornerGap(55, 16, 20)).toBeLessThan(16);
    expect(fitOf(55, 16, 39)).toBe('concentric');
    expect(fitOf(55, 16, 20)).toBe('narrows');
    expect(fitOf(55, 16, 45)).toBe('widens');
    expect(fitOf(0, 16, 8)).toBe('widens');
  });

  it('токены Rider: только значения шкалы, иначе null', () => {
    expect(radiusToken(16)).toBe('radius-16');
    expect(radiusToken(39)).toBeNull();
    expect(radiusToken(24, true)).toBe('radius-pill');
  });

  it('путь: дуга без сглаживания, плавный угол длиннее, ноль — прямоугольник', () => {
    expect(roundedRectPath(100, 50, uniform(0), 'arc')).toBe('M 100 0 L 100 50 L 0 50 L 0 0 Z');
    const arc = roundedRectPath(100, 50, uniform(10), 'arc');
    expect(arc.startsWith('M 90 0')).toBe(true);
    const smooth = roundedRectPath(100, 50, uniform(10), 'smooth');
    expect(smooth.startsWith('M 84 0')).toBe(true);
    expect(smooth).not.toMatch(/NaN/);
    expect(roundedRectPath(100, 50, uniform(40), 'smooth')).not.toMatch(/NaN/);
  });
});
