import { formatAddress } from '../address';
import { Address } from '@/interfaces';

describe('formatAddress', () => {
  it('should format complete address correctly', () => {
    const address: Address = {
      streetNumber: '25',
      streetName: 'rue Robert Latouche',
      city: 'Nice',
      postalCode: '06200',
      district: "Côte D'azur",
      country: 'France',
    };

    const result = formatAddress(address);
    expect(result).toBe(
      "25 rue Robert Latouche, Nice, 06200, Côte D'azur, France",
    );
  });

  it('should handle missing street number', () => {
    const address: Address = {
      streetNumber: '',
      streetName: 'rue Robert Latouche',
      city: 'Nice',
      postalCode: '06200',
      district: "Côte D'azur",
      country: 'France',
    };

    const result = formatAddress(address);
    expect(result).toBe(
      "rue Robert Latouche, Nice, 06200, Côte D'azur, France",
    );
  });

  it('should handle missing optional fields', () => {
    const address: Address = {
      streetNumber: '25',
      streetName: 'rue Robert Latouche',
      city: 'Nice',
      postalCode: '',
      district: '',
      country: 'France',
    };

    const result = formatAddress(address);
    expect(result).toBe('25 rue Robert Latouche, Nice, France');
  });

  it('should handle empty address', () => {
    const address: Address = {
      streetNumber: '',
      streetName: '',
      city: '',
      postalCode: '',
      district: '',
      country: '',
    };

    const result = formatAddress(address);
    expect(result).toBe('');
  });
});
