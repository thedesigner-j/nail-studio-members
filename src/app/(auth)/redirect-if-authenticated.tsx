"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OpenAppPanel, openInWholeTab } from "@/components/embed-guard";
import { postEmbedHeight } from "@/components/iframe-resize";

// Runs on every (auth) page (login/signup/forgot-password/join-*). If the
// visitor already has a valid session — e.g. they're revisiting the
// Webflow page that embeds /login — this sends them straight to the app.
// Done client-side (not in middleware) so it can handle the embed: there it
// tries to move the whole browser tab, which browsers often refuse without a
// tap, so it also covers the sign-in form with an "Open the app" button.
export default function RedirectIfAuthenticated() {
  const [signedInInEmbed, setSignedInInEmbed] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;

      const target = `${window.location.origin}/dashboard`;
      if (window.top && window.top !== window.self) {
        openInWholeTab(target);
        setSignedInInEmbed(true);
      } else {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = target;
      }
    });
  }, []);

  // Size the website's box to the card, as embed-guard does.
  useEffect(() => {
    if (signedInInEmbed) postEmbedHeight();
  }, [signedInInEmbed]);

  if (!signedInInEmbed) return null;

  return (
    <div className="fixed inset-0 z-50 flex bg-white">
      <OpenAppPanel
        href="/dashboard"
        title="You're signed in"
        message="Open the app to see your account."
        align="top"
      />
    </div>
  );
}
