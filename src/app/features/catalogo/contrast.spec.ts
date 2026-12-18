/// <reference types="node" />
import { readFileSync } from 'node:fs';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(offset => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

it('keeps search and filter borders at 3:1 or higher against both backgrounds', () => {
  const styles = readFileSync('src/styles.scss', 'utf8');
  const border = styles.match(/--control-border:\s*(#[\da-f]{6})/i)![1];
  const page = styles.match(/html\s*\{\s*background:\s*(#[\da-f]{6})/i)![1];
  for (const background of [page, '#ffffff']) {
    expect((luminance(background) + 0.05) / (luminance(border) + 0.05)).toBeGreaterThanOrEqual(3);
  }
  for (const name of ['search-input', 'category-filter']) {
    const css = readFileSync(`src/app/shared/components/${name}/${name}.scss`, 'utf8');
    expect(css).toMatch(/border:\s*1px solid var\(--control-border\)/);
  }
});
