import { useState } from "react";
import axios from "axios";
import "./App.css";

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(); // already loaded

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Razorpay SDK failed to load"));
    document.body.appendChild(script);
  });

const createOrder = async () => {
  const { data } = await axios.post(
    `${import.meta.env.VITE_BACKEND_URL}/api/payment/create-order`,
  );

  if (!data.success) throw new Error(data.message || "Order creation failed");
  return data.order;
};

const verifyPayment = (paymentResponse) => {
  const { data } = axios.post(
    `${import.meta.env.VITE_BACKEND_URL}/api/payment/verify-payment`,
    paymentResponse,
  );

  if (!data.success) {
    throw new Error(data.message || "Payment verification failed");
  }

  return data;
};
    
const openCheckout = (order) => {
  const razorpay = new window.Razorpay({
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    name: "Payment Integration",
    description: "Test Transaction",
    theme: { color: "#3399cc" },
    handler: async (response) => {
      console.log("Payment Response:", response);
      // alert("Payment response received. Verification is pending.");
      const result = await verifyPayment(response);

      alert(result.message);
      console.log("Verification Result:", result);
    },
    modal: {
      ondismiss: () => console.log("Checkout popup closed"),
    },
  });

  razorpay.on("payment.failed", ({ error }) => {
    console.log("Payment Failed:", error);
    alert(error.description || "Payment failed");
  });

  razorpay.open();
};

function App() {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      await loadRazorpay();
      openCheckout(await createOrder());
    } catch (error) {
      console.error("Payment Error:", error);
      alert(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Razorpay Payment Integration</h1>
      <h2>Amount: ₹100</h2>
      <button onClick={handlePayment} disabled={loading}>
        {loading ? "Please wait..." : "Pay Now"}
      </button>
    </div>
  );
}

export default App;
