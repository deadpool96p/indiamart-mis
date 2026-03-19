export const formatCurrency = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '0';
  return '₹' + amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatPercent = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '0%';
  return amount.toString() + '%';
};

export const formatNumber = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined) return '0';
  return amount.toLocaleString('en-IN');
};
