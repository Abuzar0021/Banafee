export default function SectionHead({
  eyebrow,
  title,
  sub,
  center = false,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-14 md:mb-20 ${center ? "text-center" : ""}`}>
      <span className={`eyebrow ${center ? "justify-center" : ""}`} data-reveal>
        {eyebrow}
      </span>
      <h2
        className="font-display mt-5 text-4xl md:text-6xl font-semibold leading-[1.08] text-bone max-w-3xl"
        style={center ? { marginInline: "auto" } : undefined}
        data-reveal
      >
        {title}
      </h2>
      {sub && (
        <p
          className={`mt-6 text-mist max-w-2xl leading-relaxed ${center ? "mx-auto" : ""}`}
          data-reveal
        >
          {sub}
        </p>
      )}
    </div>
  );
}
