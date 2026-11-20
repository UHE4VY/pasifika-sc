import {
  BLACK_FRIDAY_PRICE_CENTS,
  BLACK_FRIDAY_SQUARE_VARIATION_ID,
} from "../../content/blackFriday";
import { CheckoutValidationError, type CheckoutLineItem } from "./pricing";

export type BlackFridayCheckout = {
  product: "black-friday";
  athleteName: string;
  email: string;
  phone: string;
  giftName: string | null;
  quantity: 1 | 2;
  lineItems: CheckoutLineItem[];
  totalCents: number;
  paymentNote: string;
  description: string;
};

const NOTE_PREFIX = "BF1:";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeName(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, 80);
}

function normalizeEmail(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().slice(0, 120);
}

function normalizePhone(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 20);
}

export function validateBlackFridayRequest(body: unknown): BlackFridayCheckout {
  if (!body || typeof body !== "object") {
    throw new CheckoutValidationError("Invalid request body.");
  }

  const { athleteName, email, phone, giftName } = body as {
    athleteName?: unknown;
    email?: unknown;
    phone?: unknown;
    giftName?: unknown;
  };

  const normalizedName = normalizeName(athleteName);
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const normalizedGift = normalizeName(giftName);

  if (!normalizedName) {
    throw new CheckoutValidationError("Enter the athlete or client’s name.");
  }

  if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
    throw new CheckoutValidationError("Enter a valid email.");
  }

  if (normalizedPhone.replace(/\D/g, "").length < 10) {
    throw new CheckoutValidationError("Enter a valid phone number.");
  }

  const quantity: 1 | 2 = normalizedGift ? 2 : 1;
  const totalCents = BLACK_FRIDAY_PRICE_CENTS * quantity;

  return {
    product: "black-friday",
    athleteName: normalizedName,
    email: normalizedEmail,
    phone: normalizedPhone,
    giftName: normalizedGift || null,
    quantity,
    lineItems: [
      {
        name: "Black Friday Special!",
        quantity,
        unitAmountCents: BLACK_FRIDAY_PRICE_CENTS,
        catalogObjectId: BLACK_FRIDAY_SQUARE_VARIATION_ID,
      },
    ],
    totalCents,
    description: normalizedGift
      ? `Black Friday Special · ${normalizedName} · gift for ${normalizedGift}`
      : `Black Friday Special · ${normalizedName}`,
    paymentNote:
      NOTE_PREFIX +
      JSON.stringify({
        n: normalizedName,
        e: normalizedEmail,
        h: normalizedPhone,
        g: normalizedGift || undefined,
      }),
  };
}

export function parseBlackFridayPaymentNote(note: string | null | undefined) {
  if (!note?.startsWith(NOTE_PREFIX)) return null;

  try {
    const raw = JSON.parse(note.slice(NOTE_PREFIX.length)) as {
      n?: string;
      e?: string;
      h?: string;
      g?: string;
    };

    if (!raw.n || !raw.e) return null;

    return {
      athleteName: raw.n,
      email: raw.e,
      phone: raw.h || "",
      giftName: raw.g || null,
    };
  } catch {
    return null;
  }
}
