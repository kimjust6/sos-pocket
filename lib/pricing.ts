export const resoleServices = [
  { name: "Half Resole", price: 45 },
  { name: "Resole + Rand Repair", price: 70 },
] as const;

const SERVICE_PRICE_MAP: Record<string, number> = {
  ...Object.fromEntries(resoleServices.map((s) => [s.name, s.price])),
  "Heel Patch": 20,
};

const DEFAULT_SERVICE_PRICE = 45;

export function getServicePrice(serviceType: string): number {
  return SERVICE_PRICE_MAP[serviceType] ?? DEFAULT_SERVICE_PRICE;
}
