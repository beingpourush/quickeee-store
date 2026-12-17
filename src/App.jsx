import React from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import ProductListing from "./pages/ProductListing";
import BagPage from "./pages/BagPage";
import CouponsPage from "./pages/CouponsPage";
import CheckoutPage from "./pages/CheckoutPage";
import SuccessPage from "./pages/SuccessPage";

function ScreenRouter() {
  const { screen } = useStore();

  if (screen === "bag") return <BagPage />;
  if (screen === "coupons") return <CouponsPage />;
  if (screen === "checkout") return <CheckoutPage />;
  if (screen === "success") return <SuccessPage />;
  return <ProductListing />;
}

export default function App() {
  return (
    <StoreProvider>
      <ScreenRouter />
    </StoreProvider>
  );
}