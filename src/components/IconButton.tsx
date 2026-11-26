import type { ButtonHTMLAttributes, ReactNode } from 'react';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string;
  icon: ReactNode;
  active?: boolean;
  danger?: boolean;
};

/** Botón de icono con un único lugar donde definir tamaño, foco y estados. */
export function IconButton({
  label,
  icon,
  active = false,
  danger = false,
  className = '',
  title,
  ...rest
}: IconButtonProps) {
  const idleTone = danger
    ? 'hover:bg-red-50 hover:text-red-600'
    : 'hover:bg-slate-200/70 hover:text-slate-700';
  const tone = active ? 'bg-blue-50 text-brand' : `text-slate-400 ${idleTone}`;

  return (
    <button
      type="button"
      title={title ?? label}
      aria-label={label}
      className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${tone} ${className}`}
      {...rest}
    >
      {icon}
    </button>
  );
}
