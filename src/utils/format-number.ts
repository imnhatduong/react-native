export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace('$', '$ ');

export const formatCardNumber = (cardNumber: string): string => {
  const lastFourDigits = cardNumber.slice(-4);
  return `**** **** **** ${lastFourDigits}`;
};
