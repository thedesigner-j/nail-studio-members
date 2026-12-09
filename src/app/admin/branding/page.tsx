import { headers } from "next/headers";
import { getBranding } from "@/lib/branding";
import BrandingForm from "./branding-form";
import EmbedCode from "./embed-code";

// The address the website's embed should load. On Vercel, the project's
// production address (it follows a custom domain once one is added), so a
// visit through a one-off deployment link never ends up in the code.
async function getAppUrl() {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function AdminBrandingPage() {
  const [branding, appUrl] = await Promise.all([getBranding(), getAppUrl()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Branding</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Your studio&apos;s name and logo, shown across the app and on the login screen.
        </p>
      </div>

      <BrandingForm initial={branding} />

      <EmbedCode appUrl={appUrl} allowedSite={process.env.WEBFLOW_SITE_ORIGIN ?? null} />
    </div>
  );
}
