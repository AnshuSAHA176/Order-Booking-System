
import emptyOrder from "../../../assets/empty_orders.png";

import { useSSE } from "../../../context/SSEContext.jsx";
import OrderCard from "../../../components/orders/OrderCard.jsx";

export default function WaiterOrders({ role = "waiter", orders: ordersProp}) {
  const { orders: contextOrders } = useSSE();

  const orders = ordersProp ?? contextOrders;
   
  const sortedOrders = [...orders].sort(
    (a, b) =>
      new Date(b.created_at) - new Date(a.created_at),
  );

  return (
    <section className="mt-6">
      {sortedOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <img
            src={emptyOrder}
            alt="No orders available"
            className="
              mx-auto
              md:h-60 md:w-100
              lg:h-60 lg:w-100
              object-contain
            "
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {sortedOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role={role}
            />
          ))}
        </div>
      )}
    </section>
  );
}
