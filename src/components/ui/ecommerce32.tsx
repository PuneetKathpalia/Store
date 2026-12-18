"use client";

import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Brand {
  name: string;
  monogram?: string;
  title?: string;
  price?: string;
  logo?: string;
  swatch?: string;
  photo?: { src: string; back?: string; filter: string; background?: string };
  href?: string;
  productCount?: number;
}

interface Ecommerce32Props {
  badge?: {
    label: string;
    variant?: "default" | "secondary" | "outline";
  };
  heading?: string;
  description?: string;
  brands?: Brand[];
  productCountLabel?: string;
  className?: string;
  onSelect?: (index: number) => void;
}

export function Ecommerce32({
  badge,
  heading,
  description,
  brands = [],
  productCountLabel,
  className,
  onSelect,
}: Ecommerce32Props) {
  return (
    <section className={cn("py-16 md:py-24 w-full", className)}>
      <div className="ecommerce-inner mx-auto max-w-6xl px-4 md:px-6">
        {/* Header */}
        {(badge || heading || description) && (
          <div className="mx-auto mb-12 max-w-3xl text-center">
            {badge && (
              <div className="mb-4 flex justify-center">
                <Badge variant={badge.variant ?? "default"}>
                  {badge.label}
                </Badge>
              </div>
            )}
            {heading && (
              <h2 className="text-2xl font-semibold md:text-4xl">{heading}</h2>
            )}
            {description && (
              <p className="mt-4 text-base text-muted-foreground md:text-lg">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Brand Grid */}
        <div className="ecommerce-cards flex flex-wrap justify-center gap-4">
          {brands.map((brand, index) => (
            <Link
              key={brand.name}
              href={brand.href ?? "#"} onClick={() => onSelect?.(index)}
              className="group/ecommerce32-brand flex w-[calc(50%-0.5rem)] flex-col items-center justify-center rounded-xl border bg-background p-6 transition-all hover:border-primary hover:shadow-lg md:w-[calc(33.333%-0.75rem)] lg:w-[calc(16.666%-0.85rem)]"
            >
              {brand.photo ? <div className="shade-photo" data-has-back={Boolean(brand.photo.back)} style={{ backgroundColor: brand.photo.background }}>
                <Image className="shade-front" src={brand.photo.src} alt="" fill unoptimized sizes="(max-width: 760px) 44vw, 310px" style={{ filter: brand.photo.filter }} />
                {brand.photo.back && <Image className="shade-back" src={brand.photo.back} alt="" fill unoptimized sizes="(max-width: 760px) 44vw, 310px" style={{ filter: brand.photo.filter }} />}
                {brand.title && <span className="shade-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>}
              </div> : brand.logo ? <div className="relative mb-3 flex h-12 w-full items-center justify-center grayscale transition-all group-hover/ecommerce32-brand:grayscale-0">
                <img
                  src={brand.logo}
                  alt=""
                  width={100}
                  height={48}
                  className="max-h-full object-contain opacity-50 dark:invert dark:group-hover/ecommerce32-brand:invert-0 group-hover/ecommerce32-brand:opacity-100 transition-all duration-300"
                />
              </div> : brand.monogram ? <span aria-hidden="true" className="brand-card-mark">{brand.monogram}</span> : <span aria-hidden="true" className="collection-swatch" style={{ background: brand.swatch }} />}
              {brand.title ? (
                <div className="shade-meta">
                  <div><span className="shade-title">{brand.title}</span><span className="shade-colour">{brand.name}</span></div>
                  <span className="shade-price">{brand.price}</span>
                </div>
              ) : <p className="text-center text-sm font-medium">{brand.name}</p>}
              {brand.productCount && productCountLabel && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {brand.productCount} {productCountLabel}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Ecommerce32;

