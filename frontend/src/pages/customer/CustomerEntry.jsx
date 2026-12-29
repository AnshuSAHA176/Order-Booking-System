import { useEffect } from "react";
import { useMenu } from "../../context/MenuContext.jsx";

export default function CustomerEntry() {
  const { loadMenu } = useMenu();

  useEffect(() => {
    loadMenu().catch((error) => {
      console.error("Failed to load menu:", error);
    });
  }, [loadMenu]);

  return null;
}
