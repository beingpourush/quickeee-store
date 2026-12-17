import React, { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Check, RotateCcw } from "lucide-react";
import { CATEGORIES, PRODUCTS, formatINR } from "../data/products";
import { useStore } from "../context/StoreContext";

function ProductSkeleton() {
  return (
    <div className="border-2 border-neutral-900 bg-white p-3 animate-pulse">
      <div className="aspect-square w-full bg-neutral-200 mb-3" />
      <div className="h-3 w-16 bg-neutral-200 mb-2" />
      <div className="h-4 w-3/4 bg-neutral-300 mb-3" />
      <div className="h-8 w-full bg-neutral-200 mb-3" />
      <div className="h-10 w-full bg-neutral-300" />
    </div>
  );
}

export default function ProductListing() {
  const { addToBag, totalItems, setScreen } = useStore();
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [selectedVariants, setSelectedVariants] = useState(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, p.variants[0]]))
  );
  const [justAddedId, setJustAddedId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  const visibleProducts = useMemo(() => {
    const filtered =
      category === "All"
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => p.category === category);

    if (sortBy === "price-asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount-desc") {
      const disc = (p) => ((p.mrp - p.price) / p.mrp) * 100;
      filtered.sort((a, b) => disc(b) - disc(a));
    }
    return filtered;
  }, [category, sortBy]);

  const handleAdd = (product) => {
    const variant = selectedVariants[product.id] || product.variants[0];
    addToBag(product, variant);
    setJustAddedId(product.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F5F2EB]/95 backdrop-blur border-b-2 border-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-block w-3 h-3 bg-[#E84A27] border border-neutral-950" />
            <span className="font-black tracking-tight text-xl uppercase">
              KINETIC SUPPLY
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase px-2 py-0.5 border border-neutral-950 bg-white">
              01 / CATALOGUE
            </span>
          </div>

          <button
            type="button"
            onClick={() => setScreen("bag")}
            aria-label={`Open bag with ${totalItems} items`}
            className="flex items-center gap-2 px-3.5 py-2 bg-neutral-950 text-[#F5F2EB] font-semibold text-sm border-2 border-neutral-950 hover:bg-[#E84A27] hover:text-white transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag</span>
            <span className="ml-0.5 px-1.5 py-0.5 text-xs font-mono bg-[#E84A27] text-white border border-white/20">
              {totalItems}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-neutral-950 pb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-neutral-600 mb-1">
              Tactile Hardware & Desk Objects
            </p>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight uppercase leading-none">
              Built for focus.
            </h1>
          </div>
          <p className="text-sm text-neutral-700 max-w-md">
            Small-batch keycaps, coiled cables, desk mats, and audio gear. Pick a
            variant and build your bag.
          </p>
        </div>

        {/* Filter & Sort Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-mono uppercase border-2 border-neutral-950 transition-colors cursor-pointer ${
                    active
                      ? "bg-neutral-950 text-[#F5F2EB]"
                      : "bg-white text-neutral-950 hover:bg-neutral-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-mono uppercase text-neutral-700">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border-2 border-neutral-950 px-3 py-1.5 text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Discount: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid / States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="border-2 border-neutral-950 bg-white p-12 text-center">
            <p className="font-mono uppercase text-sm mb-2">No products found</p>
            <p className="text-neutral-600 text-sm mb-6">
              Try switching categories or resetting your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All");
                setSortBy("featured");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 text-white text-xs font-mono uppercase cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleProducts.map((product) => {
              const discountPct = Math.round(
                ((product.mrp - product.price) / product.mrp) * 100
              );
              const chosenVariant = selectedVariants[product.id] || product.variants[0];
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="border-2 border-neutral-950 bg-white flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-square overflow-hidden bg-neutral-100 border-b-2 border-neutral-950">
                      <img
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-[#E84A27] text-white font-mono text-xs font-bold px-2 py-0.5 border border-neutral-950">
                        {discountPct}% OFF
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase text-neutral-500 mb-1">
                        <span>{product.brand}</span>
                        <span>{product.category}</span>
                      </div>
                      <h2 className="font-bold text-base leading-snug text-neutral-950 mb-2">
                        {product.name}
                      </h2>

                      <div className="flex items-baseline gap-2 mb-4">
                        <span className="font-mono font-bold text-lg text-neutral-950">
                          {formatINR(product.price)}
                        </span>
                        <span className="font-mono text-xs text-neutral-400 line-through">
                          {formatINR(product.mrp)}
                        </span>
                      </div>

                      {/* Variant Picker */}
                      <div className="mb-3">
                        <label
                          htmlFor={`variant-${product.id}`}
                          className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                        >
                          Variant
                        </label>
                        <select
                          id={`variant-${product.id}`}
                          value={chosenVariant}
                          onChange={(e) =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          className="w-full border border-neutral-950 bg-[#F5F2EB] px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                        >
                          {product.variants.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <button
                      type="button"
                      onClick={() => handleAdd(product)}
                      className={`w-full py-2.5 px-4 text-xs font-mono uppercase font-bold border-2 border-neutral-950 flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isAdded
                          ? "bg-emerald-700 text-white"
                          : "bg-neutral-950 text-white hover:bg-[#E84A27]"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          Added ({chosenVariant})
                        </>
                      ) : (
                        "Add to Bag"
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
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