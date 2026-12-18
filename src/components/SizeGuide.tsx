"use client";

import { useState } from "react";
import { Check, Ruler } from "lucide-react";
import { hoodie, sizeMeasurements, type HoodieSize } from "@/lib/catalog";

type Unit = "in" | "cm";
const columns = ["Chest", "Waist", "Hips", "Length"] as const;

export default function SizeGuide({ size, onSelect }: { size: string; onSelect: (size: HoodieSize) => void }) {
  const [unit, setUnit] = useState<Unit>("in");
  const measure = (value: number) => unit === "cm" ? Math.round(value * 2.54) : value;

  function chooseSize(value: HoodieSize) {
    onSelect(value);
    const options = document.getElementById("size-options");
    options?.focus({ preventScroll: true });
    options?.scrollIntoView({ block: "center" });
  }

  return (
    <section className="size-guide" id="size-guide" aria-labelledby="size-guide-title">
      <div className="size-guide-icon" aria-hidden="true"><Ruler size={22} strokeWidth={1.65} /></div>
      <h2 id="size-guide-title">PK Size Guide</h2>
      <p id="size-guide-note">Use these sample measurements for reference. Final PK measurements, including XXL, are pending.</p>
      <div className="size-guide-tools">
        <span>PK Heavyweight Hoodie</span>
        <div className="unit-switch" role="group" aria-label="Measurement units">
          <button type="button" onClick={() => setUnit("in")} aria-pressed={unit === "in"}>Inches</button>
          <button type="button" onClick={() => setUnit("cm")} aria-pressed={unit === "cm"}>CM</button>
        </div>
      </div>
      <div className="size-table-wrap">
        <table aria-describedby="size-guide-note">
          <caption className="sr-only">PK hoodie reference measurements in {unit === "in" ? "inches" : "centimetres"}</caption>
          <thead>
            <tr><th scope="col">Size</th>{columns.map(column => <th key={column} scope="col">{column} <small>({unit})</small></th>)}</tr>
          </thead>
          <tbody>
            {hoodie.sizes.map(option => {
              const row = sizeMeasurements[option];
              return <tr key={option} data-selected={option === size}>
                <th scope="row">
                  <button type="button" className="size-row-button" aria-label={`Select size ${option}`} aria-pressed={option === size} onClick={() => chooseSize(option)}>
                    {option}{option === size && <Check size={13} aria-hidden="true" />}
                  </button>
                </th>
                {row ? row.map((value, index) => <td key={columns[index]}>{typeof value === "number" ? measure(value) : value.map(measure).join("–")}</td>)
                  : <td colSpan={4}>Measurements unavailable</td>}
              </tr>;
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
