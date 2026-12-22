export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path d="M12.5 9.5v13l10-6.5z" className="fill-primary-foreground" />
    </svg>
  );
}
