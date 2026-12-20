export interface ResoleServiceDefinition {
  name: string;
  price: number;
  tagline: string;
  description: string;
}

export const resoleServices: readonly ResoleServiceDefinition[] = [
  {
    name: "Half Resole",
    price: 45,
    tagline: "Half-sole rubber replacement",
    description:
      "Best when sole rubber is worn thin, before a hole reaches the rand.",
  },
  {
    name: "Resole + Rand Repair",
    price: 70,
    tagline: "Sole + toe cap rebuild",
    description:
      "Needed when wear has broken through the toe rubber into the rand.",
  },
] as const;

const SERVICE_PRICE_MAP: Record<string, number> = Object.fromEntries(
  resoleServices.map((s) => [s.name, s.price])
);

const DEFAULT_SERVICE_PRICE = 45;

export function getServicePrice(serviceType: string): number {
  return SERVICE_PRICE_MAP[serviceType] ?? DEFAULT_SERVICE_PRICE;
}
