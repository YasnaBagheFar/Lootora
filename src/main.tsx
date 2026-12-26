import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter } from "react-router"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="lootora-theme">
      <Toaster>
        {/* Addresses with # also work on GitHub Pages after a reload. */}
        <HashRouter>
          <App />
        </HashRouter>
      </Toaster>
    </ThemeProvider>
  </StrictMode>
)
