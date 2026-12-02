const NOTE_PREFIX = "BF1:";

/** Reads a completed Black Friday Square payment so the receipt page can confirm it. */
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
