import { Lock, Sparkles } from "lucide-react";
import { rarityGradient, useResolvedImage } from "@/lib/cardImage";

export type ItemCardProps = {
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  power: number;
  rarityName?: string | null;
  raritySlug?: string | null;
  fandomName?: string | null;
  categoryName?: string | null;
  quantity?: number;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  selected?: boolean;
  reveal?: boolean;
  locked?: boolean;
};

const rarityClass: Record<string, string> = {
  common: "rarity-common",
  rare: "rarity-rare",
  epic: "rarity-epic",
  legendary: "rarity-legendary",
  mythic: "rarity-mythic",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
}

export function ItemCard({
  name,
  description,
  imageUrl,
  power,
  rarityName,
  raritySlug,
  fandomName,
  categoryName,
  quantity,
  size = "md",
  onClick,
  selected,
  reveal,
  locked,
}: ItemCardProps) {
  const slug = (raritySlug ?? rarityName ?? "common").toLowerCase();
  const cls = rarityClass[slug] ?? "rarity-common";
  const sizes = {
    sm: "p-3 text-xs",
    md: "p-4 text-sm",
    lg: "p-5 text-base",
  }[size];
  const resolved = useResolvedImage(imageUrl);
  const gradient = rarityGradient(slug);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`glass ${cls} ${sizes} relative flex w-full flex-col gap-2 text-left transition-transform hover:-translate-y-0.5 focus:outline-none ${
        selected ? "ring-2 ring-primary" : ""
      } ${reveal ? "animate-reveal" : ""} ${locked ? "opacity-80" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="uppercase tracking-wider text-[10px] opacity-80">{rarityName ?? "Common"}</span>
        {locked ? (
          <span className="rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold flex items-center gap-1">
            <Lock size={10} /> Locked
          </span>
        ) : (
          typeof quantity === "number" && quantity > 1 && (
            <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-semibold">×{quantity}</span>
          )
        )}
      </div>
      <div
        className="aspect-square w-full overflow-hidden rounded-md flex items-center justify-center relative"
        style={resolved ? undefined : { background: gradient }}
      >
        {resolved ? (
          <img
            src={resolved}
            alt={name}
            className={`h-full w-full object-cover ${locked ? "grayscale blur-[2px]" : ""}`}
            loading="lazy"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <>
            <div className="absolute inset-0 opacity-25 mix-blend-overlay bg-[radial-gradient(circle_at_30%_20%,white,transparent_60%)]" />
            <div className={`relative flex flex-col items-center justify-center text-white/90 ${locked ? "grayscale opacity-60" : ""}`}>
              <Sparkles className="mb-1 opacity-70" size={size === "sm" ? 18 : 26} />
              <div className="text-2xl font-black tracking-widest drop-shadow">{initials(name) || "★"}</div>
            </div>
          </>
        )}
        {locked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-[1px]">
            <Lock className="mb-1" size={size === "sm" ? 22 : 30} />
            <span className="text-[10px] uppercase tracking-widest opacity-90">Pull to unlock</span>
          </div>
        )}
      </div>
      <div className="min-h-0">
        <div className="font-semibold leading-tight line-clamp-2">{name}</div>
        {description && <div className="opacity-70 line-clamp-2">{description}</div>}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-[11px] opacity-90">
        <span className="opacity-80">
          {fandomName}
          {categoryName ? ` · ${categoryName}` : ""}
        </span>
        <span className="font-bold text-primary">⚡ {power.toLocaleString()}</span>
      </div>
    </button>
  );
}
