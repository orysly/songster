import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { resumeAfterSpotifyRedirect } from "./hooks/useRoute";
import "./styles.css";
import { registerServiceWorker } from "./services/pwaRegistration";

resumeAfterSpotifyRedirect();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

registerServiceWorker();
