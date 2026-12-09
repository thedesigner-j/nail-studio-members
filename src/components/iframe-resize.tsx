"use client";

import { useEffect } from "react";

// How tall the page wants the website's embed box to be. Normally the page's
// full height; when only the "Open the app" card is showing (see
// embed-guard.tsx), just the card, so a box that grew for a long page
// shrinks back instead of leaving the button somewhere off screen. (The
// page's own height never drops below the box's, so it can't shrink it.)
function wantedHeight() {
  const card = document.querySelector("[data-open-app-card]");
  if (card) return Math.ceil(card.getBoundingClientRect().bottom + window.scrollY + 40);
  return document.documentElement.scrollHeight;
}

export function postEmbedHeight() {
  if (window.parent === window) return;
  window.parent.postMessage({ type: "nail-members:resize", height: wantedHeight() }, "*");
}

// Posts the document height to the parent window so the Webflow embed
// script can size the iframe to fit content instead of scrolling inside it.
export default function IframeResize() {
  useEffect(() => {
    if (window.parent === window) return;

    const observer = new ResizeObserver(postEmbedHeight);
    observer.observe(document.documentElement);
    // The page itself grows when its content does (moving from sign-in to
    // the longer sign-up form, say), while the root only follows the box.
    observer.observe(document.body);
    postEmbedHeight();

    return () => observer.disconnect();
  }, []);

  return null;
}
