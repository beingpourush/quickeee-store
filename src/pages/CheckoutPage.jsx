import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  MapPin,
  Plus,
  Smartphone,
  Banknote,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { formatINR } from "../data/products";
import { useStore } from "../context/StoreContext";

const INITIAL_ADDRESSES = [
  {
    id: "addr-1",
    label: "Home",
    name: "Pourush Goyal",
    phone: "9876501234",
    line1: "14, Maple Residency, 100 Feet Road, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
  },
  {
    id: "addr-2",
    label: "Work",
    name: "Pourush Goyal",
    phone: "9876501234",
    line1: "Suite 402, Orion Tech Park, Outer Ring Road",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560103",
  },
];;

const POPULAR_BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank"];
const ALL_BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "IndusInd Bank",
  "Yes Bank",
];

function detectCardNetwork(digits) {
  if (!digits) return null;
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits))
    return "Mastercard";
  if (/^(60|65|81|82|508|353|356)/.test(digits)) return "RuPay";
  return null;
}

function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function CheckoutPage() {
  const { bag, totalItems, pricing, appliedCoupon, setLastOrder, setScreen } =
    useStore();

  // Address state
  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(
    INITIAL_ADDRESSES[0].id
  );
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Other",
    name: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [addressError, setAddressError] = useState("");

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiApp, setUpiApp] = useState("Google Pay");
  const [upiId, setUpiId] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const [selectedBank, setSelectedBank] = useState("HDFC Bank");

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const cardDigits = cardNumber.replace(/\D/g, "");
  const cardNetwork = detectCardNetwork(cardDigits);
  const codAllowed = pricing.totalPayable < 5000;

  // Validation
  const isUpiValid = useMemo(() => {
    const trimmed = upiId.trim();
    if (!trimmed) return false;
    return /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(trimmed);
  }, [upiId]);

  const isCardValid = useMemo(() => {
    if (cardDigits.length !== 16) return false;
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) return false;
    if (!/^\d{3,4}$/.test(cardCvv)) return false;
    if (cardName.trim().length < 2) return false;
    return true;
  }, [cardDigits, cardExpiry, cardCvv, cardName]);

  const isPaymentValid = useMemo(() => {
    if (bag.length === 0) return false;
    if (paymentMethod === "upi") return isUpiValid;
    if (paymentMethod === "card") return isCardValid;
    if (paymentMethod === "netbanking") return Boolean(selectedBank);
    if (paymentMethod === "cod") return codAllowed;
    return false;
  }, [
    bag.length,
    paymentMethod,
    isUpiValid,
    isCardValid,
    selectedBank,
    codAllowed,
  ]);

  const handleSaveNewAddress = (e) => {
    e.preventDefault();
    if (
      !newAddress.name.trim() ||
      !/^\d{10}$/.test(newAddress.phone.trim()) ||
      !newAddress.line1.trim() ||
      !newAddress.city.trim() ||
      !newAddress.state.trim() ||
      !/^\d{6}$/.test(newAddress.pincode.trim())
    ) {
      setAddressError(
        "Please fill all fields with a valid 10-digit phone and 6-digit pincode."
      );
      return;
    }

    const created = {
      ...newAddress,
      id: `addr-${Date.now()}`,
      name: newAddress.name.trim(),
      phone: newAddress.phone.trim(),
      line1: newAddress.line1.trim(),
      city: newAddress.city.trim(),
      state: newAddress.state.trim(),
      pincode: newAddress.pincode.trim(),
    };
    setAddresses((prev) => [...prev, created]);
    setSelectedAddressId(created.id);
    setNewAddress({
      label: "Other",
      name: "",
      phone: "",
      line1: "",
      city: "",
      state: "",
      pincode: "",
    });
    setAddressError("");
    setShowNewAddressForm(false);
    setShowAddressPicker(false);
  };

  const handlePay = () => {
    if (!isPaymentValid || isProcessing) return;
    setPaymentError("");
    setIsProcessing(true);

    setTimeout(() => {
      if (paymentMethod === "upi" && upiId.trim().toLowerCase() === "fail@upi") {
        setIsProcessing(false);
        setPaymentError(
          "Payment declined by UPI handle (fail@upi). Try another UPI ID or method."
        );
        return;
      }

      const methodLabel =
        paymentMethod === "upi"
          ? `UPI (${upiApp} · ${upiId.trim()})`
          : paymentMethod === "card"
          ? `${cardNetwork || "Card"} ending in ${cardDigits.slice(-4)}`
          : paymentMethod === "netbanking"
          ? `Net Banking (${selectedBank})`
          : "Cash on Delivery";

      const now = new Date();
      const deliveryDate = new Date(now);
      deliveryDate.setDate(deliveryDate.getDate() + 4);

      const orderId = `QKE-${String(Math.floor(100000 + Math.random() * 900000))}`;

      setLastOrder({
        orderId,
        amountPaid: pricing.totalPayable,
        paymentMethod: methodLabel,
        placedAt: now.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        estimatedDelivery: deliveryDate.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        address: selectedAddress,
        items: bag,
        couponCode: appliedCoupon ? appliedCoupon.code : null,
        pricing,
      });

      setIsProcessing(false);
      setScreen("success");
    }, 1100);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F5F2EB]/95 backdrop-blur border-b-2 border-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
              Checkout
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase px-2 py-0.5 border border-neutral-950 bg-white">
              04 / PAYMENT
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-800 font-bold">
            <Lock className="w-3.5 h-3.5" />
            MOCKED SECURE CHECKOUT
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 pb-28 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Address + Payment Methods */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Delivery Address */}
            <section className="border-2 border-neutral-950 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
                  <MapPin className="w-4 h-4 text-[#E84A27]" />
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressPicker((v) => !v);
                    setShowNewAddressForm(false);
                  }}
                  className="text-xs font-mono uppercase font-bold text-[#E84A27] hover:underline cursor-pointer"
                >
                  {showAddressPicker ? "Close" : "Change"}
                </button>
              </div>

              {!showAddressPicker ? (
                <div className="border border-neutral-300 bg-[#F5F2EB] p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 bg-neutral-950 text-white">
                      {selectedAddress.label}
                    </span>
                    <span className="font-bold text-sm">
                      {selectedAddress.name}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-700">
                    {selectedAddress.line1}, {selectedAddress.city},{" "}
                    {selectedAddress.state} – {selectedAddress.pincode}
                  </p>
                  <p className="text-xs font-mono text-neutral-600 mt-1">
                    Phone: {selectedAddress.phone}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => {
                    const active = addr.id === selectedAddressId;
                    return (
                      <label
                        key={addr.id}
                        className={`block border-2 p-3.5 cursor-pointer ${
                          active
                            ? "border-neutral-950 bg-[#F5F2EB]"
                            : "border-neutral-200 bg-white"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="delivery-address"
                            checked={active}
                            onChange={() => {
                              setSelectedAddressId(addr.id);
                              setShowAddressPicker(false);
                            }}
                            className="mt-1 accent-[#E84A27]"
                          />
                          <div>
                            <p className="text-sm font-bold">
                              {addr.name}{" "}
                              <span className="ml-1 text-[10px] font-mono uppercase px-1.5 py-0.5 bg-neutral-950 text-white">
                                {addr.label}
                              </span>
                            </p>
                            <p className="text-xs text-neutral-700 mt-0.5">
                              {addr.line1}, {addr.city}, {addr.state} –{" "}
                              {addr.pincode}
                            </p>
                            <p className="text-xs font-mono text-neutral-500 mt-0.5">
                              {addr.phone}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}

                  {!showNewAddressForm ? (
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-mono uppercase font-bold border-2 border-dashed border-neutral-950 px-3 py-2 hover:bg-[#F5F2EB] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add New Address
                    </button>
                  ) : (
                    <form
                      onSubmit={handleSaveNewAddress}
                      className="border-2 border-neutral-950 bg-[#F5F2EB] p-4 space-y-3"
                    >
                      <p className="font-mono text-xs font-bold uppercase">
                        New Delivery Address
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={newAddress.name}
                          onChange={(e) =>
                            setNewAddress((p) => ({ ...p, name: e.target.value }))
                          }
                          className="border border-neutral-950 bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="tel"
                          placeholder="10-digit Mobile"
                          value={newAddress.phone}
                          onChange={(e) =>
                            setNewAddress((p) => ({
                              ...p,
                              phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                            }))
                          }
                          className="border border-neutral-950 bg-white px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="House / Flat / Street Address"
                        value={newAddress.line1}
                        onChange={(e) =>
                          setNewAddress((p) => ({ ...p, line1: e.target.value }))
                        }
                        className="w-full border border-neutral-950 bg-white px-3 py-2 text-sm"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          placeholder="City"
                          value={newAddress.city}
                          onChange={(e) =>
                            setNewAddress((p) => ({ ...p, city: e.target.value }))
                          }
                          className="border border-neutral-950 bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="State"
                          value={newAddress.state}
                          onChange={(e) =>
                            setNewAddress((p) => ({ ...p, state: e.target.value }))
                          }
                          className="border border-neutral-950 bg-white px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Pincode"
                          value={newAddress.pincode}
                          onChange={(e) =>
                            setNewAddress((p) => ({
                              ...p,
                              pincode: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6),
                            }))
                          }
                          className="border border-neutral-950 bg-white px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      {addressError && (
                        <p className="text-xs text-red-700 font-medium">
                          {addressError}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="px-4 py-2 bg-neutral-950 text-white text-xs font-mono uppercase font-bold cursor-pointer"
                        >
                          Save Address
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewAddressForm(false);
                            setAddressError("");
                          }}
                          className="px-4 py-2 border border-neutral-950 bg-white text-xs font-mono uppercase cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </section>

            {/* Payment Methods */}
            <section className="border-2 border-neutral-950 bg-white p-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider mb-4">
                Payment Method
              </h2>

              <div className="space-y-3">
                {/* UPI */}
                <div
                  className={`border-2 p-4 ${
                    paymentMethod === "upi"
                      ? "border-neutral-950 bg-[#F5F2EB]"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === "upi"}
                      onChange={() => setPaymentMethod("upi")}
                      className="accent-[#E84A27]"
                    />
                    <Smartphone className="w-4 h-4" />
                    <span className="font-bold text-sm">UPI</span>
                  </label>

                  {paymentMethod === "upi" && (
                    <div className="mt-4 space-y-3 pl-7">
                      <div className="flex flex-wrap gap-2">
                        {["Google Pay", "PhonePe", "Paytm"].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            className={`px-3 py-1.5 text-xs font-mono border-2 cursor-pointer ${
                              upiApp === app
                                ? "border-neutral-950 bg-neutral-950 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <div>
                        <label
                          htmlFor="upi-id"
                          className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                        >
                          Enter UPI ID (try fail@upi to test error)
                        </label>
                        <input
                          id="upi-id"
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="name@okhdfcbank"
                          className="w-full max-w-sm border-2 border-neutral-950 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                        />
                        {upiId.length > 0 && !isUpiValid && (
                          <p className="text-xs text-red-700 mt-1">
                            Enter a valid UPI ID (e.g. pourush@okaxis).
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card */}
                <div
                  className={`border-2 p-4 ${
                    paymentMethod === "card"
                      ? "border-neutral-950 bg-[#F5F2EB]"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="accent-[#E84A27]"
                    />
                    <CreditCard className="w-4 h-4" />
                    <span className="font-bold text-sm">
                      Credit / Debit Card
                    </span>
                  </label>

                  {paymentMethod === "card" && (
                    <div className="mt-4 space-y-3 pl-7 max-w-md">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="card-number"
                            className="text-[11px] font-mono uppercase text-neutral-600"
                          >
                            Card Number
                          </label>
                          {cardNetwork && (
                            <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 bg-neutral-950 text-white">
                              {cardNetwork}
                            </span>
                          )}
                        </div>
                        <input
                          id="card-number"
                          type="text"
                          inputMode="numeric"
                          placeholder="4532 1234 5678 9012"
                          value={cardNumber}
                          onChange={(e) =>
                            setCardNumber(formatCardNumber(e.target.value))
                          }
                          className="w-full border-2 border-neutral-950 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="card-expiry"
                            className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-expiry"
                            type="text"
                            inputMode="numeric"
                            placeholder="08/28"
                            value={cardExpiry}
                            onChange={(e) =>
                              setCardExpiry(formatExpiry(e.target.value))
                            }
                            className="w-full border-2 border-neutral-950 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="card-cvv"
                            className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                          >
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            inputMode="numeric"
                            placeholder="123"
                            value={cardCvv}
                            onChange={(e) =>
                              setCardCvv(
                                e.target.value.replace(/\D/g, "").slice(0, 4)
                              )
                            }
                            className="w-full border-2 border-neutral-950 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="card-name"
                          className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                        >
                          Name on Card
                        </label>
                        <input
                          id="card-name"
                          type="text"
                          placeholder="Pourush Goyal"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full border-2 border-neutral-950 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E84A27]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Net Banking */}
                <div
                  className={`border-2 p-4 ${
                    paymentMethod === "netbanking"
                      ? "border-neutral-950 bg-[#F5F2EB]"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment-method"
                      checked={paymentMethod === "netbanking"}
                      onChange={() => setPaymentMethod("netbanking")}
                      className="accent-[#E84A27]"
                    />
                    <Building2 className="w-4 h-4" />
                    <span className="font-bold text-sm">Net Banking</span>
                  </label>

                  {paymentMethod === "netbanking" && (
                    <div className="mt-4 space-y-3 pl-7">
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_BANKS.map((bank) => (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`px-3 py-1.5 text-xs font-mono border-2 cursor-pointer ${
                              selectedBank === bank
                                ? "border-neutral-950 bg-neutral-950 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {bank}
                          </button>
                        ))}
                      </div>
                      <div>
                        <label
                          htmlFor="bank-select"
                          className="block text-[11px] font-mono uppercase text-neutral-600 mb-1"
                        >
                          All Banks
                        </label>
                        <select
                          id="bank-select"
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full max-w-sm border-2 border-neutral-950 bg-white px-3 py-2 text-sm"
                        >
                          {ALL_BANKS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cash on Delivery */}
                <div
                  className={`border-2 p-4 ${
                    !codAllowed
                      ? "border-neutral-200 bg-neutral-100 opacity-70"
                      : paymentMethod === "cod"
                      ? "border-neutral-950 bg-[#F5F2EB]"
                      : "border-neutral-200 bg-white"
                  }`}
                >
                  <label
                    className={`flex items-center gap-3 ${
                      codAllowed ? "cursor-pointer" : "cursor-not-allowed"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      disabled={!codAllowed}
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-[#E84A27]"
                    />
                    <Banknote className="w-4 h-4" />
                    <span className="font-bold text-sm">Cash on Delivery</span>
                  </label>
                  <p className="text-xs text-neutral-600 pl-7 mt-1">
                    {codAllowed
                      ? "Pay with cash or UPI when your order arrives."
                      : "Unavailable for orders of ₹5,000 or more."}
                  </p>
                </div>
              </div>

              {paymentError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 border border-red-400 bg-red-50 text-red-800 px-3 py-2.5 text-xs font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {paymentError}
                </div>
              )}
            </section>
          </div>

          {/* Right: Desktop Sticky Order Summary */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
            <div className="border-2 border-neutral-950 bg-white p-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider pb-3 mb-4 border-b-2 border-neutral-950">
                Order Summary ({totalItems}{" "}
                {totalItems === 1 ? "item" : "items"})
              </h2>

              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Total MRP</dt>
                  <dd className="font-mono">{formatINR(pricing.totalMrp)}</dd>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount on MRP</dt>
                  <dd className="font-mono">
                    - {formatINR(pricing.productDiscount)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Coupon Discount</dt>
                  <dd
                    className={`font-mono ${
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
                  <dd className="font-mono">
                    {pricing.deliveryFee === 0 ? (
                      <span className="text-emerald-700 font-bold">FREE</span>
                    ) : (
                      formatINR(pricing.deliveryFee)
                    )}
                  </dd>
                </div>
                <div className="pt-3 mt-3 border-t-2 border-neutral-950 flex justify-between items-baseline">
                  <dt className="font-black uppercase text-base">
                    Total Payable
                  </dt>
                  <dd className="font-mono font-black text-xl">
                    {formatINR(pricing.totalPayable)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                disabled={!isPaymentValid || isProcessing}
                onClick={handlePay}
                className="mt-5 w-full py-3.5 px-4 bg-neutral-950 text-[#F5F2EB] font-mono text-xs uppercase font-bold border-2 border-neutral-950 hover:bg-[#E84A27] transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Pay {formatINR(pricing.totalPayable)}
                  </>
                )}
              </button>
              <p className="mt-2.5 text-[11px] font-mono text-neutral-500 text-center">
                No real money is charged. Payment is mocked.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Pay Bar */}
      <div className="lg:hidden fixed bottom-10 inset-x-0 z-20 bg-white border-t-2 border-neutral-950 px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase text-neutral-500">
            Total Payable
          </p>
          <p className="font-mono font-black text-lg leading-none">
            {formatINR(pricing.totalPayable)}
          </p>
        </div>
        <button
          type="button"
          disabled={!isPaymentValid || isProcessing}
          onClick={handlePay}
          className="flex-1 max-w-[200px] py-3 px-4 bg-neutral-950 text-[#F5F2EB] font-mono text-xs uppercase font-bold border-2 border-neutral-950 disabled:opacity-40 cursor-pointer"
        >
          {isProcessing
            ? "Processing..."
            : `Pay ${formatINR(pricing.totalPayable)}`}
        </button>
      </div>

      {/* Persistent Footer */}
      <footer className="border-t-2 border-neutral-950 bg-white py-3 px-4 text-center text-xs font-medium text-neutral-800">
        Made with ❤ by Pourush Goyal
      </footer>
    </div>
  );
}