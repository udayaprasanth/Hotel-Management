/**
 * Format a numeric INR price using Indian locale grouping without decimal paise.
 * @param {number|string} price
 * @returns {string}
 */
export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
