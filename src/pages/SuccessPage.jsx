import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Calendar,
  CreditCard,
  MapPin,
  Package,
  ArrowRight,
  Hash,
} from "lucide-react";
import { formatINR } from "../data/products";
import { useStore } from "../context/StoreContext";

export default function SuccessPage() {
  const { lastOrder, clearBagAfterOrder, setScreen } = useStore();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimateIn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!lastOrder) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F5F2EB] text-neutral-950">
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 text-center">
          <div className="border-2 border-neutral-950 bg-white p-10">
            <h1 className="text-2xl font-black uppercase mb-2">
              No active order found
            </h1>
            <p className="text-sm text-neutral-600 mb-6">
              Head back to the catalogue to browse products and place a test
              order.
            </p>
            <button
              type="button"
              onClick={() => setScreen("listing")}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-950 text-white font-mono text-xs uppercase font-bold cursor-pointer"
            >
              Back to Catalogue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </main>
        <footer className="border-t-2 border-neutral-950 bg-white py-3 px-4 text-center text-xs font-medium text-neutral-800">
          Made with ❤ by Pourush Goyal
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-neutral-950">
      {/* Header */}
      <header className="bg-[#F5F2EB] border-b-2 border-neutral-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-block w-3 h-3 bg-emerald-600 border border-neutral-950" />
            <span className="font-black tracking-tight text-xl uppercase">
              KINETIC SUPPLY
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase px-2 py-0.5 border border-neutral-950 bg-white">
              05 / CONFIRMED
            </span>
          </div>
          <span className="text-xs font-mono text-neutral-600">
            {lastOrder.placedAt}
          </span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Hero Confirmation Card */}
        <section
          className={`border-2 border-neutral-950 bg-white p-6 sm:p-8 transition-all duration-500 ease-out ${
            animateIn
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-3"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-neutral-950">
            <div className="flex items-start sm:items-center gap-4">
              <div
                className={`w-12 h-12 shrink-0 border-2 border-neutral-950 bg-emerald-100 text-emerald-700 flex items-center justify-center transition-transform duration-500 ${
                  animateIn ? "scale-100" : "scale-75"
                }`}
              >
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="font-mono text-xs uppercase font-bold text-emerald-700 mb-0.5">
                  Payment Successful (Mocked)
                </p>
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  Order Confirmed!
                </h1>
                <p className="text-sm text-neutral-600 mt-0.5">
                  We&apos;ve queued your desk gear for dispatch.
                </p>
              </div>
            </div>

            <div className="border-2 border-neutral-950 bg-[#F5F2EB] px-4 py-2.5 sm:text-right">
              <span className="block text-[10px] font-mono uppercase text-neutral-500">
                Amount Paid
              </span>
              <span className="font-mono font-black text-xl text-neutral-950">
                {formatINR(lastOrder.amountPaid)}
              </span>
            </div>
          </div>

          {/* Order Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-sm">
            <div className="border border-neutral-300 bg-[#F5F2EB] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-neutral-500 mb-1">
                <Hash className="w-3.5 h-3.5 text-[#E84A27]" />
                Order ID
              </p>
              <p className="font-mono font-bold text-sm">
                {lastOrder.orderId}
              </p>
            </div>

            <div className="border border-neutral-300 bg-[#F5F2EB] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-neutral-500 mb-1">
                <CreditCard className="w-3.5 h-3.5 text-[#E84A27]" />
                Payment Method
              </p>
              <p className="font-bold text-sm">{lastOrder.paymentMethod}</p>
            </div>

            <div className="border border-neutral-300 bg-[#F5F2EB] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-mono uppercase text-neutral-500 mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#E84A27]" />
                Estimated Delivery
              </p>
              <p className="font-bold text-sm text-emerald-800">
                {lastOrder.estimatedDelivery}
              </p>
            </div>
          </div>
        </section>

        {/* Items & Delivery Address */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Items Summary */}
          <section className="md:col-span-7 border-2 border-neutral-950 bg-white p-5">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider pb-3 mb-4 border-b-2 border-neutral-950">
              <Package className="w-4 h-4 text-[#E84A27]" />
              Items Ordered ({lastOrder.items.reduce((s, i) => s + i.qty, 0)})
            </h2>

            <ul className="divide-y divide-neutral-200">
              {lastOrder.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover border border-neutral-950 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{item.name}</p>
                      <p className="text-xs font-mono text-neutral-500">
                        {item.variant} × {item.qty}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-sm shrink-0">
                    {formatINR(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            {lastOrder.couponCode && (
              <div className="mt-4 pt-3 border-t border-neutral-200 flex justify-between text-xs font-mono text-emerald-700 font-bold">
                <span>Coupon Applied ({lastOrder.couponCode})</span>
                <span>- {formatINR(lastOrder.pricing.couponDiscount)}</span>
              </div>
            )}
          </section>

          {/* Delivery Address & Action */}
          <section className="md:col-span-5 flex flex-col justify-between border-2 border-neutral-950 bg-white p-5">
            <div>
              <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider pb-3 mb-4 border-b-2 border-neutral-950">
                <MapPin className="w-4 h-4 text-[#E84A27]" />
                Delivering To
              </h2>

              <p className="font-bold text-sm">
                {lastOrder.address.name}{" "}
                <span className="ml-1 text-[10px] font-mono uppercase px-1.5 py-0.5 bg-neutral-950 text-white">
                  {lastOrder.address.label}
                </span>
              </p>
              <p className="text-sm text-neutral-700 mt-1">
                {lastOrder.address.line1}, {lastOrder.address.city},{" "}
                {lastOrder.address.state} – {lastOrder.address.pincode}
              </p>
              <p className="text-xs font-mono text-neutral-500 mt-1">
                Phone: {lastOrder.address.phone}
              </p>
            </div>

            <button
              type="button"
              onClick={clearBagAfterOrder}
              className="mt-6 w-full py-3.5 px-4 bg-neutral-950 text-[#F5F2EB] font-mono text-xs uppercase font-bold border-2 border-neutral-950 hover:bg-[#E84A27] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </div>
      </main>

      {/* Persistent Footer */}
      <footer className="border-t-2 border-neutral-950 bg-white py-3 px-4 text-center text-xs font-medium text-neutral-800">
        Made with ❤ by Pourush Goyal
      </footer>
    </div>
  );
}