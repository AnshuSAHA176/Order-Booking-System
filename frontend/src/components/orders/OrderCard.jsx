import { useState } from "react";
import { Clock3, Utensils, Plus, Minus, Trash2 } from "lucide-react";

import {
  updateOrderStatus,
  updateOrderItems,
} from "../../service/orderService.js";

import { STATUS_STYLES, getLineTotal } from "../../hook/orderUtils.js";
import KitchenAction from "./KitchenAction.jsx";
import WaiterAction from "./WaiterAction.jsx";
import OrderCancleModal from "./OrderCancleModal.jsx";

export default function OrderCard({ order, role = "waiter" }) {
  const [isAccepting, setIsAccepting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [draftItems, setDraftItems] = useState([]);
  const [error, setError] = useState("");

  const statusStyle =
    STATUS_STYLES[order.status] || "bg-stone-100 text-stone-600";

  // Kitchen accepts a pending order.
  const handleAcceptOrder = async () => {
    if (isAccepting || order.status !== "pending") return;

    try {
      setIsAccepting(true);
      setError("");

      await updateOrderStatus(order.id, "preparing");

      // SSE will deliver the updated order status.
    } catch (error) {
      setError(error.response?.data?.message || "Failed to accept this order.");
    } finally {
      setIsAccepting(false);
    }
  };

  // Open cancellation confirmation.
  const openCancelModal = () => {
    if (isCancelling || order.status !== "pending") return;

    setError("");
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    if (isCancelling) return;

    setShowCancelModal(false);
    setError("");
  };

  // Cancel order after confirmation.
  const handleCancelOrder = async () => {
    if (isCancelling || order.status !== "pending") return;

    try {
      setIsCancelling(true);
      setError("");

      await updateOrderStatus(order.id, "cancelled");

      setShowCancelModal(false);

      // SSE will deliver the updated order status.
    } catch (error) {
      setError(error.response?.data?.message || "Failed to cancel this order.");
    } finally {
      setIsCancelling(false);
    }
  };

  // Start editing with an independent copy of order items.
  const handleStartEditing = () => {
    if (order.status !== "pending") return;

    const items = (order.items || []).map((item) => ({
      ...item,
      quantity: Number(item.quantity) || 1,
    }));

    setDraftItems(items);
    setError("");
    setIsEditing(true);
  };

  // Discard all unsaved changes.
  const handleDiscardEditing = () => {
    if (isSaving) return;

    setDraftItems([]);
    setIsEditing(false);
    setError("");
  };

  // Increase or decrease quantity.
  const handleQuantityChange = (itemId, change) => {
    setDraftItems((previousItems) =>
      previousItems.map((item) => {
        if (item.id !== itemId) return item;

        return {
          ...item,
          quantity: Math.max(1, item.quantity + change),
        };
      }),
    );
  };

  // Remove an item from the draft.
  const handleRemoveItem = (itemId) => {
    setDraftItems((previousItems) =>
      previousItems.filter((item) => item.id !== itemId),
    );
  };

  // Calculate draft order total.
  const draftTotal = draftItems.reduce(
    (total, item) => total + getLineTotal(item),
    0,
  );

  // Detect whether the order has actually changed.
  const hasChanges = (() => {
    const originalItems = order.items || [];

    if (draftItems.length !== originalItems.length) {
      return true;
    }

    return draftItems.some((draftItem) => {
      const originalItem = originalItems.find(
        (item) => item.id === draftItem.id,
      );

      return (
        !originalItem ||
        Number(originalItem.quantity) !== Number(draftItem.quantity)
      );
    });
  })();

  // Save order changes.
  const handleSaveChanges = async () => {
    if (isSaving || order.status !== "pending") return;

    if (draftItems.length === 0) {
      setError("An order must contain at least one item.");
      return;
    }

    const originalItems = order.items || [];

    const originalItemMap = new Map(
      originalItems.map((item) => [item.id, item]),
    );

    // Only send quantities that have changed.
    const newItemQuantity = {};

    draftItems.forEach((item) => {
      const originalItem = originalItemMap.get(item.id);

      if (
        originalItem &&
        Number(originalItem.quantity) !== Number(item.quantity)
      ) {
        newItemQuantity[item.id] = Number(item.quantity);
      }
    });

    // Find deleted item IDs.
    const remainingItemIds = new Set(draftItems.map((item) => item.id));

    const deleteItems = originalItems
      .filter((item) => !remainingItemIds.has(item.id))
      .map((item) => item.id);

    // Nothing changed.
    if (Object.keys(newItemQuantity).length === 0 && deleteItems.length === 0) {
      setIsEditing(false);
      setDraftItems([]);
      return;
    }

    const payload = {
      new_item_quantity: newItemQuantity,
      delete_items: deleteItems,
    };

    try {
      setIsSaving(true);
      setError("");

      await updateOrderItems(order.id, payload);

      setIsEditing(false);
      setDraftItems([]);

      // SSE will deliver the updated order.
    } catch (error) {
      setError(error.response?.data?.message || "Failed to update this order.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <article
        className="
          group relative overflow-hidden
          rounded-2xl border border-white/90
          border-l-4 border-l-[#EA580C]
          bg-white/75 p-4
          shadow-[0_4px_20px_rgba(120,53,15,0.04)]
          backdrop-blur-xl
          transition-all duration-300
          hover:-translate-y-1 hover:shadow-md
          sm:p-5
        "
      >
        {/* Order header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-stone-400">ORDER ID</p>

            <h3 className="mt-1 font-bold text-stone-800">
              #{order.id.slice(0, 8).toUpperCase()}
            </h3>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle}`}
          >
            {order.status || "Unknown"}
          </span>
        </div>

        {/* Table and time */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-base text-stone-500">
          <span className="flex items-center gap-1.5">
            <Utensils size={15} />
            Table {order.table_number || "N/A"}
          </span>

          <span className="flex items-center gap-1.5">
            <Clock3 size={15} />

            {order.created_at
              ? new Date(order.created_at).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "Time unavailable"}
          </span>
        </div>

        {/* Food items */}
        <div className="mt-4 border-t border-stone-100 pt-3">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
            {isEditing ? "Edit Ordered Items" : "Ordered Items"}
          </p>

          <div className="space-y-3">
            {(isEditing ? draftItems : order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-sm border ${
                      item.veg_nonveg === "veg"
                        ? "border-green-600"
                        : "border-red-600"
                    }`}
                  />

                  <span className="truncate font-medium text-stone-700">
                    {item.name}
                  </span>
                </div>

                {isEditing ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, -1)}
                        disabled={isSaving || item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="
                          flex h-8 w-8 items-center justify-center
                          text-stone-600 transition-colors
                          hover:bg-stone-100
                          disabled:cursor-not-allowed disabled:opacity-40
                        "
                      >
                        <Minus size={14} />
                      </button>

                      <span className="min-w-7 text-center font-bold text-stone-800">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, 1)}
                        disabled={isSaving}
                        aria-label={`Increase ${item.name} quantity`}
                        className="
                          flex h-8 w-8 items-center justify-center
                          text-orange-600 transition-colors
                          hover:bg-orange-50
                          disabled:cursor-not-allowed disabled:opacity-40
                        "
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={isSaving}
                      aria-label={`Remove ${item.name}`}
                      className="
                        flex h-8 w-8 items-center justify-center
                        rounded-lg text-red-500 transition-colors
                        hover:bg-red-50 hover:text-red-700
                        disabled:cursor-not-allowed disabled:opacity-40
                      "
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-bold text-stone-500">
                      × {item.quantity}
                    </span>

                    <span className="font-medium text-stone-700">
                      ₹{Number(item.line_total || 0).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {isEditing && draftItems.length === 0 && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
              No items remaining. Add an item back or discard your changes.
            </p>
          )}
        </div>

        {/* Total */}
        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
          <span className="text-sm font-semibold text-stone-600">
            Total Amount
          </span>

          <span className="text-lg font-bold text-orange-600">
            ₹
            {Number(isEditing ? draftTotal : order.total_amount || 0).toFixed(
              2,
            )}
          </span>
        </div>

        {/* Kitchen actions */}
        {role === "kitchen" && order.status === "pending" && (
          <KitchenAction
            handleAcceptOrder={handleAcceptOrder}
            isAccepting={isAccepting}
            error={error}
          />
        )}

        {/* Waiter actions */}
        {role === "waiter" && order.status === "pending" && (
          <WaiterAction
            isEditing={isEditing}
            handleSaveChanges={handleSaveChanges}
            isSaving={isSaving}
            hasChanges={hasChanges}
            draftItems={draftItems}
            handleDiscardEditing={handleDiscardEditing}
            handleStartEditing={handleStartEditing}
            isCancelling={isCancelling}
            openCancelModal={openCancelModal}
            error={error}
          />
        )}
      </article>

      {/* Cancel confirmation modal */}
      {showCancelModal && (
        <OrderCancleModal
          closeCancelModal={closeCancelModal}
          order_id={order.id}
          error={error}
          handleCancelOrder={handleCancelOrder}
          isCancelling={isCancelling}
        />
      )}
    </>
  );
}
