"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { UniversityExplorer } from "@/features/universities/components/university-explorer";
import type { University } from "@/features/universities/types";

export function HomeInteractiveShell({
  universities,
  childrenTop,
  childrenBottom,
}: {
  universities: University[];
  childrenTop: React.ReactNode;
  childrenBottom: React.ReactNode;
}) {
  const [savedCount, setSavedCount] = useState(2);

  return (
    <>
      <SiteHeader savedCount={savedCount} />
      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
        {childrenTop}
        <UniversityExplorer
          universities={universities}
          onSavedCountChange={setSavedCount}
        />
        {childrenBottom}
      </main>
      <MobileStickyBar savedCount={savedCount} />
    </>
  );
}
