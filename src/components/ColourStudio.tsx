"use client";

import { ArrowUpRight, Check, Download, Palette, RotateCcw, X } from "lucide-react";
import { useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from "react";
import { catalogProducts, products, type ProductId } from "@/lib/catalog";
import { clampUnit, hexToHsv, hsvToHex, normalizeHex, type HSV } from "@/lib/colour";
import { customParts, type PartColours } from "@/lib/customization";
import StudioProductImage from "./StudioProductImage";

const presets = ["#F2ECE0", "#27272A", "#A85D69", "#8B9768", "#6079AB", "#B28B69"];
const emptyColours: PartColours = {};

export default function ColourStudio({ initialProduct }: { initialProduct: ProductId }) {
  const [productId, setProductId] = useState(initialProduct);
  const product = products[productId];
  const parts = customParts[productId];
  const [activePart, setActivePart] = useState(parts[0].id);
  const [colours, setColours] = useState<PartColours>(emptyColours);
  const [original, setOriginal] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(parts[0].original));
  const [hexInput, setHexInput] = useState(parts[0].original);
  const [size, setSize] = useState(product.defaultSize);
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const hex = normalizeHex(hexInput);
  const previewHex = hex ?? hsvToHex(hsv);
  const selections = parts.filter(part => Boolean(colours[part.id]));
  const quoteColour = selections.length ? colours[selections[0].id] : null;

  function setColour(next: HSV) {
    const nextHex = hsvToHex(next);
    setHsv(next);
    setHexInput(nextHex);
    setColours(current => ({ ...current, [activePart]: nextHex }));
    setOriginal(false);
  }

  function writeHex(value: string) {
    setHexInput(value);
    const parsed = normalizeHex(value);
    if (parsed) {
      setHsv(hexToHsv(parsed));
      setColours(current => ({ ...current, [activePart]: parsed }));
      setOriginal(false);
    }
  }

  function selectPart(id: string, value: string) {
    setActivePart(id);
    setHexInput(value);
    setHsv(hexToHsv(value));
  }

  function resetPart() {
    const part = parts.find(option => option.id === activePart)!;
    setColours(current => Object.fromEntries(Object.entries(current).filter(([key]) => key !== activePart)));
    selectPart(activePart, part.original);
  }

  function pickPoint(event: PointerEvent<HTMLButtonElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setColour({
      ...hsv,
      s: clampUnit((event.clientX - bounds.left) / bounds.width),
      v: clampUnit(1 - (event.clientY - bounds.top) / bounds.height),
    });
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quoteColour || !hex || pending) return;
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, size, colour: quoteColour, email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your request.");
      setReference(data.reference);
      setEmail("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save your request.");
    } finally {
      setPending(false);
    }
  }

  const designText = [
    product.name,
    product.sizeLabel + " " + size,
    ...selections.map(part => part.label + " " + colours[part.id]),
    ...(notes.trim() ? ["", notes.trim()] : []),
    ...(reference ? ["", "Request reference " + reference] : []),
  ].join("\n");

  const style = {
    "--studio-colour": previewHex,
    "--studio-hue": `hsl(${hsv.h} 100% 50%)`,
  } as CSSProperties;

  return (
    <section className="colour-studio" id="colour-studio" aria-labelledby="colour-studio-title" style={style}>
      <header className="studio-header">
        <span className="eyebrow"><Palette size={15} /> PK CUSTOM COLOURS</span>
        <h2 id="colour-studio-title">Design your own<span>.</span></h2>
        <p>Choose a product, pick a part, and dial in the shade. Download your design to share when requesting a quote.</p>
      </header>
      <div className="studio-layout">
        <figure className="studio-preview">
          <div className="studio-art">
            <StudioProductImage key={productId} product={product} colours={original ? emptyColours : colours} />
            <button className="studio-compare" type="button" aria-pressed={original} disabled={selections.length === 0} onClick={() => setOriginal(value => !value)}>
              {original ? "Show my design" : "Compare original"}
            </button>
          </div>
          <figcaption>
            <span><strong>{product.name}</strong><small>{original ? "Original product image" : "Digital preview · Final shades may vary"}</small></span>
            <span className="studio-summary">{selections.map(part => <span className="studio-chip" key={part.id} style={{ "--chip-colour": colours[part.id] } as CSSProperties}><i />{part.label} {colours[part.id]}</span>)}</span>
          </figcaption>
        </figure>

        <div className="studio-controls">
          <label className="studio-product"><span>Product</span><select value={productId} onChange={event => {
            const next = event.target.value as ProductId;
            setProductId(next);
            setSize(products[next].defaultSize);
            setColours(emptyColours);
            setOriginal(false);
            selectPart(customParts[next][0].id, customParts[next][0].original);
          }}>{catalogProducts.map(option => <option value={option.id} key={option.id}>{option.name}</option>)}</select></label>
          <div className="studio-part-tabs" role="group" aria-label="Part to customise">
            {parts.map(part => <button key={part.id} type="button" aria-pressed={part.id === activePart} onClick={() => selectPart(part.id, colours[part.id] ?? part.original)}>
              <span style={{ backgroundColor: colours[part.id] ?? part.original }} />{part.label}
            </button>)}
          </div>
          <h3>{parts.find(part => part.id === activePart)?.label} colour</h3>
          <p id="studio-picker-hint">Drag to pick a shade, or use the arrow keys. You can also enter a HEX code.</p>
          <button className="studio-canvas" type="button" aria-label={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`} aria-describedby="studio-picker-hint"
            onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); pickPoint(event); }}
            onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) pickPoint(event); }}
            onKeyDown={event => {
              const directions: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] };
              const delta = directions[event.key];
              if (!delta) return;
              event.preventDefault();
              const step = event.shiftKey ? 0.1 : 0.02;
              setColour({ ...hsv, s: clampUnit(hsv.s + delta[0] * step), v: clampUnit(hsv.v + delta[1] * step) });
            }}>
            <span className="studio-cursor" aria-hidden="true" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
          </button>
          <label className="studio-hue"><span>Hue</span><input type="range" min="0" max="359" value={Math.floor(hsv.h)} onChange={event => setColour({ ...hsv, h: Number(event.target.value) })} /></label>
          <div className="studio-colour-options">
            <label className="studio-hex"><span>HEX</span><input value={hexInput} onChange={event => writeHex(event.target.value)} maxLength={7} spellCheck={false} autoComplete="off" aria-invalid={!hex} aria-describedby="studio-hex-error" /></label>
            <div className="studio-presets" role="group" aria-label="Preset colours">
              {presets.map(preset => <button key={preset} type="button" aria-label={`Use ${preset}`} aria-pressed={previewHex === preset} style={{ backgroundColor: preset }} onClick={() => writeHex(preset)} />)}
            </div>
          </div>
          <p className="studio-error" id="studio-hex-error" role="status">{!hex && "Enter six hexadecimal digits, such as #A85D69."}</p>
          <div className="studio-action-row">
            <button className="studio-reset" type="button" disabled={!colours[activePart]} onClick={resetPart}><RotateCcw size={15} /> Reset part</button>
            <button className="primary studio-submit" type="button" disabled={!hex || selections.length === 0} onClick={() => { setReference(""); setError(""); dialog.current?.showModal(); }}>Request a quote <ArrowUpRight size={18} /></button>
          </div>
        </div>
      </div>

      <dialog ref={dialog} className="studio-dialog" aria-labelledby="studio-request-title">
        <div className="studio-dialog-heading">
          <h3 id="studio-request-title">{reference ? "Request received" : "Request a custom colour"}</h3>
          <button type="button" aria-label="Close custom request" disabled={pending} onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        {reference ? (
          <div className="studio-confirmation" role="status">
            <Check size={21} /><p>Saved for review. No payment was taken.</p>
            <p>Reference <code>{reference}</code></p>
            <a className="studio-download" href={"data:text/plain;charset=utf-8," + encodeURIComponent(designText)} download="pk-custom-design.txt"><Download size={15} /> Download design with reference</a>
          </div>
        ) : (
          <form onSubmit={submitRequest}>
            <p>{product.name}</p>
            <ul className="studio-request-parts">{selections.map(part => <li key={part.id}>{part.label} <span className="studio-chip" style={{ "--chip-colour": colours[part.id] } as CSSProperties}><i />{colours[part.id]}</span></li>)}</ul>
            <label>{product.sizeLabel}<select value={size} onChange={event => setSize(event.target.value)} disabled={pending}>
              {product.sizes.map(option => <option value={option} key={option}>{option}</option>)}
            </select></label>
            <label>Email for your quote<input type="email" value={email} required maxLength={254} autoComplete="email" onChange={event => setEmail(event.target.value)} disabled={pending} /></label>
            <label>Design notes (optional)<textarea rows={2} value={notes} onChange={event => setNotes(event.target.value)} maxLength={350} disabled={pending} /></label>
            <a className="studio-download" href={"data:text/plain;charset=utf-8," + encodeURIComponent(designText)} download="pk-custom-design.txt"><Download size={15} /> Download full design</a>
            <p>Your quote request includes {selections[0]?.label.toLowerCase()} {quoteColour}. The download includes all selected parts and notes for you to share during follow-up.</p>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={pending} type="submit">{pending ? "Submitting…" : "Submit request"}</button>
          </form>
        )}
      </dialog>
    </section>
  );
}
