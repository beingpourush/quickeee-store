import React, { useMemo, useState } from "react";
import { ArrowLeft, Check, Copy, Lock, Sparkles, Tag, X } from "lucide-react";
import { formatINR } from "../data/products";
import { COUPONS, calculateCouponDiscount } from "../data/coupons";
import { useStore } from "../context/StoreContext";

export default function CouponsPage() {
  const { pricing, appliedCoupon, setAppliedCoupon, setScreen } = useStore();
  const [manualCode, setManualCode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);

  const { available, unavailable, bestCouponId } = useMemo(() => {
    const avail = [];
    const unavail = [];

    COUPONS.forEach((coupon) => {
      const savings = calculateCouponDiscount(coupon, pricing.subtotal);
      if (pricing.subtotal >= coupon.minOrder) {
        avail.push({ ...coupon, savings });
      } else {
        unavail.push({
          ...coupon,
          shortfall: coupon.minOrder - pricing.subtotal,
        });
      }
    });

    avail.sort((a, b) => b.savings - a.savings);
    unavail.sort((a, b) => a.shortfall - b.shortfall);

    return {
      available: avail,
      unavailable: unavail,
      bestCouponId: avail.length > 0 ? avail[0].id : null,
    };
  }, [pricing.subtotal]);

  const handleApplyCoupon = (coupon) => {
    setErrorMsg("");
    setAppliedCoupon(coupon);
    setScreen("bag");
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const code = manualCode.trim().toUpperCase();
    setErrorMsg("");

    if (!code) {
      setErrorMsg("Please enter a coupon code.");
      return;
    }

    const found = COUPONS.find((c) => c.code === code);
    if (!found) {
      setErrorMsg(`"${code}" is not a valid coupon code. Check the code and try again.`);
      return;
    }

    if (appliedCoupon && appliedCoupon.code === found.code) {
      setErrorMsg(`${found.code} is already applied to your bag.`);
      return;
    }

    if (pricing.subtotal < found.minOrder) {
      setErrorMsg(
        `Add ${formatINR(found.minOrder - pricing.subtotal)} more to unlock ${found.code} (min. order ${formatINR(found.minOrder)}).`
      );
      return;
    }

    handleApplyCoupon(found);
  };

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((curr) => (curr === code ? null : curr));
      }, 1200);
    } catch {
      // Clipboard blocked in some contexts; ignore gracefully
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F5F2EB]/95 backdrop-blur border-b-2 border-neutral-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setScreen("bag")}
              aria-label="Back to bag"
              className="p-1.5 border-2 border-neutral-950 bg-white hover:bg-neutral-950 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-black tracking-tight text-xl uppercase">
              Coupons
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase px-2 py-0.5 border border-neutral-950 bg-white">
              03 / OFFERS
            </span>
          </div>

          <span className="text-xs font-mono text-neutral-700">
            Bag Total:{" "}
            <strong className="text-neutral-950">
              {formatINR(pricing.subtotal)}
            </strong>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Manual Entry */}
        <section className="border-2 border-neutral-950 bg-white p-5">
          <label
            htmlFor="manual-coupon"
            className="block font-mono text-xs font-bold uppercase tracking-wider mb-3"
          >
            Have a coupon code?
          </label>
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              id="manual-coupon"
              type="text"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value.toUpperCase());
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g. FIRST200"
              className="flex-1 border-2 border-neutral-950 bg-[#F5F2EB] px-3.5 py-2.5 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-neutral-950 text-[#F5F2EB] font-mono text-xs font-bold uppercase border-2 border-neutral-950 hover:bg-[#E84A27] transition-colors cursor-pointer"
            >
              Apply
            </button>
          </form>
          {errorMsg && (
            <p
              role="alert"
              className="mt-2.5 text-xs font-medium text-red-700 bg-red-50 border border-red-300 px-3 py-2"
            >
              {errorMsg}
            </p>
          )}
        </section>

        {/* Currently Applied Banner */}
        {appliedCoupon && (
          <div className="border-2 border-emerald-700 bg-emerald-50 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Tag className="w-5 h-5 text-emerald-800 shrink-0" />
              <div>
                <p className="font-mono text-xs font-bold text-emerald-900">
                  {appliedCoupon.code} IS CURRENTLY APPLIED
                </p>
                <p className="text-xs text-emerald-800">
                  Saving you {formatINR(pricing.couponDiscount)} on this order.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAppliedCoupon(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono uppercase font-bold border border-emerald-800 text-emerald-900 hover:bg-emerald-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        )}

        {/* Available Coupons */}
        <section>
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider mb-3 text-neutral-700">
            Available Coupons ({available.length})
          </h2>

          {available.length === 0 ? (
            <div className="border-2 border-dashed border-neutral-400 bg-white p-6 text-center text-sm text-neutral-600">
              No coupons unlocked yet. Add more items to your bag to unlock
              savings.
            </div>
          ) : (
            <div className="space-y-4">
              {available.map((coupon) => {
                const isBest = coupon.id === bestCouponId;
                const isApplied = appliedCoupon?.code === coupon.code;
                return (
                  <article
                    key={coupon.id}
                    className={`border-2 bg-white p-5 ${
                      isBest ? "border-[#E84A27]" : "border-neutral-950"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-black text-sm px-2.5 py-1 bg-[#F5F2EB] border-2 border-dashed border-neutral-950">
                            {coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(coupon.code)}
                            aria-label={`Copy ${coupon.code}`}
                            className="p-1.5 border border-neutral-300 hover:border-neutral-950 text-neutral-600 cursor-pointer"
                          >
                            {copiedCode === coupon.code ? (
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {isBest && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-[#E84A27] text-white">
                              <Sparkles className="w-3 h-3" />
                              Best Offer
                            </span>
                          )}
                        </div>

                        <h3 className="font-black text-lg leading-tight">
                          {coupon.title}
                        </h3>
                        <p className="text-sm text-neutral-600">
                          {coupon.description}
                        </p>
                        <p className="text-xs font-mono text-emerald-700 font-bold">
                          Save {formatINR(coupon.savings)} with this code
                        </p>
                        <p className="text-[11px] font-mono text-neutral-500">
                          Min. order {formatINR(coupon.minOrder)} · Expires{" "}
                          {coupon.expiry}
                        </p>
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon(coupon)}
                          className={`w-full sm:w-auto px-5 py-2.5 font-mono text-xs font-bold uppercase border-2 border-neutral-950 transition-colors cursor-pointer ${
                            isApplied
                              ? "bg-emerald-700 text-white"
                              : "bg-neutral-950 text-[#F5F2EB] hover:bg-[#E84A27]"
                          }`}
                        >
                          {isApplied ? "Applied" : "Apply"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Unavailable Coupons */}
        {unavailable.length > 0 && (
          <section>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider mb-3 text-neutral-500">
              Unavailable ({unavailable.length})
            </h2>
            <div className="space-y-3">
              {unavailable.map((coupon) => (
                <article
                  key={coupon.id}
                  className="border-2 border-neutral-300 bg-neutral-100 p-4 opacity-85"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs px-2 py-0.5 bg-white border border-dashed border-neutral-400 text-neutral-600">
                          {coupon.code}
                        </span>
                        <span className="text-xs font-bold text-neutral-700">
                          {coupon.title}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600">
                        {coupon.description}
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">
                        Min. order {formatINR(coupon.minOrder)} · Expires{" "}
                        {coupon.expiry}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-300 text-xs font-mono font-bold text-[#E84A27] shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                      Add {formatINR(coupon.shortfall)} more to unlock
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Persistent Footer */}
      <footer className="border-t-2 border-neutral-950 bg-white py-3 px-4 text-center text-xs font-medium text-neutral-800">
        Made with ❤ by Pourush Goyal
      </footer>
    </div>
  );
}