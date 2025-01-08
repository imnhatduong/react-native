export const formatCurrency = (amount: number, hasSpace = true): string => {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return hasSpace ? formatted.replace('$', '$ ') : formatted;
};

export const formatCardNumber = (cardNumber: string): string => {
  const lastFourDigits = cardNumber.slice(-4);
  return `**** **** **** ${lastFourDigits}`;
};
