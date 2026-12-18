"use client";

import Image from "next/image";
import { Bell, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { hoodie } from "@/lib/catalog";

const drop = { id: "chalk", name: "Chalk", filter: "grayscale(.85) brightness(1.22) contrast(.88)" };
const reminderKey = "pk-drop-reminder-" + drop.id;

export default function ComingSoon({ onSelect }: { onSelect: (index: number) => void }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const availableIndex = hoodie.colors.findIndex(colour => colour.id === drop.id);

  useEffect(() => {
    try { setSaved(localStorage.getItem(reminderKey) === "true"); } catch {}
    setReady(true);
  }, []);

  function toggleReminder() {
    try {
      if (saved) localStorage.removeItem(reminderKey);
      else localStorage.setItem(reminderKey, "true");
      setSaved(!saved);
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <section className="coming-soon" aria-labelledby="drop-title" id="next-drop">
      <div className="drop-card">
        <div className="drop-photo">
          <Image src={hoodie.photos.front} alt="PK hoodie in the preview Chalk colour" fill unoptimized sizes="(max-width: 760px) 85vw, 520px" style={{ filter: drop.filter }} />
        </div>
        <div className="drop-overlay">
          <div>
            <p className="eyebrow">{availableIndex >= 0 ? "Available now" : "Coming soon"}</p>
            <h2 id="drop-title">PK in {drop.name}</h2>
          </div>
          {availableIndex >= 0 ? (
            <a className="drop-button" href="#product" onClick={() => onSelect(availableIndex)}>Shop {drop.name}</a>
          ) : (
            <button className="drop-button" type="button" aria-pressed={saved} disabled={!ready} onClick={toggleReminder}>
              {saved ? <Check size={16} /> : <Bell size={16} />}
              {saved ? "Reminder saved" : "Notify me here"}
            </button>
          )}
        </div>
      </div>
      <p className="drop-feedback" role="status">
        {error ? "This browser couldn’t save your reminder." :
          availableIndex >= 0 ? (saved ? `${drop.name} is now available. Your saved drop is ready to shop.` : "") :
          saved ? "Saved on this device. We’ll show availability here when you return." : "Save this drop to see when it becomes available on this device."}
      </p>
    </section>
  );
}
