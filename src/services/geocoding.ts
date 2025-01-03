import { AddressResponse } from '@/interfaces';

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

type SearchAddressResponse = {
  place_id: string;
  address: {
    house_number: string;
    road: string;
    city: string;
    town: string;
    postcode: string;
    state: string;
    country: string;
  };
};

export const searchAddress = async (
  query: string,
): Promise<AddressResponse[]> => {
  const response = await fetch(
    `${NOMINATIM_BASE_URL}/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`,
  );
  const data: SearchAddressResponse[] = await response.json();

  return data.map(item => ({
    id: item.place_id,
    streetNumber: item.address?.house_number || '',
    streetName: item.address?.road || '',
    city: item.address?.city || item.address?.town || '',
    postalCode: item.address?.postcode || '',
    district: item.address?.state || '',
    country: item.address?.country || '',
  }));
};
