import React from "react";
import { StoreProvider, useStore } from "./context/StoreContext";
import ProductListing from "./pages/ProductListing";
import BagPage from "./pages/BagPage";
import CouponsPage from "./pages/CouponsPage";
import CheckoutPage from "./pages/CheckoutPage";

function ScreenRouter() {
  const { screen, setScreen, bag } = useStore();

  if (screen === "listing") return <ProductListing />;
  if (screen === "bag") return <BagPage />;
  if (screen === "coupons") return <CouponsPage />;
  if (screen === "checkout") return <CheckoutPage />;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F5F2EB] p-6">
      <div className="max-w-xl mx-auto w-full border-2 border-neutral-950 bg-white p-6 mt-10">
        <p className="font-mono text-xs uppercase text-neutral-500 mb-1">
          Screen Placeholder
        </p>
        <h2 className="text-2xl font-black uppercase mb-2">{screen}</h2>
        <p className="text-sm text-neutral-700 mb-4">
          Current items in bag: <strong>{bag.length}</strong>
        </p>
        <button
          type="button"
          onClick={() => setScreen("listing")}
          className="px-4 py-2 bg-neutral-950 text-white text-xs font-mono uppercase cursor-pointer"
        >
          Back to 01 Product Listing
        </button>
      </div>
      <footer className="text-center text-xs font-medium text-neutral-800 pt-8">
        Made with ❤ by Pourush Goyal
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ScreenRouter />
    </StoreProvider>
  );
}