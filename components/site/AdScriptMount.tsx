"use client";

// The client half of the ad structure (components/site/AdSlots.tsx): the
// consent gate remembers the visitor's functional ad-consent choice locally,
// and AdScriptMount injects the network's loader script at the exact spot the
// contract names — before </head> for the popunder, above </body> for the
// social bar, inside the slot for a native banner — once, and only once the
// owner's network is connected AND the visitor allowed ad scripts. With no
// network configured every one of these renders nothing.

import { useEffect, useRef, useState } from "react";

export type AdSlotPlacement = "detail-after" | "table-sidebar" | "updates-bottom";

const CONSENT_KEY = "hgg.ad-consent";

function storedConsent(): "granted" | "denied" | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function AdScriptMount({
  kind,
  url,
  placement,
}: {
  kind: "popunder" | "social-bar" | "native";
  url?: string;
  placement?: AdSlotPlacement;
}) {
  const armed = useRef(false);
  useEffect(() => {
    if (!url) return;
    function inject() {
      if (armed.current || storedConsent() !== "granted") return;
      armed.current = true;
      const script = document.createElement("script");
      script.async = true;
      script.dataset.cfasync = "false";
      script.src = url as string;
      if (kind === "popunder") {
        document.head.appendChild(script);
      } else if (kind === "social-bar") {
        document.body.appendChild(script);
      } else {
        const host = placement
          ? document.querySelector(`[data-ad-placement="${placement}"]`)
          : null;
        (host ?? document.body).appendChild(script);
      }
    }
    if (storedConsent() === "granted") inject();
    window.addEventListener("hgg:ad-consent", inject);
    return () => window.removeEventListener("hgg:ad-consent", inject);
  }, [kind, url, placement]);
  return null;
}

export function AdConsentGate() {
  const [choice, setChoice] = useState<"granted" | "denied" | null>(null);
  useEffect(() => {
    setChoice(storedConsent());
  }, []);
  if (choice) return null;
  function decide(value: "granted" | "denied") {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* private mode: the choice lives for this page view only */
    }
    setChoice(value);
    window.dispatchEvent(new Event("hgg:ad-consent"));
  }
  return (
    <div className="ad-consent" role="region" aria-label="Advertising consent">
      <p>This guide stays free because of ads. Allow ad scripts from our ad partner?</p>
      <div className="ad-consent-actions">
        <button type="button" className="btn btn-primary" onClick={() => decide("granted")}>
          Allow ads
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => decide("denied")}>
          Browse without
        </button>
      </div>
    </div>
  );
}
