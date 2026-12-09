"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Saved = { href: string; title: string };

/** Lists the reading pages this device has saved for offline use. */
export function OfflineList() {
  const [pages, setPages] = useState<Saved[] | null>(null);

  useEffect(() => {
    if (!("caches" in window)) return setPages([]);
    (async () => {
      const names = (await caches.keys()).filter((n) => n.startsWith("dkcn-pages-"));
      const found: Saved[] = [];
      for (const name of names) {
        const cache = await caches.open(name);
        for (const req of await cache.keys()) {
          const path = new URL(req.url).pathname;
          if (!path.startsWith("/read/")) continue;
          const res = await cache.match(req);
          const html = res ? await res.text() : "";
          const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/ · DKCN$/, "") ?? path;
          found.push({ href: path, title: title.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"') });
        }
      }
      setPages(found.reverse());
    })().catch(() => setPages([]));
  }, []);

  if (pages === null) return null;
  if (!pages.length) return <p className="text-muted">Nothing has been saved on this device yet. Pages you read while online are kept here automatically.</p>;
  return (
    <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
      {pages.map((p) => (
        <li key={p.href}>
          <Link href={p.href} className="block p-5 font-display text-xl font-bold text-text hover:bg-ivory hover:text-text">
            {p.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
