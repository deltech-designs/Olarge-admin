import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import Wrapper from "../components/Wrapper";
import RatingBar from "./RatingBar";
import ReviewCard from "./ReviewCard";
import reviewService from "../services/review.service";
import type { Review, ReviewCustomer } from "../types/review";

const Reviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState<ReviewCustomer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    reviewService.getReviews({ page: 1, limit: 20 }).then((data) => {
      setReviews(data.reviews);
      setTotal(data.pagination?.total ?? data.summary?.total ?? data.reviews.length);
    }).catch(() => setError("Unable to load reviews. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const distribution = useMemo(() => [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((review) => Number(review.rating) === stars).length;
    return { stars, count, percentage: reviews.length ? Math.round((count / reviews.length) * 100) : 0 };
  }), [reviews]);

  return <Wrapper><section className="w-full">
    <h1 className="text-xl font-semibold text-[#2B2B2B] mb-5">Reviews</h1>
    <div className="bg-white rounded-lg border border-[#EEEEEE] shadow-[0_2px_8px_rgba(0,0,0,0.08)] px-6 py-6">
      <div className="mb-6"><div className="flex items-center gap-3 mb-4"><span className="text-sm font-medium text-[#2B2B2B]">{total} reviews</span><span className="text-[#FFA800] text-sm">★★★★★</span></div><div className="space-y-2 max-w-md">{distribution.map((r) => <RatingBar key={r.stars} {...r} />)}</div></div>
      {loading && <p className="text-sm text-[#777] py-8 text-center">Loading reviews...</p>}
      {error && <p className="text-sm text-red-600 py-8 text-center">{error}</p>}
      {!loading && !error && reviews.length === 0 && <p className="text-sm text-[#777] py-8 text-center">No reviews yet.</p>}
      {!loading && !error && reviews.length > 0 && <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5">{reviews.map((review, index) => <ReviewCard key={review._id || review.id || index} review={review} onCustomerClick={setSelectedCustomer} />)}</div>}
    </div>

    {selectedCustomer && <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4" onClick={() => setSelectedCustomer(null)}><div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl" onClick={(event) => event.stopPropagation()}><div className="flex justify-between items-center mb-5"><h2 className="text-lg font-semibold text-[#2B2B2B]">Customer details</h2><button type="button" onClick={() => setSelectedCustomer(null)} aria-label="Close"><X size={20} /></button></div><div className="space-y-3 text-sm"><p><span className="text-[#888]">Name:</span> {selectedCustomer.name || "Not provided"}</p><p><span className="text-[#888]">Email:</span> {selectedCustomer.email || "Not provided"}</p><p><span className="text-[#888]">Phone:</span> {selectedCustomer.phoneNumber || "Not provided"}</p><p><span className="text-[#888]">Location:</span> {selectedCustomer.state || selectedCustomer.country || "Not provided"}</p></div></div></div>}
  </section></Wrapper>;
};

export default Reviews;

