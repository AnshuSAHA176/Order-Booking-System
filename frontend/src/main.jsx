import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { BrowserRouter } from "react-router-dom";
import MenuContext from "./context/MenuContext.jsx";
import CartContext from "./context/CartContext.jsx";
import { AuthContext } from "./context/AuthContext.jsx";
import { SSEContext } from "./context/SSEContext.jsx";

// StrictMode is only for development  not for production
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthContext>
        <SSEContext>
          <MenuContext>
            <CartContext>
              <App />
            </CartContext>
          </MenuContext>
        </SSEContext>
      </AuthContext>
    </BrowserRouter>
  </StrictMode>,
);
