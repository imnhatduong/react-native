export type Product = {
  id: string;
  title: string;
  description?: string;
  image: string;
  price: number;
  rating: number;
  totalReviews: number;
  quantity?: number;
  category?: string;
  isFavorite?: boolean;
  color?: string;
};
