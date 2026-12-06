import { useCallback, useEffect, useState } from "react";

/** "Registrados" = Personas que a pessoa já tem no compêndio do jogo. Fica só neste aparelho. */
const KEY = "velvet:registrados";
const EVENT = "velvet:registrados";

function read(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || "[]") as string[]);
  } catch {
    return new Set();
  }
}

export function useRegistered() {
  const [set, setSet] = useState<Set<string>>(read);

  useEffect(() => {
    const sync = () => setSet(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((name: string) => {
    const next = read();
    if (next.has(name)) next.delete(name);
    else next.add(name);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      /* armazenamento indisponível: mantém só na sessão */
    }
    setSet(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { registered: set, toggle };
}
