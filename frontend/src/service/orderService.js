import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export async function updateOrderStatus(orderId, status) {
  try {
    const response = await axios.patch(
      //axios.patch(url, data, config)
      `${BASE_URL}/orders/${orderId}/status`,
      { status },
      {
        withCredentials: true,
      },
    );

    return response.data;
  } catch (error) {
    console.error("Order status update failed:", {
      orderId,
      requestedStatus: status,
      httpStatus: error.response?.status,
      responseData: error.response?.data,
      message: error.message,
    });
    throw error;
  }
}

export async function updateOrderItems(orderId, payload) {
  try {
    const response = await axios.patch(
      `${BASE_URL}/orders/${orderId}/items`,
      payload,
      { withCredentials: true },
    );

    return response.data;
  } catch (error) {
    console.error("Failed to update order items:", error);
    throw error;
  }
}

//after browser refersh all the  real-time data show correctly
export async function fetchOrders(date) {
  try {
    const response = await axios.get(`${BASE_URL}/orders`, {
      params: {
        date,
      },
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    console.error("Failed to fetch orders:", {
      httpStatus: error.response?.status,
      responseData: error.response?.data,
      message: error.message,
    });

    throw error;
  }
}
