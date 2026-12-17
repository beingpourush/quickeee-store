import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "quickeee_kinetic_bag_v1";
const StoreContext = createContext(null);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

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

  const totalItems = bag.reduce((sum, item) => sum + item.qty, 0);

  return (
    <StoreContext.Provider value={{ screen, setScreen, bag, setBag, addToBag, totalItems }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}