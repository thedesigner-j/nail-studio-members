"use client";

import { useState } from "react";

// The ready-to-paste code for the sign-in box on the Webflow site, with this
// app's real address filled in, and a button to copy it.
export default function EmbedCode({
  appUrl,
  allowedSite,
}: {
  appUrl: string;
  allowedSite: string | null;
}) {
  const [copied, setCopied] = useState(false);

  const code = `<iframe id="members-app" src="${appUrl}/login" title="Member sign in"
  style="display:block; width:100%; max-width:480px; height:600px; margin:0 auto; border:0"
  scrolling="no"></iframe>
<script>
  window.addEventListener("message", function (event) {
    if (event.origin !== "${new URL(appUrl).origin}") return;
    if (event.data && event.data.type === "nail-members:resize") {
      document.getElementById("members-app").style.height = event.data.height + "px";
    }
  });
</script>`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the code is selectable in the box instead.
    }
  }

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="font-medium text-neutral-900">Sign-in box for your website</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Paste this into an Embed element on your Webflow site. It shows only the sign-in screen. Once someone signs
          in, the full app opens in its own tab, because it&apos;s too big for a box on a web page.
        </p>
      </div>

      <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-neutral-900 p-4 text-xs text-neutral-100">
        {code}
      </pre>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} className="btn-primary btn-sm">
          {copied ? "Copied" : "Copy code"}
        </button>
        <p className="text-xs text-neutral-500">
          In Webflow: Add (+) → Code Embed, paste, Save & Close, then Publish.
        </p>
      </div>

      <div className="rounded-xl bg-neutral-50 p-3 text-sm">
        {allowedSite ? (
          <p className="text-neutral-600">
            Website allowed to show the box: <span className="font-medium text-neutral-900">{allowedSite}</span>. If
            your website address changes, update <code>WEBFLOW_SITE_ORIGIN</code> in Vercel.
          </p>
        ) : (
          <p className="text-amber-700">
            No website is allowed to show the box yet. In Vercel → Settings → Environment Variables, add{" "}
            <code>WEBFLOW_SITE_ORIGIN</code> with your website address (like https://your-site.webflow.io), then
            redeploy.
          </p>
        )}
      </div>
    </div>
  );
}
