import { Toaster } from "@/components/ui/sonner";
import NotFound from "@/pages/NotFound";
import { Route, Router as WouterRouter, Switch } from "wouter";
import { ThemeProvider } from "next-themes";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";

// Base path for GitHub Pages deployment
// This should match the 'base' in vite.config.ts
const BASE_PATH = "/terminal";

function Router() {
  return (
    <WouterRouter base={BASE_PATH}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

/**
 * App Component - Terminal Portfolio
 *
 * Design Philosophy:
 * - Dark theme with cyberpunk neon colors
 * - Full-screen terminal interface
 * - No theme switching needed
 */
function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <Toaster />
        <Router />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
