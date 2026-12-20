const PROCESS_STEPS = [
  {
    step: "01",
    title: "Submit Form",
    description: "Pick your rubber and repair options online.",
  },
  {
    step: "02",
    title: "Ship Shoes",
    description: "Send your clean, dry pair to our Ontario shop.",
  },
  {
    step: "03",
    title: "Expert Resole",
    description: "Hand-prepped, bonded, and edged to factory spec.",
  },
  {
    step: "04",
    title: "Climb Again",
    description: "Fresh rubber back at your door in ~2 weeks.",
  },
];

export function ProcessSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="process-heading"
      className="border-y bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1800px] px-4 sm:px-6 lg:px-8">
        <h2
          id="process-heading"
          className="mb-10 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          How It Works
        </h2>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, index) => (
            <div key={item.step} className="relative flex flex-col">
              {index < PROCESS_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="absolute left-14 top-6 hidden h-px w-[calc(100%-2.5rem)] bg-border lg:block"
                />
              )}
              <div className="relative z-10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-summit text-base font-bold text-white shadow-sm">
                {item.step}
              </div>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
