import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";

const cartDataContext = createContext(null);

const MAX_ITEM_QUANTITY = 20;

const initialState = {
  items: [],
};

// Validate and normalize menu data before adding it to the cart.
const normalizeMenuItem = (item) => {
  if (!item || typeof item !== "object") {
    return null;
  }

  const id = typeof item.id === "string" ? item.id.trim() : "";
  const price =
    typeof item.price === "number"
      ? item.price
      : typeof item.price === "string" && item.price.trim() !== ""
        ? Number(item.price)
        : NaN;

  if (
    !id ||
    item.is_available !== true ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    return null;
  }

  return {
    ...item,
    id,
    price,
  };
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM": {
      const newItem = normalizeMenuItem(action.payload);

      if (!newItem) {
        return state;
      }

      const existingItem = state.items.find((item) => item.id === newItem.id);

      // If the item already exists, increase its quantity.
      if (existingItem) {
        if (existingItem.quantity >= MAX_ITEM_QUANTITY) {
          return state;
        }

        return {
          ...state,
          items: state.items.map((item) =>
            item.id === newItem.id
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item,
          ),
        };
      }

      // Add a new item without mutating the existing array.
      return {
        ...state,
        items: [
          ...state.items,
          {
            ...newItem,
            quantity: 1,
          },
        ],
      };
    }

    case "INCREASE_QUANTITY": {
      const itemId = action.payload;

      const existingItem = state.items.find((item) => item.id === itemId);

      if (
        !existingItem ||
        existingItem.is_available !== true ||
        existingItem.quantity >= MAX_ITEM_QUANTITY
      ) {
        return state;
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        ),
      };
    }

    case "DECREASE_QUANTITY": {
      const itemId = action.payload;

      const existingItem = state.items.find((item) => item.id === itemId);

      if (!existingItem) {
        return state;
      }

      // Remove the item when its quantity reaches zero.
      if (existingItem.quantity <= 1) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== itemId),
        };
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        ),
      };
    }

    case "REMOVE_ITEM": {
      const itemId = action.payload;

      const updatedItems = state.items.filter((item) => item.id !== itemId);

      // Avoid unnecessary state updates.
      if (updatedItems.length === state.items.length) {
        return state;
      }

      return {
        ...state,
        items: updatedItems,
      };
    }

    case "CLEAR_CART": {
      if (state.items.length === 0) {
        return state;
      }

      return {
        ...state,
        items: [],
      };
    }

    default:
      return state;
  }
};

export default function CartContext({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const { items: cartItems } = state;

  // Add an item or increase its quantity.
  const addToCart = useCallback((item) => {
    dispatch({
      type: "ADD_ITEM",
      payload: item,
    });
  }, []);

  const increaseQuantity = useCallback((itemId) => {
    dispatch({
      type: "INCREASE_QUANTITY",
      payload: itemId,
    });
  }, []);

  const decreaseQuantity = useCallback((itemId) => {
    dispatch({
      type: "DECREASE_QUANTITY",
      payload: itemId,
    });
  }, []);

  const removeFromCart = useCallback((itemId) => {
    dispatch({
      type: "REMOVE_ITEM",
      payload: itemId,
    });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({
      type: "CLEAR_CART",
    });
  }, []);

  // Total quantity across all cart items.
  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  // Number of different products in the cart.
  const uniqueItemCount = cartItems.length;

  // Total cart price for frontend display.
  const cartTotal = useMemo(
    () =>
      cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  // Convert cart data into the backend order format.
  const orderItems = useMemo(
    () =>
      cartItems.map((item) => ({
        menu_item_id: item.id,
        quantity: item.quantity,
      })),
    [cartItems],
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      uniqueItemCount,
      cartTotal,
      orderItems,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      cartItems,
      cartCount,
      uniqueItemCount,
      cartTotal,
      orderItems,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    ],
  );

  return (
    <cartDataContext.Provider value={value}>
      {children}
    </cartDataContext.Provider>
  );
}

// Custom hook for accessing cart functionality.
export const useCart = () => {
  const context = useContext(cartDataContext);

  if (context === null) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
