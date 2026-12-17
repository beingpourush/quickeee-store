import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "quickeee_kinetic_bag_v1";
const COUPON_KEY = "quickeee_kinetic_coupon_v1";
const StoreContext = createContext(null);

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 49;

export function StoreProvider({ children }) {
  const [screen, setScreen] = useState("listing");

  const [bag, setBag] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [appliedCoupon]);

  const addToBag = (product, variant) => {
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          brand: product.brand,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          image: product.image,
          variants: product.variants,
          variant,
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (productId, variant, delta) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const updateVariant = (productId, oldVariant, newVariant) => {
    if (oldVariant === newVariant) return;
    setBag((prev) => {
      const source = prev.find(
        (item) => item.productId === productId && item.variant === oldVariant
      );
      if (!source) return prev;

      const targetExists = prev.some(
        (item) => item.productId === productId && item.variant === newVariant
      );

      if (targetExists) {
        return prev
          .filter(
            (item) =>
              !(item.productId === productId && item.variant === oldVariant)
          )
          .map((item) =>
            item.productId === productId && item.variant === newVariant
              ? { ...item, qty: item.qty + source.qty }
              : item
          );
      }

      return prev.map((item) =>
        item.productId === productId && item.variant === oldVariant
          ? { ...item, variant: newVariant }
          : item
      );
    });
  };

  const removeFromBag = (productId, variant) => {
    setBag((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const clearBagAfterOrder = () => {
    setBag([]);
    setAppliedCoupon(null);
    setLastOrder(null);
    setScreen("listing");
  };

  const totalItems = bag.reduce((sum, item) => sum + item.qty, 0);

  const pricing = useMemo(() => {
    const totalMrp = bag.reduce((sum, item) => sum + item.mrp * item.qty, 0);
    const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const productDiscount = totalMrp - subtotal;

    let couponDiscount = 0;
    if (appliedCoupon && subtotal >= (appliedCoupon.minOrder || 0)) {
      if (appliedCoupon.type === "flat") {
        couponDiscount = appliedCoupon.value;
      } else if (appliedCoupon.type === "percent") {
        const raw = Math.round((subtotal * appliedCoupon.value) / 100);
        couponDiscount = appliedCoupon.maxDiscount
          ? Math.min(raw, appliedCoupon.maxDiscount)
          : raw;
      }
      couponDiscount = Math.min(couponDiscount, subtotal);
    }

    const amountAfterCoupon = Math.max(0, subtotal - couponDiscount);
    const deliveryFee =
      subtotal === 0 || amountAfterCoupon > FREE_DELIVERY_THRESHOLD
        ? 0
        : DELIVERY_FEE;
    const amountForFreeDelivery =
      subtotal === 0 || amountAfterCoupon > FREE_DELIVERY_THRESHOLD
        ? 0
        : FREE_DELIVERY_THRESHOLD + 1 - amountAfterCoupon;
    const totalPayable = amountAfterCoupon + deliveryFee;

    return {
      totalMrp,
      subtotal,
      productDiscount,
      couponDiscount,
      deliveryFee,
      amountForFreeDelivery,
      totalPayable,
      totalSavings: productDiscount + couponDiscount,
    };
  }, [bag, appliedCoupon]);

  return (
    <StoreContext.Provider
      value={{
        screen,
        setScreen,
        bag,
        setBag,
        addToBag,
        updateQty,
        updateVariant,
        removeFromBag,
        appliedCoupon,
        setAppliedCoupon,
        totalItems,
        pricing,
        lastOrder,
        setLastOrder,
        clearBagAfterOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}