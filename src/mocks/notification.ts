import { Notification } from '@/interfaces';

export const NOTIFICATIONS_MOCK: Notification[] = [
  {
    id: '1',
    title: 'Your order #123456789 has been confirmed',
    image:
      'https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/1.png',
    message:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Turpis pretium et in arcu adipiscing nec. Turpis pretium et in arcu adipiscing nec. ',
    isRead: false,
  },
  {
    id: '2',
    title: 'Your order #123456789 has been canceled',
    image:
      'https://cdn.dummyjson.com/products/images/beauty/Essence%20Mascara%20Lash%20Princess/1.png',
    message:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Turpis pretium et in arcu adipiscing nec. Turpis pretium et in arcu adipiscing nec. ',
    isRead: true,
  },
];
