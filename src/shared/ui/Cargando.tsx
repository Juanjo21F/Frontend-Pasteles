export function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-azucar ${className}`} aria-hidden />;
}
