import { searchAddress } from '../geocoding';

describe('Geocoding Service', () => {
  const mockResponse = [
    {
      place_id: '123',
      address: {
        house_number: '42',
        road: 'Main Street',
        city: 'Boston',
        town: null,
        postcode: '02108',
        state: 'Suffolk',
        country: 'United States',
      },
    },
    {
      place_id: '456',
      address: {
        house_number: null,
        road: 'Broadway',
        city: null,
        town: 'Manhattan',
        postcode: '10007',
        state: 'New York',
        country: 'United States',
      },
    },
  ];

  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockResponse),
      }),
    ) as jest.Mock;
  });

  it('fetches and transforms address data correctly', async () => {
    const results = await searchAddress('Boston');

    expect(fetch).toHaveBeenCalledWith(
      'https://nominatim.openstreetmap.org/search?q=Boston&format=json&addressdetails=1&limit=5',
    );

    expect(results).toEqual([
      {
        id: '123',
        streetNumber: '42',
        streetName: 'Main Street',
        city: 'Boston',
        postalCode: '02108',
        district: 'Suffolk',
        country: 'United States',
      },
      {
        id: '456',
        streetNumber: '',
        streetName: 'Broadway',
        city: 'Manhattan',
        postalCode: '10007',
        district: 'New York',
        country: 'United States',
      },
    ]);
  });

  it('handles empty response data', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve([]),
      }),
    ) as jest.Mock;

    const results = await searchAddress('NonexistentPlace');
    expect(results).toEqual([]);
  });

  it('properly encodes query parameters', async () => {
    await searchAddress('New York City');
    expect(fetch).toHaveBeenCalledWith(
      'https://nominatim.openstreetmap.org/search?q=New%20York%20City&format=json&addressdetails=1&limit=5',
    );
  });
});
