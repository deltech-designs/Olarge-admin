import api from "./api";
import type { ApiResponse } from "../types/auth";
import type { Review, ReviewsResponseData } from "../types/review";

const normalizeReviews = (payload: unknown): ReviewsResponseData => {
  const data = (payload || {}) as Partial<ReviewsResponseData> & {
    data?: Partial<ReviewsResponseData>;
  };
  const source = data.data && typeof data.data === "object" ? data.data : data;
  const reviews = Array.isArray(source.reviews)
    ? source.reviews
    : Array.isArray(payload)
      ? payload
      : [];

  return {
    reviews: reviews as Review[],
    pagination: source.pagination,
    summary: source.summary,
  };
};

export const reviewService = {
  /** GET /reviews - reviews for the authenticated seller/admin */
  async getReviews(params?: { page?: number; limit?: number }): Promise<ReviewsResponseData> {
    const response = await api.get<ApiResponse<ReviewsResponseData> | ReviewsResponseData | Review[]>(
      "/reviews",
      { params }
    );
    return normalizeReviews(response.data);
  },
};

export default reviewService;

