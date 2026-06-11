export interface User {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'admin';
  browsingHistory?: string[];
  wishlist?: string[];
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  originalPrice: number;
  ratings: number;
  reviewsCount: number;
  images: string[];
  specifications: Record<string, string>;
  stock: number;
  featured?: boolean;
  trending?: boolean;
  platforms?: {
    name: string;
    price: number;
    coupon?: string;
  }[];
  offers?: string[];
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid';
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  createdAt: string;
}
