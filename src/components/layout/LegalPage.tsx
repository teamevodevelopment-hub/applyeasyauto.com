export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="hero-wash pt-32 pb-20 sm:pt-40 sm:pb-28">
      <article className="mx-auto max-w-3xl px-5 sm:px-8">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">{updated}</p>
        <div className="mt-10 space-y-5 rounded-[1.5rem] bg-white p-6 text-[15.5px] leading-relaxed shadow-[var(--shadow-card)] ring-1 ring-line sm:p-10 [&_a]:font-semibold [&_a]:text-brand-700 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </div>
      </article>
    </div>
  );
}
