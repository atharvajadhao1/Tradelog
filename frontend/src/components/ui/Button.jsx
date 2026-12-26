export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-brand-600 text-white hover:bg-brand-500 active:bg-brand-700 shadow-sm disabled:opacity-50',
    secondary:
      'border border-line bg-surface-elevated text-ink hover:bg-surface-subtle disabled:opacity-50',
    ghost: 'text-ink-secondary hover:bg-surface-elevated hover:text-ink disabled:opacity-50',
    danger: 'bg-loss text-white hover:bg-rose-500 disabled:opacity-50',
    dangerOutline:
      'border border-loss/30 bg-loss/10 text-loss hover:bg-loss/20 disabled:opacity-50',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-sm gap-2',
    icon: 'p-2',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed ${
        variants[variant]
      } ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
