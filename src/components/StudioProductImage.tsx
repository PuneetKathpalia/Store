"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/catalog";
import { customParts, type PartColours } from "@/lib/customization";

type Layer = { part: string; pixels: Uint32Array; tone: number };
type Source = { image: ImageData; layers: Layer[] };

// The paths are normalized to the original product images in public/products.
const solePath = "M .005 .619 Q .100 .672 .260 .676 Q .395 .679 .510 .655 Q .655 .623 .769 .606 Q .925 .584 .985 .566 L 1 .562 L 1 .83 L 0 .83 Z";
const lacePath = "M .371 .491 Q .388 .475 .404 .48 L .504 .522 Q .514 .542 .49 .544 L .368 .516 Q .35 .503 .371 .491 Z M .409 .451 Q .427 .437 .444 .447 L .547 .491 Q .554 .508 .53 .511 L .412 .481 Q .396 .469 .409 .451 Z M .458 .411 Q .468 .399 .487 .406 L .59 .449 Q .602 .47 .575 .471 L .457 .441 Q .443 .428 .458 .411 Z M .505 .372 Q .519 .356 .536 .37 L .624 .409 Q .636 .432 .613 .432 L .504 .402 Q .491 .387 .505 .372 Z M .55 .33 Q .564 .316 .581 .33 L .659 .373 Q .674 .395 .647 .394 L .548 .361 Q .535 .345 .55 .33 Z";

function makeMask(width: number, height: number, path: string, lace = false) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.setTransform(width, 0, lace ? -0.12 * width : 0, height, lace ? -0.016 * width : 0, 0);
  context.fill(new Path2D(path));
  return context.getImageData(0, 0, width, height).data;
}

function collectLayers(image: ImageData, product: Product): Layer[] {
  const { data, width, height } = image;
  const parts = customParts[product.id];
  const slots = parts.map(() => [] as number[]);
  const sneaker = product.id === "sneaker";
  const sole = sneaker ? makeMask(width, height, solePath) : null;
  const laces = sneaker ? makeMask(width, height, lacePath, true) : null;

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] < 9) continue;
    const pixel = offset / 4;
    const x = (pixel % width) / width;
    const y = Math.floor(pixel / width) / height;
    let part = 0;
    if (product.id === "hoodie") {
      const [r, g, b] = [data[offset], data[offset + 1], data[offset + 2]];
      if (y < 0.11 || (y < 0.162 && r - b > 20 && r > g)) continue; // Keep the hanger and hook.
      if (x > 0.454 && x < 0.55 && y > 0.342 && y < 0.385 && Math.max(r, g, b) < 120) part = 1;
    } else if (sneaker) {
      if (sole && sole[offset + 3] > 127) part = 2;
      else if (laces && laces[offset + 3] > 127) part = 1;
    } else if (((x - 0.499) / 0.009) ** 2 + ((y - 0.072) / 0.009) ** 2 < 1) {
      part = 1;
    }
    slots[part].push(offset);
  }

  return parts.map((part, index) => {
    const pixels = Uint32Array.from(slots[index]);
    const tone = pixels.length ? pixels.reduce((sum, offset) => sum + luminance(data, offset), 0) / pixels.length : 128;
    return { part: part.id, pixels, tone };
  });
}

function luminance(data: Uint8ClampedArray, offset: number) {
  return data[offset] * 0.213 + data[offset + 1] * 0.715 + data[offset + 2] * 0.072;
}

export default function StudioProductImage({ product, colours }: { product: Product; colours: PartColours }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [source, setSource] = useState<Source | null>(null);
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const image = new window.Image();
    image.onload = () => {
      if (cancelled) return;
      const buffer = document.createElement("canvas");
      const scale = Math.min(1, 550 / Math.max(image.naturalWidth, image.naturalHeight));
      buffer.width = Math.round(image.naturalWidth * scale);
      buffer.height = Math.round(image.naturalHeight * scale);
      const ctx = buffer.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, buffer.width, buffer.height);
      const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height);
      setSource({ image: pixels, layers: collectLayers(pixels, product) });
    };
    image.src = product.photos.front;
    return () => { cancelled = true; };
  }, [product]);

  useEffect(() => {
    if (!canvas.current || !source) return;
    const ctx = canvas.current.getContext("2d");
    if (!ctx) return;

    const frame = requestAnimationFrame(() => {
      const { image, layers } = source;
      const data = new Uint8ClampedArray(image.data);
      for (const { part, pixels, tone } of layers) {
        if (!colours[part]) continue;
        const rgb = Number.parseInt(colours[part].slice(1), 16);
        const r = (rgb >> 16) & 255;
        const g = (rgb >> 8) & 255;
        const b = rgb & 255;
        for (const offset of pixels) {
          const detail = (luminance(image.data, offset) - tone) * 0.8;
          data[offset] = r + detail;
          data[offset + 1] = g + detail;
          data[offset + 2] = b + detail;
        }
      }
      ctx.putImageData(new ImageData(data, image.width, image.height), 0, 0);
      setPainted(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [colours, source]);

  return (
    <>
      {!painted && <Image src={product.photos.front} alt="" fill unoptimized sizes="(max-width: 760px) 90vw, 650px" />}
      <canvas ref={canvas} width={source?.image.width ?? 1} height={source?.image.height ?? 1} data-painted={painted} role="img" aria-label={product.name + " custom preview"} />
    </>
  );
}
