// Sample catalogue. Replace with your API.
import type { ShapeName } from 'expressivetail';
import type { Tone } from './dashboard';

export interface CatalogProduct {
  id: string; name: string; category: string; price: number; rating: number; reviews: number;
  stock: number; sold: number; shape: ShapeName; a: Tone; b: Tone; added: number;
}

export const categories = ['Lighting', 'Seating', 'Textiles', 'Decor', 'Tables', 'Outdoor'];

export const products: CatalogProduct[] = [
  { id: 'p1', name: 'Aurora Desk Lamp', category: 'Lighting', price: 129, rating: 4.8, reviews: 312, stock: 8, sold: 482, shape: 'cookie12', a: 'primary', b: 'tertiary', added: 40 },
  { id: 'p2', name: 'Petal Lounge Chair', category: 'Seating', price: 849, rating: 4.9, reviews: 128, stock: 34, sold: 311, shape: 'flower8', a: 'tertiary', b: 'secondary', added: 12 },
  { id: 'p3', name: 'Bloom Vase Set', category: 'Decor', price: 112, rating: 4.6, reviews: 205, stock: 22, sold: 276, shape: 'clover4', a: 'secondary', b: 'primary', added: 90 },
  { id: 'p4', name: 'Cloud Throw Blanket', category: 'Textiles', price: 74.5, rating: 4.7, reviews: 540, stock: 120, sold: 812, shape: 'sunny', a: 'primary', b: 'secondary', added: 200 },
  { id: 'p5', name: 'Orbit Wall Clock', category: 'Decor', price: 59.9, rating: 4.3, reviews: 98, stock: 0, sold: 190, shape: 'cookie9', a: 'tertiary', b: 'primary', added: 150 },
  { id: 'p6', name: 'Pebble Side Table', category: 'Tables', price: 239, rating: 4.5, reviews: 77, stock: 15, sold: 143, shape: 'squircle', a: 'secondary', b: 'tertiary', added: 30 },
  { id: 'p7', name: 'Ripple Rug', category: 'Textiles', price: 410, rating: 4.4, reviews: 61, stock: 9, sold: 88, shape: 'cookie6', a: 'primary', b: 'tertiary', added: 60 },
  { id: 'p8', name: 'Halo Pendant', category: 'Lighting', price: 189, rating: 4.7, reviews: 143, stock: 41, sold: 230, shape: 'pentagon', a: 'tertiary', b: 'primary', added: 5 },
  { id: 'p9', name: 'Fern Planter', category: 'Decor', price: 44, rating: 4.2, reviews: 230, stock: 64, sold: 402, shape: 'flower8', a: 'secondary', b: 'primary', added: 120 },
  { id: 'p10', name: 'Dune Cushion', category: 'Textiles', price: 38, rating: 4.5, reviews: 310, stock: 3, sold: 655, shape: 'clover4', a: 'primary', b: 'secondary', added: 70 },
  { id: 'p11', name: 'Arc Floor Lamp', category: 'Lighting', price: 299, rating: 4.6, reviews: 54, stock: 18, sold: 97, shape: 'sunny', a: 'secondary', b: 'tertiary', added: 2 },
  { id: 'p12', name: 'Moss Bench', category: 'Seating', price: 520, rating: 4.1, reviews: 23, stock: 6, sold: 41, shape: 'cookie12', a: 'tertiary', b: 'secondary', added: 18 },
  { id: 'p13', name: 'Tide Coffee Table', category: 'Tables', price: 460, rating: 4.8, reviews: 66, stock: 27, sold: 120, shape: 'cookie9', a: 'primary', b: 'tertiary', added: 25 },
  { id: 'p14', name: 'Ember Candle Trio', category: 'Decor', price: 32, rating: 4.9, reviews: 801, stock: 210, sold: 1430, shape: 'pentagon', a: 'tertiary', b: 'primary', added: 300 },
];
