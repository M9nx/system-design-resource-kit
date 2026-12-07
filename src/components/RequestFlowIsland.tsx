import { useEffect, useRef } from "react";

declare function connectHomeArchitecture(root: ParentNode): void;
declare function haltHomeArchitecture(): void;

/** Homepage Request Flow. The lesson math stays in home-architecture.js. */
export default function RequestFlowIsland() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = ref.current?.closest("#home-flow");
    if (!host) return;
    const start = () => {
      if (typeof connectHomeArchitecture === "function") connectHomeArchitecture(host);
    };
    const stop = () => {
      if (typeof haltHomeArchitecture === "function") haltHomeArchitecture();
    };
    host.addEventListener("flow-start", start);
    host.addEventListener("flow-stop", stop);
    if (!host.hidden) start();
    return () => {
      host.removeEventListener("flow-start", start);
      host.removeEventListener("flow-stop", stop);
      stop();
    };
  }, []);

  return <section ref={ref} className="hero-architecture" data-flow-hero aria-labelledby="hero-arch-title" />;
}
