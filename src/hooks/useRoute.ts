import { useEffect, useState } from "react";

export type Route = "home" | "how" | "play" | "admin";

// Hash routes work on any static host, and leave "/" free to stay the registered Spotify redirect URI.
export const ROUTES: Record<Route, string> = {
  home: "#home",
  how: "#how-it-works",
  play: "#play",
  admin: "#admin"
};

function readRoute(): Route {
  const match = (Object.keys(ROUTES) as Route[]).find((route) => ROUTES[route] === window.location.hash);
  return match ?? "home";
}

/** True on the page load that follows a trip to Spotify's sign-in page. */
export function isSpotifyRedirect(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.has("code") || params.has("error");
}

// Spotify returns the host to "/?code=...": send them back into the game, not the landing page.
export function resumeAfterSpotifyRedirect(): void {
  const { pathname, search, hash } = window.location;
  if (!hash && isSpotifyRedirect()) {
    window.history.replaceState({}, "", `${pathname}${search}${ROUTES.play}`);
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);
  useEffect(() => {
    const update = () => {
      // Moving on from a failed sign-in: forget its ?error=.
      if (isSpotifyRedirect()) window.history.replaceState({}, "", window.location.pathname + window.location.hash);
      setRoute(readRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return route;
}
