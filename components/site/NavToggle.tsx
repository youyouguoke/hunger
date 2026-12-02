"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

// The phone navigation switch (quality ruler: header links must sit on one
// short row at 375px or behind a Menu toggle). Renders the toggle button plus
// the wrapper around the nav it controls; desktop never shows the button and
// the wrapper dissolves (display:contents) so the header lays out as before.
export function NavToggle({ children, language }: { children: ReactNode; language?: string }) {
  const [open, setOpen] = useState(false);
  const strings = uiStringsFor(language ?? "en");
  return (
    <>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? strings.menuClose : strings.menuOpen}
      </button>
      <div id="site-nav" className={open ? "site-nav open" : "site-nav"}>
        {children}
      </div>
    </>
  );
}
