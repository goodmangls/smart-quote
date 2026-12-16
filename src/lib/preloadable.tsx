import React, { useState } from 'react';

/** A lazy page that can also be fetched before the first render. Once preloaded
 *  it renders straight away; React.lazy would still show its fallback first. */
export function preloadable(load: () => Promise<{ default: React.ComponentType }>) {
  let loaded: React.ComponentType | null = null;
  const Lazy = React.lazy(load);
  const Page: React.FC = () => {
    // Picked once, so a later preload cannot remount a page already on screen.
    const [Component] = useState<React.ComponentType>(() => loaded ?? Lazy);
    return <Component />;
  };
  const preload = async () => {
    loaded = (await load()).default;
  };
  return Object.assign(Page, { preload });
}
