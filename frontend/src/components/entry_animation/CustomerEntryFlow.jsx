import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import WelcomeAnimation from "./WelcomeAnimation.jsx";

export default function CustomerEntryFlow() {
  const navigate = useNavigate();
  const location = useLocation();

  //ensure that animation only when the user in root page
  const [showEntry, setShowEntry] = useState(() => location.pathname === "/");

  const handleCovered = useCallback(() => {
    navigate(
      {
        pathname: "/menu",
        search: location.search,
      },
      { replace: true },
    );
  }, [navigate, location.search]);

  const handleFinish = useCallback(() => {
    setShowEntry(false);
  }, []);

  if (!showEntry) return null;

  return (
    <WelcomeAnimation
      onCovered={handleCovered}
      onOpen={() => {}}
      onFinish={handleFinish}
    />
  );
}
