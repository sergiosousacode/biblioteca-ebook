/// <reference types="node" />
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BookService } from '../services/book.service';
import { BOOKS, CATEGORIES } from './books.mock';

const patterns = {
  cover: /^\/images\/covers\/[a-zA-Z0-9_-]+\.(?:svg|webp|avif|png|jpe?g)$/,
  pdf: /^\/ebooks\/[a-z0-9-]+\.pdf$/,
};

function readAsset(kind: keyof typeof patterns, url: string) {
  if (!patterns[kind].test(url)) throw new Error('Invalid asset path: ' + url);

  // Inspect each component before descending, including public itself.
  const parts = url.slice(1).split('/');
  const name = parts.pop()!;
  let directory = '.';
  for (const part of ['public', ...parts]) {
    directory = join(directory, part);
    if (!lstatSync(directory).isDirectory())
      throw new Error('Invalid asset directory: ' + directory);
  }
  const path = join(directory, name);
  const file = lstatSync(path);
  if (!file.isFile() || !file.size) throw new Error('Invalid or empty asset: ' + path);
  return readFileSync(path);
}

function checkPdf(url: string | null): void {
  if (url === null) return;
  const bytes = readAsset('pdf', url);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.subarray(-1024).toString('latin1').trimEnd().endsWith('%%EOF')).toBe(true);
}

describe('Catalog assets', () => {
  it('uses unique non-empty IDs', () => {
    const ids = BOOKS.map((book) => book.id.trim());
    expect(ids).not.toContain('');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('uses unique category IDs and non-blank names', () => {
    const ids = CATEGORIES.map(category => category.id.trim());
    expect(ids).not.toContain('');
    expect(new Set(ids).size).toBe(ids.length);
    for (const category of CATEGORIES) {
      expect(category.name.trim(), category.id).not.toBe('');
    }
  });

  it('assigns every book to an existing category', () => {
    const ids = new Set(CATEGORIES.map(category => category.id));
    for (const book of BOOKS) {
      expect(ids.has(book.categoryId), book.id).toBe(true);
    }
  });

  it.each(BOOKS)('checks the local cover for $id', (book) => {
    const bytes = readAsset('cover', book.coverUrl);
    if (!book.coverUrl.endsWith('.svg')) return;

    const xml = new DOMParser().parseFromString(bytes.toString(), 'image/svg+xml');
    expect(xml.querySelector('parsererror')).toBeNull();
    const svg = xml.documentElement;
    expect(svg.localName).toBe('svg');
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.getAttribute('width')).toBe('360');
    expect(svg.getAttribute('height')).toBe('460');
    expect(svg.getAttribute('viewBox')).toBe('0 0 360 460');
  });

  it.each(BOOKS)('checks the optional PDF path and file markers for $id', (book) => {
    expect(new BookService().getPdfUrl(book)).toBe(book.pdfUrl);
    checkPdf(book.pdfUrl);
  });

  it('allows an unavailable PDF without reading a file', () => {
    expect(() => checkPdf(null)).not.toThrow();
  });

  it('rejects paths outside the allowed folders before filesystem access', () => {
    for (const path of [
      '/images/covers/../other.svg',
      '/images/covers/%2e%2e%2fother.webp',
      'https://example.org/image.svg',
      '/ebooks/image.png',
      '/images/covers/a\\b.svg',
    ]) {
      expect(() => readAsset('cover', path)).toThrow('Invalid asset path');
    }
    for (const path of [
      '/ebooks/../other.pdf',
      '//example.org/test.pdf',
      '/images/covers/test.pdf',
    ]) {
      expect(() => readAsset('pdf', path)).toThrow('Invalid asset path');
    }
  });
});
