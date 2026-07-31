export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`notranslate inline-flex flex-col leading-none ${className}`}>
      <span className="font-display font-bold tracking-[0.18em] text-gold-gradient text-xl">
        BANAFEE
      </span>
      <span className="text-[0.4rem] tracking-[0.24em] uppercase text-ash mt-1 sm:text-[0.5rem] sm:tracking-[0.52em] whitespace-nowrap">
        Restaurant · Xpress · Mart
      </span>
    </span>
  );
}
