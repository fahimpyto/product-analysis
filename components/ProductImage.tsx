import { Shirt } from "lucide-react";

const palettes = [
  "from-[#d9a7b8] via-[#b3708a] to-[#7c3f58]",
  "from-[#a8b8a0] via-[#6f8b72] to-[#3f5a4a]",
  "from-[#d9c2a3] via-[#b79a74] to-[#7a6248]",
  "from-[#a9b6c6] via-[#74879e] to-[#40536a]",
  "from-[#d8ad98] via-[#c08466] to-[#8a4f3a]",
  "from-[#b9aec7] via-[#8f7fa8] to-[#5b4a76]",
];

function paletteFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
  }
  return palettes[hash % palettes.length];
}

export default function ProductImage({
  src,
  name,
  className = "",
  iconSize = 30,
}: {
  src?: string;
  name: string;
  className?: string;
  iconSize?: number;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      role="img"
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${paletteFor(
        name,
      )} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.34),transparent_58%)]" />
      <Shirt
        aria-hidden
        size={iconSize}
        strokeWidth={1.3}
        className="relative text-white/75"
      />
    </div>
  );
}
