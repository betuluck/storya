export type AdEventName = "requested" | "loaded" | "failed" | "completed";

export type AdRequest = {
  placement: string;
  storyId: string;
  page: number;
};

export type AdResult = {
  status: "filled" | "empty";
  label: string;
  durationSeconds: number;
};

export type AdAdapter = {
  request(request: AdRequest): Promise<AdResult>;
};

const DEFAULT_DURATION_SECONDS = 10;

function configuredDuration() {
  const value = Number(process.env.NEXT_PUBLIC_AD_DURATION_SECONDS);
  return Number.isFinite(value) && value >= 1 && value <= 30
    ? Math.round(value)
    : DEFAULT_DURATION_SECONDS;
}

/** Placeholder adapter: replace only this boundary when a compliant provider is selected. */
export const houseAdAdapter: AdAdapter = {
  async request() {
    return {
      status: "filled",
      label: "Storya ücretsiz okumayı destekler",
      durationSeconds: configuredDuration(),
    };
  },
};

export function emitAdEvent(name: AdEventName, detail: AdRequest) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(`storya:ad:${name}`, { detail }));
  }
}
