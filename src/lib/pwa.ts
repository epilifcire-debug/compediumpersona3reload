import { useEffect, useState } from "react";
import { registerSW } from "virtual:pwa-register";

export const APP_VERSION = __APP_VERSION__;

type UpdateState = { waiting: boolean; nextVersion: string | null; apply: () => Promise<void> };

let state: UpdateState = { waiting: false, nextVersion: null, apply: async () => {} };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let started = false;

async function fetchNextVersion(): Promise<string | null> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json`, { cache: "no-store" });
    if (!res.ok) return null;
    return ((await res.json()) as { version?: string }).version ?? null;
  } catch {
    return null;
  }
}

/** Registra o service worker em modo "prompt": a versão nova espera a pessoa tocar em Atualizar. */
export function startPwa() {
  if (started || !("serviceWorker" in navigator) || import.meta.env.DEV) return;
  started = true;
  const updateSW = registerSW({
    async onNeedRefresh() {
      const nextVersion = await fetchNextVersion();
      state = { waiting: true, nextVersion, apply: () => updateSW(true) };
      emit();
    },
    onRegisteredSW(_url, reg) {
      // Confere atualização ao voltar para o app e a cada hora.
      if (!reg) return;
      const check = () => reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && check());
      setInterval(check, 60 * 60 * 1000);
    },
  });
}

export function useUpdate() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  return state;
}

/** Simula uma atualização pendente (para o preview: ?atualizacao=1). */
export function mockUpdate() {
  state = {
    waiting: true,
    nextVersion: "2.1.0",
    apply: async () => {
      await new Promise((r) => setTimeout(r, 900));
      state = { ...state, waiting: false };
      emit();
    },
  };
  emit();
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export function useInstall() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
    };
    const done = () => setEvt(null);
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", on);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  return evt
    ? async () => {
        await evt.prompt();
        await evt.userChoice;
        setEvt(null);
      }
    : null;
}
