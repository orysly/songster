import { useEffect, useState } from "react";

export type Route = "home" | "how" | "play" | "admin";

// Hash routes work on any static host, and leave "/" free to stay the registered Spotify redirect URI.
export const ROUTES: Record<Route, string> = {
  home: "#/",
  how: "#/how-it-works",
  play: "#/play",
  admin: "#/admin"
};

function readRoute(): Route {
  const match = (Object.keys(ROUTES) as Route[]).find((route) => ROUTES[route] === window.location.hash);
  return match ?? "home";
}

// Spotify returns the host to "/?code=...": send them back into the game, not the landing page.
export function resumeAfterSpotifyRedirect(): void {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  if (!hash && (params.has("code") || params.has("error"))) {
    window.history.replaceState({}, "", `${pathname}${search}${ROUTES.play}`);
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const update = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return route;
}
