import { CONCERN_FILTERS, PRODUCTS } from '../src/data/products.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { category = 'all', concern = 'all', q = '', sort = 'featured' } = req.query || {};
  const query = String(q).trim().toLowerCase();

  let list = PRODUCTS.filter((product) => {
    if (category === 'skincare' && product.category !== 'skincare') return false;
    if (category === 'makeup' && product.category !== 'makeup') return false;
    if (category === 'bestsellers' && !product.isBestseller) return false;
    if (category === 'new' && !product.isNew) return false;

    if (concern !== 'all' && !product.concerns.includes(concern)) {
      return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.subCategory,
        product.category,
        product.tagline,
        ...product.actives,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  if (sort === 'price-asc') {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    list = [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  }

  return res.status(200).json({
    products: list,
    concerns: CONCERN_FILTERS,
    total: list.length,
  });
}
