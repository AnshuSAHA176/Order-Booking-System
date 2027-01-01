import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export async function updateOrderStatus(orderId, status) {
  try {
    const response = await axios.patch(  //axios.patch(url, data, config)
      `${BASE_URL}/orders/${orderId}/status`,
      { status },
      {
        withCredentials: true,
      },
    );

    return response.data;
  } catch (error) {
    console.error("Failed to update order status:", error);
    throw error;
  }
}