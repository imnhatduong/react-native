import { formatCardNumber, formatCurrency } from '../format-number';

describe('formatCurrency', () => {
  it('should format whole numbers correctly with space', () => {
    const result = formatCurrency(1000);
    expect(result).toBe('$ 1,000.00');
  });

  it('should format whole numbers correctly without space', () => {
    const result = formatCurrency(1000, false);
    expect(result).toBe('$1,000.00');
  });

  it('should format decimal numbers correctly with space', () => {
    const result = formatCurrency(1234.56);
    expect(result).toBe('$ 1,234.56');
  });

  it('should format decimal numbers correctly without space', () => {
    const result = formatCurrency(1234.56, false);
    expect(result).toBe('$1,234.56');
  });

  it('should format numbers with many decimal places with space', () => {
    const result = formatCurrency(999.999);
    expect(result).toBe('$ 1,000.00');
  });

  it('should format zero correctly with space', () => {
    const result = formatCurrency(0);
    expect(result).toBe('$ 0.00');
  });

  it('should format negative numbers correctly with space', () => {
    const result = formatCurrency(-500.5);
    expect(result).toBe('-$ 500.50');
  });

  it('should format negative numbers correctly without space', () => {
    const result = formatCurrency(-500.5, false);
    expect(result).toBe('-$500.50');
  });
});

describe('formatCardNumber', () => {
  it('masks all but last 4 digits', () => {
    expect(formatCardNumber('1234 5678 9012 3456')).toBe('**** **** **** 3456');
  });

  it('handles card number without spaces', () => {
    expect(formatCardNumber('1234567890123456')).toBe('**** **** **** 3456');
  });
});
