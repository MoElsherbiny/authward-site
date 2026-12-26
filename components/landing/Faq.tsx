import { faqs } from "@/lib/content/landing";

export function Faq() {
  return (
    <section className="border-t border-line">
      <div className="shell grid gap-x-6 gap-y-8 py-20 lg:grid-cols-12 lg:py-28">
        <h2 className="heading text-title lg:col-span-5">Questions people ask</h2>
        <div className="lg:col-span-7">
          {faqs.map((item) => (
            <details key={item.q} className="faq-item group border-t border-line last:border-b">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-3 text-lg font-semibold transition-colors hover:text-muted [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 fill-none stroke-current text-subtle transition-transform duration-300 ease-fold group-open:rotate-45" strokeWidth={1.8} strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </summary>
              <p className="max-w-[62ch] text-pretty pb-6 leading-7 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
