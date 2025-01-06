import { formatDate } from '../date';

describe('formatDate', () => {
  it('formats database date string correctly', () => {
    expect(formatDate('2024-03-20')).toBe('20/03/2024');
  });

  it('formats full database timestamp correctly', () => {
    expect(formatDate('2024-03-20 15:30:45')).toBe('20/03/2024');
  });
});
