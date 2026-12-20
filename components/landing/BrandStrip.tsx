const SUPPORTED_BRANDS = [
  "La Sportiva",
  "Scarpa",
  "Evolv",
  "Five Ten",
  "Black Diamond",
  "Tenaya",
  "Mad Rock",
];

export function BrandStrip() {
  return (
    <section
      aria-label="Supported shoe brands"
      className="border-b bg-muted/30 py-6">
      <div className="mx-auto flex max-w-7xl 3xl:max-w-[1800px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-sm font-semibold text-muted-foreground sm:px-6 lg:px-8">
        {SUPPORTED_BRANDS.map((brand) => (
          <span key={brand}>{brand}</span>
        ))}
      </div>
    </section>
  );
}
