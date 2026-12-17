import React from "react";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
  ArrowRight,
} from "lucide-react";
import { formatINR } from "../data/products";
import { useStore } from "../context/StoreContext";

export default function BagPage() {
  const {
    bag,
    totalItems,
    pricing,
    appliedCoupon,
    setAppliedCoupon,
    updateQty,
    updateVariant,
    removeFromBag,
    setScreen,
  } = useStore();

  const isCouponEligible =
    appliedCoupon && pricing.subtotal >= (appliedCoupon.minOrder || 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F5F2EB]/95 backdrop-blur border-b-2 border-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen("listing")}
              aria-label="Back to product listing"
              className="p-1.5 border-2 border-neutral-950 bg-white hover:bg-neutral-950 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-black tracking-tight text-xl uppercase">
              Your Bag
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase px-2 py-0.5 border border-neutral-950 bg-white">
              02 / BAG ({totalItems})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setScreen("listing")}
            className="text-xs font-mono uppercase underline underline-offset-4 hover:text-[#E84A27] cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {bag.length === 0 ? (
          /* Empty Bag State */
          <div className="max-w-lg mx-auto border-2 border-neutral-950 bg-white p-10 sm:p-14 text-center mt-8">
            <div className="w-16 h-16 mx-auto mb-5 border-2 border-neutral-950 bg-[#F5F2EB] flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 text-neutral-700" />
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-2">
              Your bag is empty
            </h1>
            <p className="text-sm text-neutral-600 mb-8">
              Looks like you haven&apos;t added any desk gear yet. Pick your
              favorites and come right back.
            </p>
            <button
              type="button"
              onClick={() => setScreen("listing")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-950 text-[#F5F2EB] font-mono text-xs uppercase font-bold border-2 border-neutral-950 hover:bg-[#E84A27] transition-colors cursor-pointer"
            >
              Browse Catalogue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Bag Items */}
            <section className="lg:col-span-7 xl:col-span-8 space-y-4">
              {/* Free delivery banner */}
              <div className="border-2 border-neutral-950 bg-white p-4 flex items-center gap-3">
                <Truck className="w-5 h-5 shrink-0 text-[#E84A27]" />
                {pricing.amountForFreeDelivery > 0 ? (
                  <p className="text-sm font-medium">
                    Add{" "}
                    <span className="font-mono font-bold text-[#E84A27]">
                      {formatINR(pricing.amountForFreeDelivery)}
                    </span>{" "}
                    more for <span className="font-bold">free delivery</span>{" "}
                    (otherwise {formatINR(49)}).
                  </p>
                ) : (
                  <p className="text-sm font-medium text-emerald-800">
                    Unlocked! Your order qualifies for{" "}
                    <span className="font-bold">free delivery</span>.
                  </p>
                )}
              </div>

              {/* Item Cards */}
              {bag.map((item) => {
                const discountPct = Math.round(
                  ((item.mrp - item.price) / item.mrp) * 100
                );
                return (
                  <article
                    key={`${item.productId}-${item.variant}`}
                    className="border-2 border-neutral-950 bg-white p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-28 h-40 sm:h-28 shrink-0 border-2 border-neutral-950 overflow-hidden bg-neutral-100">
                      <img
                        src={item.image}
                        alt={`${item.brand} ${item.name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-mono uppercase text-neutral-500">
                            {item.brand}
                          </p>
                          <h2 className="font-bold text-base leading-snug">
                            {item.name}
                          </h2>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-mono font-bold text-base">
                              {formatINR(item.price)}
                            </span>
                            <span className="font-mono text-xs text-neutral-400 line-through">
                              {formatINR(item.mrp)}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#E84A27]">
                              {discountPct}% OFF
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromBag(item.productId, item.variant)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="p-2 border border-neutral-300 text-neutral-600 hover:border-red-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-200">
                        {/* Variant Switcher */}
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`bag-variant-${item.productId}-${item.variant}`}
                            className="text-[11px] font-mono uppercase text-neutral-600"
                          >
                            Variant:
                          </label>
                          <select
                            id={`bag-variant-${item.productId}-${item.variant}`}
                            value={item.variant}
                            onChange={(e) =>
                              updateVariant(
                                item.productId,
                                item.variant,
                                e.target.value
                              )
                            }
                            className="border border-neutral-950 bg-[#F5F2EB] px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                          >
                            {item.variants.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border-2 border-neutral-950 bg-[#F5F2EB]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.variant, -1)
                              }
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-neutral-950 hover:text-white transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span
                              className="w-9 text-center font-mono text-sm font-bold"
                              aria-live="polite"
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(item.productId, item.variant, 1)
                              }
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-neutral-950 hover:text-white transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono font-bold text-sm min-w-[4.5rem] text-right">
                            {formatINR(item.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Right: Coupons & Price Breakdown */}
            <aside className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-24">
              {/* Coupon Box */}
              <div className="border-2 border-neutral-950 bg-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                    <Tag className="w-4 h-4 text-[#E84A27]" />
                    Coupons & Offers
                  </span>
                  <button
                    type="button"
                    onClick={() => setScreen("coupons")}
                    className="text-xs font-mono uppercase font-bold text-[#E84A27] hover:underline cursor-pointer"
                  >
                    {appliedCoupon ? "Change" : "View All"}
                  </button>
                </div>

                {appliedCoupon ? (
                  <div className="border border-emerald-700 bg-emerald-50 p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-emerald-900">
                        {appliedCoupon.code} APPLIED
                      </p>
                      <p className="text-xs text-emerald-800">
                        {isCouponEligible
                          ? `You save ${formatINR(pricing.couponDiscount)}`
                          : `Add ${formatINR(
                              appliedCoupon.minOrder - pricing.subtotal
                            )} more to unlock`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      aria-label="Remove applied coupon"
                      className="p-1.5 text-emerald-900 hover:bg-emerald-100 border border-emerald-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setScreen("coupons")}
                    className="w-full py-2.5 px-3 border-2 border-dashed border-neutral-950 bg-[#F5F2EB] text-xs font-mono uppercase font-bold hover:border-[#E84A27] hover:text-[#E84A27] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Apply a Coupon</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="border-2 border-neutral-950 bg-white p-5">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider pb-3 mb-4 border-b-2 border-neutral-950">
                  Price Details ({totalItems}{" "}
                  {totalItems === 1 ? "item" : "items"})
                </h2>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Total MRP</dt>
                    <dd className="font-mono font-medium">
                      {formatINR(pricing.totalMrp)}
                    </dd>
                  </div>

                  <div className="flex justify-between text-emerald-700">
                    <dt>Discount on MRP</dt>
                    <dd className="font-mono font-medium">
                      - {formatINR(pricing.productDiscount)}
                    </dd>
                  </div>

                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Coupon Discount</dt>
                    <dd
                      className={`font-mono font-medium ${
                        pricing.couponDiscount > 0
                          ? "text-emerald-700"
                          : "text-neutral-400"
                      }`}
                    >
                      {pricing.couponDiscount > 0
                        ? `- ${formatINR(pricing.couponDiscount)}`
                        : formatINR(0)}
                    </dd>
                  </div>

                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Delivery Fee</dt>
                    <dd className="font-mono font-medium">
                      {pricing.deliveryFee === 0 ? (
                        <span className="text-emerald-700 font-bold">FREE</span>
                      ) : (
                        formatINR(pricing.deliveryFee)
                      )}
                    </dd>
                  </div>

                  <div className="pt-3 mt-3 border-t-2 border-neutral-950 flex justify-between items-baseline">
                    <dt className="font-black uppercase text-base">
                      Amount Payable
                    </dt>
                    <dd className="font-mono font-black text-xl">
                      {formatINR(pricing.totalPayable)}
                    </dd>
                  </div>
                </dl>

                {pricing.totalSavings > 0 && (
                  <p className="mt-4 p-2.5 bg-emerald-50 border border-emerald-700 text-emerald-900 text-xs font-mono text-center font-bold">
                    You&apos;re saving {formatINR(pricing.totalSavings)} on this
                    order!
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setScreen("checkout")}
                  className="mt-5 w-full py-3.5 px-4 bg-neutral-950 text-[#F5F2EB] font-mono text-xs uppercase font-bold border-2 border-neutral-950 hover:bg-[#E84A27] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Proceed to Checkout ({formatINR(pricing.totalPayable)})
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Persistent Footer */}
      <footer className="border-t-2 border-neutral-950 bg-white py-3 px-4 text-center text-xs font-medium text-neutral-800">
        Made with ❤ by Pourush Goyal
      </footer>
    </div>
  );
}