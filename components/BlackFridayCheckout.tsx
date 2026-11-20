"use client";

import { useState } from "react";

export default function BlackFridayCheckout() {
  const [athleteName, setAthleteName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [buyingGift, setBuyingGift] = useState(false);
  const [giftName, setGiftName] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const trimmedName = athleteName.trim();
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();
  const trimmedGift = giftName.trim();
  const phoneOk = trimmedPhone.replace(/\D/g, "").length >= 10;
  const giftOk = !buyingGift || trimmedGift.length > 0;
  const canCheckout =
    trimmedName.length > 0 && trimmedEmail.includes("@") && phoneOk && giftOk;
  const total = buyingGift ? 1000 : 500;

  async function startCheckout() {
    if (!canCheckout || isPaying) return;

    setIsPaying(true);
    setPayError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: "black-friday",
          athleteName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          giftName: buyingGift ? trimmedGift : "",
        }),
      });

      const data = (await response.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || "Unable to start checkout.");
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      setPayError(
        error instanceof Error ? error.message : "Unable to start checkout."
      );
      setIsPaying(false);
    }
  }

  return (
    <div id="black-friday" style={formStyle}>
      <p style={introStyle}>
        Pay on Square for five 50-minute sessions. One package is $500. A
        second package for a friend brings the total to $1,000. Sessions are
        scheduled after payment.
      </p>

      <label style={fieldStyle}>
        <span style={labelStyle}>Athlete or client name</span>
        <input
          type="text"
          value={athleteName}
          onChange={(event) => setAthleteName(event.target.value)}
          placeholder="First and last name"
          autoComplete="name"
          style={inputStyle}
        />
      </label>

      <label style={fieldStyle}>
        <span style={labelStyle}>Email</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@email.com"
          autoComplete="email"
          style={inputStyle}
        />
      </label>

      <label style={fieldStyle}>
        <span style={labelStyle}>Phone</span>
        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="(650) 555-0100"
          autoComplete="tel"
          style={inputStyle}
        />
      </label>

      <label style={choiceStyle}>
        <input
          type="checkbox"
          checked={buyingGift}
          onChange={(event) => setBuyingGift(event.target.checked)}
        />
        <span>Buy a second package as a gift for a friend</span>
      </label>

      {buyingGift ? (
        <label style={fieldStyle}>
          <span style={labelStyle}>Friend’s name</span>
          <input
            type="text"
            value={giftName}
            onChange={(event) => setGiftName(event.target.value)}
            placeholder="First and last name"
            style={inputStyle}
          />
        </label>
      ) : null}

      {payError ? <p style={errorStyle}>{payError}</p> : null}

      <button
        type="button"
        onClick={startCheckout}
        disabled={!canCheckout || isPaying}
        style={{
          ...payButtonStyle,
          opacity: !canCheckout || isPaying ? 0.55 : 1,
          cursor: !canCheckout ? "not-allowed" : isPaying ? "wait" : "pointer",
        }}
      >
        {isPaying ? "Opening checkout…" : `Pay $${total}`}
      </button>
    </div>
  );
}

const formStyle: React.CSSProperties = {
  marginTop: 16,
  display: "grid",
  gap: 12,
  maxWidth: 520,
};

const introStyle: React.CSSProperties = {
  margin: 0,
  lineHeight: 1.6,
  color: "var(--navy)",
};

const fieldStyle: React.CSSProperties = {
  display: "grid",
  gap: 6,
};

const labelStyle: React.CSSProperties = {
  fontWeight: 800,
  color: "var(--navy)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid var(--border)",
  borderRadius: 12,
  padding: "12px 14px",
  font: "inherit",
  color: "var(--navy)",
  background: "#fff",
};

const choiceStyle: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
  fontWeight: 700,
  color: "var(--navy)",
};

const payButtonStyle: React.CSSProperties = {
  justifySelf: "start",
  border: "none",
  borderRadius: 999,
  padding: "12px 18px",
  background: "var(--accent)",
  color: "#fff",
  fontWeight: 800,
  font: "inherit",
};

const errorStyle: React.CSSProperties = {
  margin: 0,
  color: "#9f1239",
  fontWeight: 700,
};
