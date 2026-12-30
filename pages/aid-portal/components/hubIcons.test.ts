import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildHubSections, HUB_SECTIONS } from '../hubData';

describe('иконки главной', () => {
  it('каждой карточке соответствует непустой SVG Persefona размером 24×24', () => {
    for (const item of HUB_SECTIONS.flatMap((section) => section.items)) {
      const svg = readFileSync(`public/persefona/hub-icons/${item.icon}.svg`, 'utf8');
      expect(svg).toMatch(/<svg\b[^>]*width="24"[^>]*height="24"/);
      expect(svg).toMatch(/<(path|rect|circle|line|polygon|ellipse)\b/);
    }
  });

  it('показывает Gradients только для Driver, Glass только для Rider', () => {
    const ids = (product: string) => buildHubSections(product).flatMap((section) => section.items.map((item) => item.id));
    expect(ids('driver')).toContain('gradients');
    expect(ids('driver')).not.toContain('glass');
    expect(ids('rider')).toContain('glass');
    expect(ids('rider')).not.toContain('gradients');
  });
});
