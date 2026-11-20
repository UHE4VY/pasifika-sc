export const BLACK_FRIDAY_FLYER = {
  imageSrc: "/events/black-friday-2026-flyer.jpg",
  imageAlt:
    "Black Friday flash sale flyer: 5 private 1:1 sessions for $500, 30% off, for new and existing clients",
} as const;

/** Square Catalog variation “Black Friday Special! / Regular”, $500. */
export const BLACK_FRIDAY_SQUARE_VARIATION_ID = "SJQ3QPMFZS6ECAEJPEBDLE5O";

export const BLACK_FRIDAY_PRICE_CENTS = 50000;

export const BLACK_FRIDAY_FACTS = [
  {
    label: "Price",
    value: "5 private 50-minute sessions for $500.",
  },
  {
    label: "Savings",
    value: "30% off 1:1 training. Regular package is $700.",
  },
  {
    label: "Who",
    value: "New and existing clients.",
  },
  {
    label: "Cap",
    value: "One 5-session package per athlete or client.",
  },
  {
    label: "Gift",
    value: "A second package can be purchased for a friend.",
  },
  {
    label: "Season",
    value: "Stock up on sessions this holiday season.",
  },
] as const;
