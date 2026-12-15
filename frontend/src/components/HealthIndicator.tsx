import { useEffect, useState } from "react";
import { documentApi } from "../api/documentApi";
import { HEALTH_CHECK_MS } from "../constants/appConstants";

type State = { label: string; className: "" | "ok" | "down" };

export function HealthIndicator() {
  const [state, setState] = useState<State>({ label: "checking…", className: "" });

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const { status, db } = await documentApi.health();
        if (!active) return;
        setState(status === "ok" ? { label: "System OK", className: "ok" } : { label: `Database ${db}`, className: "down" });
      } catch {
        if (active) setState({ label: "Server unreachable", className: "down" });
      }
    };
    check();
    const interval = window.setInterval(check, HEALTH_CHECK_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <span className={`health ${state.className}`} title="Web app and database status">
      {state.label}
    </span>
  );
}
