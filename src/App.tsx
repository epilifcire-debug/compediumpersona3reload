import { Component, type ReactNode } from "react";
import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";

/** Preview navegável (artifact) usa HashRouter; produção usa URLs limpas. */
const PREVIEW = import.meta.env.VITE_PREVIEW === "1";
import Layout from "./components/Layout";
import Compendium from "./pages/Compendium";
import Fusion from "./pages/Fusion";
import Skills from "./pages/Skills";
import { ErrorScreen } from "./components/ErrorScreen";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return <ErrorScreen kind="erro" detail={`${this.state.error.name}: ${this.state.error.message}`} />;
    }
    return this.props.children;
  }
}

function Router({ children }: { children: ReactNode }) {
  return PREVIEW ? <HashRouter>{children}</HashRouter> : <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>{children}</BrowserRouter>;
}

export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Compendium />} />
            <Route path="persona/:slug" element={<Compendium />} />
            <Route path="fusao" element={<Fusion />} />
            <Route path="habilidades" element={<Skills />} />
            <Route path="*" element={<ErrorScreen kind="404" />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}
