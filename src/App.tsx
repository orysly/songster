import { PlayApp } from "./PlayApp";
import { useRoute } from "./hooks/useRoute";
import { AdminScreen } from "./screens/AdminScreen";
import { HowItWorksScreen } from "./screens/HowItWorksScreen";
import { LandingScreen } from "./screens/LandingScreen";

export default function App() {
  const route = useRoute();
  if (route === "play") return <PlayApp />;
  if (route === "how") return <HowItWorksScreen />;
  if (route === "admin") return <AdminScreen />;
  return <LandingScreen />;
}
