export interface ReviewCustomer {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  country?: string;
  state?: string;
}

export interface Review {
  _id?: string;
  id?: string;
  rating: number;
  comment?: string;
  response?: string;
  createdAt?: string;
  updatedAt?: string;
  customer?: ReviewCustomer | string;
  user?: ReviewCustomer | string;
  buyer?: ReviewCustomer | string;
  product?: { _id?: string; name?: string } | string;
}

export interface ReviewsPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ReviewsResponseData {
  reviews: Review[];
  pagination?: ReviewsPagination;
  summary?: {
    total?: number;
    averageRating?: number;
    distribution?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
  };
}

