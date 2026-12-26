"use client";

import { useCallback, useEffect, useState } from "react";
import { demoUser } from "@/lib/demo/flow";
import type { Device, Engine, LiveSession } from "@/lib/demo/engine";
import { buttonClass } from "@/components/ui/buttonStyles";

type Props = { engine: Promise<Engine | null>; device: Device; trusted: boolean; onSignOut: () => void };

export function SessionsStep({ engine, device, trusted, onSignOut }: Props) {
  const [sessions, setSessions] = useState<LiveSession[] | null>(null);

  const load = useCallback(async () => {
    const auth = await engine;
    if (!auth) return;
    setSessions(await auth.sessions(device));
  }, [engine, device]);

  useEffect(() => {
    void load();
  }, [load]);

  async function revoke(id: string) {
    const auth = await engine;
    if (!auth) return;
    await auth.revoke(device, id);
    await load();
  }

  const others = sessions?.filter((s) => !s.current) ?? [];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Welcome back, {demoUser.name}</h2>
          <p className="text-sm text-muted">Signed in as {demoUser.email}</p>
        </div>
        <button type="button" onClick={onSignOut} className={buttonClass("ghost", "sm")}>Sign out</button>
      </div>
      <p className="mt-8 text-[11px] uppercase tracking-wider text-subtle">Active sessions, from listSessions</p>
      <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-ink">
        {sessions === null ? <li className="px-4 py-3 text-sm text-subtle">Loading sessions…</li> : null}
        {sessions?.map((s) => (
          <li key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>
              {s.device} <span className="text-subtle">· {s.place}</span>
              {s.current && trusted ? <span className="ms-2 rounded-full border border-emerald-500/40 px-2 py-0.5 text-[10px] text-emerald-500">trusted</span> : null}
            </span>
            {s.current ? (
              <span className="text-xs text-subtle">this device</span>
            ) : (
              <button type="button" onClick={() => void revoke(s.id)} className={buttonClass("danger", "sm", "-me-2 text-xs")}>Revoke</button>
            )}
          </li>
        ))}
      </ul>
      {sessions !== null && others.length === 0 ? <p className="mt-3 text-sm text-muted">Only this device is signed in now.</p> : null}
    </div>
  );
}
