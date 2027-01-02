export const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700",
  preparing: "bg-blue-100 text-blue-700",
  ready: "bg-green-100 text-green-700",
  paid: "bg-stone-100 text-stone-700",
  completed: "bg-stone-100 text-stone-700",
  cancelled: "bg-red-100 text-red-700",
};

// Calculate unit price from available item data.
export const getUnitPrice = (item) => {
  const unitPrice = item.unit_price ?? item.price;

  if (unitPrice !== undefined && unitPrice !== null) {
    return Number(unitPrice);
  }

  const quantity = Number(item.quantity) || 1;

  return Number(item.line_total || 0) / quantity;
};

export const getLineTotal = (item) => {
  return getUnitPrice(item) * Number(item.quantity || 0);
};