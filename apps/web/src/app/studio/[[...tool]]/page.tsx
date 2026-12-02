import { NextStudio } from "next-sanity/studio";
import { isSanityConfigured } from "@dkcn/content";
import config from "../../../../sanity.config";

export const dynamic = "force-static";
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main style={{ maxWidth: 640, margin: "80px auto", padding: 24, fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
        <h1>DKCN Studio is not connected yet</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and <code>NEXT_PUBLIC_SANITY_DATASET</code> in Vercel (and in
          <code> apps/web/.env.local</code> for local work), then redeploy. See the README for the full steps.
        </p>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
