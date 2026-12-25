// The window in the room: it shows the hour it is where the visitor is, and
// leads back out to the map.
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const viewAt = (hour: number) =>
  hour < 5 || hour >= 20 ? "night" : hour < 11 ? "morning" : hour < 17 ? "afternoon" : "evening";

export default function RoomWindow() {
  const [view, setView] = useState("afternoon");

  useEffect(() => {
    const look = () => setView(viewAt(new Date().getHours()));
    look();
    const timer = setInterval(look, 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Link href="/" className="room-window">
      <span className="room-frame" data-wood="walnut">
        <span className="pane" data-view={view} />
      </span>
      <span className="sill" />
      <span className="room-tag">Back to map</span>
    </Link>
  );
}
