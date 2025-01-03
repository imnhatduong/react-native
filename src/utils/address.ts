import { Address } from '@/interfaces';

export const formatAddress = (address: Address): string => {
  const parts = [
    // Street
    [address.streetNumber, address.streetName].filter(Boolean).join(' '),
    // City
    address.city,
    // Postal code
    address.postalCode,
    // district
    address.district,
    // Country
    address.country,
  ];

  return parts.filter(Boolean).join(', ');
};
