"use client";

import { usePathname } from "next/navigation";

/** Shows the public header, footer and WhatsApp button everywhere except the admin area. */
export function SiteChrome({ top, bottom, children }: { top: React.ReactNode; bottom: React.ReactNode; children: React.ReactNode }) {
  const inAdmin = usePathname().startsWith("/admin");
  return (
    <>
      {!inAdmin && top}
      <main id="main">{children}</main>
      {!inAdmin && bottom}
    </>
  );
}
