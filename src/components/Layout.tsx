import { NavLink, Outlet, useLocation } from "react-router-dom";
import { BookOpen, Combine, Download, ListTree } from "lucide-react";
import { useInstall } from "../lib/pwa";
import { Signature } from "./bits";
import { UpdateScreen } from "./UpdateScreen";

const NAV = [
  { to: "/", label: "Compêndio", icon: BookOpen, end: true },
  { to: "/fusao", label: "Fundir", icon: Combine, end: true },
  { to: "/habilidades", label: "Habilidades", icon: ListTree, end: true },
];

export function Logo() {
  return (
    <span className="logo">
      <img src={`${import.meta.env.BASE_URL}logo-96.png`} width="32" height="32" alt="" className="logo__img" />
      <span className="logo__text">
        Velvet <em>Compendium</em>
      </span>
    </span>
  );
}

export default function Layout() {
  const install = useInstall();
  const onPersona = useLocation().pathname.startsWith("/persona");
  return (
    <div className="app">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="topbar">
        <Logo />
        <span className="topbar__game">Persona 3 Reload</span>
        {install && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={install}>
            <Download size={16} aria-hidden /> Instalar
          </button>
        )}
      </header>

      <nav className="sidenav" aria-label="Principal">
        <Logo />
        <ul>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={({ isActive }) => `navlink${isActive || (to === "/" && onPersona) ? " navlink--active" : ""}`}>
                <Icon size={20} aria-hidden /> {label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="sidenav__foot">
          {install && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={install}>
              <Download size={16} aria-hidden /> Instalar app
            </button>
          )}
          <p className="credit">
            Projeto de fã, não oficial. Dados:{" "}
            <a href="https://github.com/aqiu384/megaten-fusion-tool" target="_blank" rel="noopener">megaten-fusion-tool</a>.
          </p>
          <Signature />
        </div>
      </nav>

      <main id="conteudo" className="main">
        <Outlet />
        <footer className="mobile-foot">
          <p className="credit">
            Projeto de fã, não oficial. Dados:{" "}
            <a href="https://github.com/aqiu384/megaten-fusion-tool" target="_blank" rel="noopener">megaten-fusion-tool</a>.
          </p>
          <Signature />
        </footer>
      </main>

      <nav className="tabbar" aria-label="Principal">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab${isActive || (to === "/" && onPersona) ? " tab--active" : ""}`}>
            <Icon size={22} aria-hidden />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <UpdateScreen />
    </div>
  );
}
