export const getUsdRate = (): number => {
  return Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
};

export const roundToCents = (val: number): number => {
  if (isNaN(val) || !isFinite(val)) return 0;
  return Math.round((val + Number.EPSILON) * 100) / 100;
};

export const formatPrice = (price: number | string | undefined | null) => {
  if (price === undefined || price === null || price === "") return "";
  
  const rate = getUsdRate();
  
  // Extract numerical value if string
  let numPrice: number;
  if (typeof price === 'string') {
    // Remove currency symbols and non-numeric characters except decimal point and negative sign
    const cleaned = price.replace(/[^\d.-]/g, '');
    numPrice = parseFloat(cleaned);
  } else {
    numPrice = Number(price);
  }
  
  if (isNaN(numPrice)) return String(price);
  
  const usdPrice = roundToCents(numPrice / rate);
  
  // Return formatted USD string with exact 2 decimal places
  return `$${usdPrice.toFixed(2)}`;
};
