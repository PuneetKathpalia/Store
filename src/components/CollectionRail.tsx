"use client";

import Image from "next/image";
import { useState, type PointerEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, MoveHorizontal, RotateCw } from "lucide-react";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import { hoodie, money } from "@/lib/catalog";

const garments: RailGarment[] = hoodie.colors.map(color => ({
  id: color.id,
  name: color.name + " Hoodie",
  kind: "hoodie",
  image: hoodie.photos.front,
  backImage: hoodie.photos.back,
  sideImage: hoodie.photos.side,
  imageFilter: color.filter,
  details: ["Brushed fleece", "Relaxed fit", "Kangaroo pocket"],
}));

function aimSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--light-x", (event.clientX - bounds.left) / bounds.width * 100 + "%");
  card.style.setProperty("--light-y", (event.clientY - bounds.top) / bounds.height * 100 + "%");
}

export default function CollectionRail({ onSelect, children }: { onSelect: (index: number) => void; children?: ReactNode }) {
  const [back, setBack] = useState(false);

  return (
    <>
      <section className="hero-cover" aria-labelledby="hero-title" id="collection">
        <div className="hero-intro">
          <p className="eyebrow"><span /> PK COLLECTION</p>
          <h1 id="hero-title">The PK<br /> Hoodie<span>.</span></h1>
          <p>Heavyweight brushed fleece with dropped shoulders, a relaxed fit, and the PK monogram stitched across the chest.</p>
          <div className="hero-actions">
            <a className="hero-cta" href="#shop">Shop the collection <ArrowUpRight size={18} /></a>
            <a className="hero-jump" href="#hoodie-rail">Explore the rail <ArrowDown size={15} /></a>
          </div>
        </div>
        <figure className="hero-photo" onPointerMove={aimSpotlight} onPointerLeave={event => {
          event.currentTarget.style.removeProperty("--light-x");
          event.currentTarget.style.removeProperty("--light-y");
        }}>
          <button type="button" className="hero-spin" onClick={() => setBack(value => !value)} aria-label={back ? "Show the front of the PK hoodie" : "Show the back of the PK hoodie"}>
            <span className="hero-turn" data-back={back}>
              <Image className="hero-face" src={hoodie.photos.front} alt="" fill unoptimized preload sizes="(max-width: 760px) 95vw, 650px" />
              <Image className="hero-face hero-face-back" src={hoodie.photos.back} alt="" fill unoptimized sizes="(max-width: 760px) 95vw, 650px" />
            </span>
            <span className="hero-rotate"><RotateCw size={15} /> {back ? "View front" : "View back"}</span>
          </button>
          <figcaption><span>Heather Grey</span><strong>{money(hoodie.price)}</strong></figcaption>
        </figure>
      </section>
      {children}
      <div className="hero-rail" id="hoodie-rail">
        <div className="rail-toolbar"><h2>The hoodie rail</h2><span><MoveHorizontal size={16} /> Hover or swipe to browse</span></div>
        <ClothingRailHero
          className="store-rail"
          items={garments}
          caption="Select a hoodie to view it from both sides"
          hanger="none"
          initialIndex={1}
          autoplay={false}
          onOpenChange={index => { if (index !== null) onSelect(index); }}
        />
      </div>
    </>
  );
}
