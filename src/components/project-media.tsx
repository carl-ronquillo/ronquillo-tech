import Image from "next/image";

interface ProjectMediaProps {
  src: string | null;
  alt: string;
  code: string;
  sizes: string;
  priority?: boolean;
  theme?: "cream" | "navy";
}

export function ProjectMedia({
  src,
  alt,
  code,
  sizes,
  priority = false,
  theme = "cream",
}: ProjectMediaProps) {
  const isCream = theme === "cream";
  const frameBorder = isCream ? "border-navy-950/15" : "border-cream-50/15";
  const frameBg = isCream ? "bg-navy-900" : "bg-navy-950";
  const tickColor = isCream ? "border-cream-50/45" : "border-cream-50/45";

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-2xl border ${frameBorder} ${frameBg}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-haze uppercase">
            <span>{code}</span>
            <span>Preview Pending</span>
          </div>
          <div className="my-auto flex items-center justify-center">
            <span className="font-mono text-xs tracking-[0.14em] text-cream-300/75 uppercase">
              No cover image uploaded
            </span>
          </div>
          <div className="h-px w-full bg-cream-50/10" aria-hidden="true" />
        </div>
      )}

      {/* Registration-mark corner ticks */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l ${tickColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r ${tickColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l ${tickColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r border-b ${tickColor}`}
      />
    </div>
  );
}
