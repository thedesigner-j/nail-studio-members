"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { postEmbedHeight } from "@/components/iframe-resize";

// The website's embed box (an iframe on the Webflow site) is only meant to
// show these small sign-in screens. Every other page is the full app, which
// needs a whole browser tab: inside the box it gets cut off, and browsers
// don't reliably keep people signed in inside an embed.
const EMBEDDABLE_PREFIXES = ["/login", "/signup", "/forgot-password", "/reset-password", "/join-", "/auth/"];

const subscribeNever = () => () => {};

// True when this page is running inside another site's frame. Always false
// on the server, so the first render matches and the switch happens after.
export function useIsFramed() {
  return useSyncExternalStore(
    subscribeNever,
    () => window.top !== window.self,
    () => false,
  );
}

// Tries to move the whole browser tab to `target`. Browsers often refuse
// this from inside an embed unless the visitor just tapped something, so
// every caller also shows an "Open the app" link, which always works.
export function openInWholeTab(target: string) {
  try {
    if (window.top) window.top.location.href = target;
  } catch {
    // Refused. The "Open the app" link is on screen instead.
  }
}

export function OpenAppPanel({
  href,
  title,
  message,
  align = "center",
}: {
  href: string;
  title: string;
  message: string;
  align?: "center" | "top";
}) {
  return (
    <div className={`flex flex-1 justify-center px-6 py-10 ${align === "top" ? "items-start" : "items-center"}`}>
      <div
        data-open-app-card
        className="w-full max-w-sm space-y-4 rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-lg shadow-neutral-900/5"
      >
        <h1 className="text-lg font-semibold text-neutral-900">{title}</h1>
        <p className="text-sm text-neutral-500">{message}</p>
        {/* target="_top" leaves the embed box: a tap on a link is always allowed to. */}
        <a href={href} target="_top" className="btn-primary w-full">
          Open the app
        </a>
      </div>
    </div>
  );
}

export default function EmbedGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const framed = useIsFramed();
  const breakOut = framed && !EMBEDDABLE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  useEffect(() => {
    if (!breakOut) return;
    openInWholeTab(window.location.href);
    // The box may already have grown to fit a long page: size it to the card.
    postEmbedHeight();
  }, [breakOut, pathname]);

  if (!breakOut) return children;

  return (
    <OpenAppPanel
      href={pathname}
      title="This opens in its own tab"
      message="The full app is too big for this box on the website. Open it to keep going."
      align="top"
    />
  );
}
