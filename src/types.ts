export interface Review {
  id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  propertyType: string;
  district: string;
  description: string;
  image_url: string;
  images?: string[];
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  amenities?: string[];
  status: 'Available' | 'Sold';
  createdAt: string;
  avgRating?: number;
  reviewCount?: number;
  reviews?: Review[];
  coordinates?: { lat: number; lng: number };
  owner_phone?: string;
  owner_email?: string;
  views?: number;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
  created_at: string;
  type?: 'Visitor' | 'Registered';
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: 'admin' | 'customer';
}

export interface Interest {
  id: string;
  user_id: string;
  property_id: string;
  user_name: string;
  user_email: string;
  property_title: string;
  created_at: string;
}
