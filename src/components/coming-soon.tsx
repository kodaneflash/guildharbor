export function ComingSoon({ page }: { page: string }) {
  return (
    <section className="site-container my-8 grid min-h-64 place-items-center rounded-xl border border-white/5 bg-white/[0.025]">
      <h1 className="text-lg font-medium text-white/50">
        <span className="sr-only">{page} — </span>Coming soon
      </h1>
    </section>
  );
}
