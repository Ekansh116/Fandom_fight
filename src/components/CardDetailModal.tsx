import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

import { ChevronLeft, ChevronRight, X, RotateCw, Sparkles } from "lucide-react";
import { collectionNumber, rarityGradient, useResolvedImage } from "@/lib/cardImage";

export type CardDetail = {
  userItemId: string;
  quantity: number;
  firstPulledAt?: string | null;
  item: {
    id: string;
    name: string;
    description: string | null;
    image_url: string | null;
    power: number;
    serial?: number | null;
    created_at?: string | null;
    times_used?: number | null;
    wins?: number | null;
    losses?: number | null;
    fandom: { name: string; slug: string } | null;
    category: { name: string; slug: string } | null;
    rarity: { name: string; slug: string } | null;
  };
};

const rarityClass: Record<string, string> = {
  common: "rarity-common",
  rare: "rarity-rare",
  epic: "rarity-epic",
  legendary: "rarity-legendary",
  mythic: "rarity-mythic",
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase() ?? "").join("");
}
function fmtDate(d?: string | null) {
  if (!d) return "—";
  try { return new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
  catch { return "—"; }
}

export function CardDetailModal({
  cards,
  index,
  onClose,
  onIndex,
}: {
  cards: CardDetail[];
  index: number;
  onClose: () => void;
  onIndex: (n: number) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  useEffect(() => { setFlipped(false); }, [index]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onIndex((index - 1 + cards.length) % cards.length);
      else if (e.key === "ArrowRight") onIndex((index + 1) % cards.length);
      else if (e.key === " " || e.key === "Enter") setFlipped((f) => !f);
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, cards.length, onIndex, onClose]);

  if (!card) return null;
  const raritySlug = (card.item.rarity?.slug ?? "common").toLowerCase();
  const cls = rarityClass[raritySlug] ?? "rarity-common";
  const colNum = collectionNumber(card.item.fandom?.slug, card.item.serial);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-float-up"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:w-auto sm:max-w-lg h-[92vh] sm:h-auto sm:max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 pt-3 pb-2 text-white">
          <span className="font-mono text-xs opacity-70">{colNum}</span>
          <div className="flex items-center gap-1">
            <Link to="/card/$userItemId" params={{ userItemId: card.userItemId }} className="btn-ghost !py-1 !px-2 text-xs" onClick={onClose}>
              Card page
            </Link>
            <button className="btn-ghost !py-1 !px-2" onClick={() => setFlipped((f) => !f)} aria-label="Flip">
              <RotateCw size={16} />
            </button>
            <button className="btn-ghost !py-1 !px-2" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>


        <div className="flex-1 min-h-0 flex items-center justify-center px-4">
          <button
            className="absolute left-1 sm:-left-12 top-1/2 -translate-y-1/2 btn-ghost !p-2 z-10"
            onClick={() => onIndex((index - 1 + cards.length) % cards.length)}
            aria-label="Previous"
          >
            <ChevronLeft />
          </button>
          <button
            className="absolute right-1 sm:-right-12 top-1/2 -translate-y-1/2 btn-ghost !p-2 z-10"
            onClick={() => onIndex((index + 1) % cards.length)}
            aria-label="Next"
          >
            <ChevronRight />
          </button>

          <div className="w-full max-w-sm [perspective:1400px]">
            <div
              className="relative aspect-[3/4] w-full transition-transform duration-700 [transform-style:preserve-3d] cursor-pointer"
              style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
              onClick={() => setFlipped((f) => !f)}
            >
              <div className="absolute inset-0 [backface-visibility:hidden]">
                <CardFront card={card} cls={cls} raritySlug={raritySlug} />
              </div>
              <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                <CardBack card={card} cls={cls} colNum={colNum} />
              </div>
            </div>
            <div className="mt-3 text-center text-xs text-white/60">
              Tap card to flip · {index + 1} / {cards.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardFront({ card, cls, raritySlug }: { card: CardDetail; cls: string; raritySlug: string }) {
  const url = useResolvedImage(card.item.image_url);
  const gradient = rarityGradient(raritySlug);
  return (
    <div className={`glass ${cls} flex h-full w-full flex-col overflow-hidden p-3`}>
      <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-80">
        <span>{card.item.rarity?.name ?? "Common"}</span>
        <span className="text-primary font-bold">⚡ {card.item.power.toLocaleString()}</span>
      </div>
      <div
        className="mt-2 flex-1 min-h-0 rounded-md overflow-hidden flex items-center justify-center relative"
        style={url ? undefined : { background: gradient }}
      >
        {url ? (
          <img src={url} alt={card.item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center text-white/90">
            <Sparkles className="mb-2 opacity-70" size={40} />
            <div className="text-6xl font-black tracking-widest drop-shadow-lg">{initials(card.item.name) || "★"}</div>
            <div className="mt-2 text-xs uppercase tracking-widest opacity-70">{card.item.category?.name}</div>
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-lg font-bold leading-tight">{card.item.name}</div>
        <div className="mt-1 flex items-center justify-between text-[11px] opacity-80">
          <span>{card.item.fandom?.name}</span>
          <span>{card.item.category?.name}</span>
        </div>
      </div>
    </div>
  );
}

function CardBack({ card, cls, colNum }: { card: CardDetail; cls: string; colNum: string }) {
  const stats: [string, string | number][] = [
    ["Description", card.item.description ?? "—"],
    ["Fandom", card.item.fandom?.name ?? "—"],
    ["Category", card.item.category?.name ?? "—"],
    ["Rarity", card.item.rarity?.name ?? "Common"],
    ["Power", `⚡ ${card.item.power.toLocaleString()}`],
    ["Collection #", colNum],
    ["Card ID", card.item.id.slice(0, 8)],
    ["Quantity", `×${card.quantity}`],
    ["Obtained", fmtDate(card.firstPulledAt)],
    ["Added", fmtDate(card.item.created_at)],
    ["Battles", card.item.times_used ?? 0],
    ["Wins", card.item.wins ?? 0],
    ["Losses", card.item.losses ?? 0],
  ];
  return (
    <div className={`glass ${cls} flex h-full w-full flex-col overflow-auto p-4 text-sm`}>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest opacity-70">Card Details</div>
        <div className="font-mono text-[11px] opacity-70">{colNum}</div>
      </div>
      <div className="text-lg font-bold leading-tight">{card.item.name}</div>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[12px]">
        {stats.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <div className="text-[10px] uppercase tracking-widest opacity-60">{k}</div>
            <div className="truncate">{String(v)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
