import { ThumbsDown, ThumbsUp } from "lucide-react";
import type { Review, ReviewCustomer } from "../types/review";

const getCustomer = (review: Review): ReviewCustomer => {
  const customer = review.customer ?? review.user ?? review.buyer;
  return typeof customer === "object" && customer ? customer : { name: typeof customer === "string" ? customer : undefined };
};

const ReviewCard = ({ review, onCustomerClick }: { review: Review; onCustomerClick: (customer: ReviewCustomer) => void }) => {
  const customer = getCustomer(review);
  const name = customer.name || "Unknown customer";
  const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
  const date = review.createdAt ? new Date(review.createdAt).toLocaleDateString() : "Date unavailable";

  return (
    <div className="border-b border-[#F0F0F0] pb-5">
      <div className="flex items-start gap-3 mb-2">
        {customer.avatar ? (
          <img src={customer.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
        ) : (
          <span className="w-9 h-9 rounded-full bg-[#E5EDE7] flex items-center justify-center text-[#2F7A3D] font-semibold text-sm shrink-0">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <button type="button" onClick={() => onCustomerClick(customer)} className="text-sm font-medium text-[#2F7A3D] hover:underline text-left">
            {name}
          </button>
          <p className="text-xs text-[#8A8A8A]">{customer.country || customer.state || "Customer"}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <span className="text-[#FFA800] text-sm tracking-tight">{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
        <span className="text-xs text-[#9A9A9A]">{date}</span>
      </div>

      <p className="text-sm text-[#444] mb-2.5">{review.comment || "No comment provided."}</p>
      <div className="flex items-center gap-4 mb-3">
        <span className="text-xs text-[#8A8A8A]">Helpful?</span>
        <button type="button" className="flex items-center gap-1 text-xs text-[#8A8A8A] hover:text-[#2F7A3D]"><ThumbsUp size={13} /> Yes</button>
        <button type="button" className="flex items-center gap-1 text-xs text-[#8A8A8A] hover:text-[#E23434]"><ThumbsDown size={13} /> No</button>
      </div>
      {review.response && <div className="bg-[#F7F9F8] rounded-md px-3.5 py-2.5"><p className="text-xs font-medium text-[#2B2B2B] mb-0.5">Olarge Response</p><p className="text-xs text-[#666]">{review.response}</p></div>}
    </div>
  );
};

export default ReviewCard;

