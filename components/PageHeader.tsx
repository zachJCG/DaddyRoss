export default function PageHeader({ label, title, lead }: { label: string; title: string; lead?: string }) {
  return (
    <section className="bg-teal pb-14 pt-14 text-white sm:pb-20 sm:pt-20">
      <div className="wrap">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-navy">{label}</p>
        <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-bold leading-[1.02] tracking-[-0.01em]">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-[clamp(1.5rem,2.4vw,1.75rem)] font-medium leading-snug">{lead}</p>}
      </div>
    </section>
  );
}
