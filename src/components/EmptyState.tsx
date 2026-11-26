import { Check } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Check className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="font-display mt-3 text-sm font-semibold text-slate-800">
        Sin tareas pendientes
      </p>
      <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-slate-500">
        Añade lo que quieras hacer hoy y, si necesitas foco, asígnale minutos.
      </p>
    </div>
  );
}
