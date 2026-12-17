export const COUPONS = [
  {
    id: "c-01",
    code: "FIRST200",
    type: "flat",
    value: 200,
    minOrder: 999,
    expiry: "31 Dec 2026",
    title: "Flat ₹200 off",
    description: "Valid on orders above ₹999 across all desk hardware.",
  },
  {
    id: "c-02",
    code: "DESK15",
    type: "percent",
    value: 15,
    maxDiscount: 300,
    minOrder: 1499,
    expiry: "15 Jan 2027",
    title: "15% off up to ₹300",
    description: "Save 15% on keycaps, cables, and desk mats over ₹1,499.",
  },
  {
    id: "c-03",
    code: "SETUP500",
    type: "flat",
    value: 500,
    minOrder: 3999,
    expiry: "31 Jan 2027",
    title: "Flat ₹500 off",
    description: "Big bundle discount for orders of ₹3,999 and above.",
  },
  {
    id: "c-04",
    code: "AUDIO10",
    type: "percent",
    value: 10,
    maxDiscount: 800,
    minOrder: 5999,
    expiry: "28 Feb 2027",
    title: "10% off up to ₹800",
    description: "Extra savings on studio audio and flagship builds above ₹5,999.",
  },
  {
    id: "c-05",
    code: "WELCOME100",
    type: "flat",
    value: 100,
    minOrder: 499,
    expiry: "31 Dec 2026",
    title: "Flat ₹100 off",
    description: "Quick starter discount on any order above ₹499.",
  },
  {
    id: "c-06",
    code: "MEGA1000",
    type: "flat",
    value: 1000,
    minOrder: 9999,
    expiry: "10 Feb 2027",
    title: "Flat ₹1,000 off",
    description: "Unlock ₹1,000 off on cart values of ₹9,999 or more.",
  },
];

export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < (coupon.minOrder || 0)) return 0;
  let discount = 0;
  if (coupon.type === "flat") {
    discount = coupon.value;
  } else if (coupon.type === "percent") {
    const raw = Math.round((subtotal * coupon.value) / 100);
    discount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  }
  return Math.min(discount, subtotal);
}