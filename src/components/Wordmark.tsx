export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`notranslate inline-flex flex-col leading-none ${className}`}>
      <span className="font-display font-bold tracking-[0.18em] text-gold-gradient text-xl">
        BANAFEE
      </span>
      <span className="text-[0.5rem] tracking-[0.52em] uppercase text-ash mt-1">
        Xpress · Mart
      </span>
    </span>
  );
}
