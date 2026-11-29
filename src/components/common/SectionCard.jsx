import { cn } from "@/lib/utils";

export default function SectionCard({ title, description, action, children, className, bodyClassName }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card shadow-card", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h2 className="font-heading text-[14px] font-bold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-[12px] text-slate-400">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}