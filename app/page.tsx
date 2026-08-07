"use client";

import { useEffect, useRef } from "react";
import { createApp } from "vue";
import AppRoot from "./app-root.vue";

export default function Home() {
  const mountPoint = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountPoint.current) return;

    const app = createApp(AppRoot);

    app.mount(mountPoint.current);
    return () => app.unmount();
  }, []);

  return <div ref={mountPoint} className="vant-root" />;
}
