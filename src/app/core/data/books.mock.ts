import { Book } from '../models/book';
import { Category } from '../models/category';

export const CATEGORIES: readonly Category[] = [
  { id: 'poesia', name: 'Poesia' },
  { id: 'literatura', name: 'Literatura' },
  { id: 'historias-populares', name: 'Histórias populares' },
];

// Obras e autores fictícios, com PDFs locais de demonstração em public/ebooks/.
export const BOOKS: readonly Book[] = [
  { id: 'versos-do-amanhecer', title: 'Versos do amanhecer', author: 'Clara Monte', categoryId: 'poesia', coverUrl: '/images/covers/amanhecer.svg', synopsis: 'Poemas sobre os pequenos recomeços que habitam cada manhã.', publicationYear: 2021, pdfUrl: '/ebooks/versos-do-amanhecer.pdf' },
  { id: 'casa-das-mares', title: 'A casa das marés', author: 'Tomás Vale', categoryId: 'literatura', coverUrl: '/images/covers/mares.svg', synopsis: 'Uma casa à beira-mar guarda as memórias de três gerações.', publicationYear: 2020, pdfUrl: '/ebooks/casa-das-mares.pdf' },
  { id: 'causos-do-sertao', title: 'Causos do sertão', author: 'Bento Oliveira', categoryId: 'historias-populares', coverUrl: '/images/covers/sertao.svg', synopsis: 'Histórias imaginadas ao redor de uma conversa no fim da tarde.', publicationYear: 2019, pdfUrl: '/ebooks/causos-do-sertao.pdf' },
  { id: 'jardim-de-palavras', title: 'Jardim de palavras', author: 'Lia Campos', categoryId: 'poesia', coverUrl: '/images/covers/jardim.svg', synopsis: 'Uma coleção de versos sobre o tempo, o cuidado e a natureza.', publicationYear: 2023, pdfUrl: '/ebooks/jardim-de-palavras.pdf' },
  { id: 'entre-ruas-e-rios', title: 'Entre ruas e rios', author: 'Clara Monte', categoryId: 'literatura', coverUrl: '/images/covers/rios.svg', synopsis: 'Encontros inesperados transformam a rotina de uma pequena cidade.', publicationYear: 2022, pdfUrl: '/ebooks/entre-ruas-e-rios.pdf' },
  { id: 'historias-da-lua', title: 'Histórias que a lua conta', author: 'Nina Luz', categoryId: 'historias-populares', coverUrl: '/images/covers/lua.svg', synopsis: 'Contos inventados que celebram a imaginação e a tradição oral.', publicationYear: 2024, pdfUrl: '/ebooks/historias-da-lua.pdf' },
];
