"use client";

import { useEffect, useState } from "react";
import type { EacStatus } from "@/lib/data/updates";
import { formatDate } from "./SectionList";

// The anti-cheat status line the updates page keeps current (parity P6): the
// static build ships the last checked state, and hydration asks our Worker
// for the live one (/api/updates/eac). If the check fails the fallback stays
// — the page never shows a broken state.
export function EacStatus({ fallback }: { fallback: EacStatus }) {
  const [status, setStatus] = useState<EacStatus>(fallback);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/updates/eac", { headers: { accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: EacStatus) => {
        if (!cancelled && data && typeof data.detail === "string" && data.detail) {
          setStatus(data);
          setLive(true);
        }
      })
      .catch(() => {
        /* keep the build-time fallback */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <p className="eac-line" data-state={status.state}>
      <strong>Easy Anti-Cheat: {status.state === "enabled" ? "active" : "unknown"}</strong>{" "}
      <span>{status.detail}</span>{" "}
      <span className="row-meta">
        {live ? "Checked live, just now" : `Last checked ${formatDate(status.checkedAt)}`} ·{" "}
        <a href={status.sourceUrl}>Source</a>
      </span>
    </p>
  );
}
