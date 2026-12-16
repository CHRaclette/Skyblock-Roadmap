import "./index.css"

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "./App"

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>)

// SensLab used to live here with a service worker: the new sw.js removes it
navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => void r.update().catch(() => {})))
