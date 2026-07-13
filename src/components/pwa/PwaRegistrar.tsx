"use client";

import { useEffect } from "react";

type PwaRegistrarProps = {
  basePath: string;
};

export function PwaRegistrar({ basePath }: PwaRegistrarProps) {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    const swUrl = `${basePath}/sw.js`;
    const scope = basePath ? `${basePath}/` : "/";

    navigator.serviceWorker.register(swUrl, { scope }).catch(() => {
      // Installation still works through the manifest if registration is blocked.
    });
  }, [basePath]);

  return null;
}
