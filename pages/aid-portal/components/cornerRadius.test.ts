import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PARAMS,
  DIALOG,
  bottomInset,
  cornerElements,
  cornerGap,
  dialogRadiusLimit,
  fitOf,
  radiusToken,
  resolveChain,
  roundedRectPath,
  uniform,
} from '../cornerRadiusModel';

describe('стенд концентрических скруглений по Dialog Rider (presentbook-16)', () => {
  const p = DEFAULT_PARAMS;

  it('Dialog сейчас — radius-32 и radius-16, кнопка концентрична острову', () => {
    const chain = resolveChain('D', 55, p);
    expect(chain).toEqual({ inset: 16, rDialog: 32, rButton: 16, padding: 16, pill: false });
    expect(resolveChain('D', 55, { ...p, inset: 30, padding: 4 })).toEqual(chain);
    const [button] = cornerElements(chain, false);
    expect(fitOf(chain.rDialog, button.ox, button.oy, button.radius)).toBe('concentric');
    expect(dialogRadiusLimit(cornerElements(chain, true))).toBe(32);
  });

  it('стратегии А, Б, Г', () => {
    expect(resolveChain('A', 55, p)).toEqual({ inset: 16, rDialog: 39, rButton: 23, padding: 16, pill: false });
    expect(resolveChain('B', 55, p)).toEqual({ inset: 23, rDialog: 32, rButton: 16, padding: 16, pill: false });
    expect(resolveChain('B', 80, p).inset).toBe(32);
    expect(resolveChain('G', 55, p)).toEqual({ inset: 16, rDialog: 44, rButton: 28, padding: 16, pill: true });
    expect(dialogRadiusLimit(cornerElements(resolveChain('G', 55, p), false))).toBeNull();
  });

  it('зазор: концентрично — равен отступу; меньший радиус сужает; за краем — обрезается', () => {
    expect(cornerGap(55, 16, 16, 39)).toBeCloseTo(16, 1);
    expect(cornerGap(55, 16, 16, 20)).toBeLessThan(15);
    expect(fitOf(55, 16, 16, 39)).toBe('concentric');
    expect(fitOf(55, 16, 16, 20)).toBe('narrows');
    expect(fitOf(55, 16, 16, 45)).toBe('widens');
    expect(fitOf(60, 0, 0, 4)).toBe('clipped');
    // разные отступы: остров А при экране 62 — бока 16, низ 34
    expect(fitOf(62, 16, 34, 46)).toBe('concentric');
    expect(fitOf(62, 16, 34, 20)).toBe('narrows');
  });

  it('круг и капсула — допустимо, пока не обрезаются; крестик в углу radius-32 — допустимо', () => {
    expect(fitOf(32, DIALOG.close.right, DIALOG.close.top, DIALOG.close.size / 2, 'circle')).toBe('widens');
    expect(fitOf(32, 16, 16, 28, 'pill')).toBe('widens');
    expect(fitOf(80, 2, 2, 10, 'circle')).toBe('clipped');
  });

  it('низ острова: safe area 34 на скруглённом экране, иначе — как бока', () => {
    expect(bottomInset(55, 16)).toBe(34);
    expect(bottomInset(0, 16)).toBe(16);
  });

  it('токены Rider: только значения шкалы', () => {
    expect(radiusToken(32)).toBe('radius-32');
    expect(radiusToken(39)).toBeNull();
    expect(radiusToken(28, true)).toBe('radius-pill');
  });

  it('путь: дуга, плавный угол, ноль — прямоугольник', () => {
    expect(roundedRectPath(100, 50, uniform(0), 'arc')).toBe('M 100 0 L 100 50 L 0 50 L 0 0 Z');
    expect(roundedRectPath(100, 50, uniform(10), 'arc').startsWith('M 90 0')).toBe(true);
    expect(roundedRectPath(100, 50, uniform(10), 'smooth').startsWith('M 84 0')).toBe(true);
    expect(roundedRectPath(100, 50, uniform(40), 'smooth')).not.toMatch(/NaN/);
  });
});
