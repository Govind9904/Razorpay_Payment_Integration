
import { useState } from "react";
import "./App.css";

function loadRazorpayScript() {
    return new Promise((resolve) => {
        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
}

function App() {
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        try {
            setLoading(true);

            // 1. Load Razorpay Checkout SDK
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                throw new Error("Razorpay SDK failed to load");
            }

            // 2. Create order from backend
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/payment/create-order`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Order creation failed");
            }

            const order = data.order;

            // 3. Configure Razorpay Checkout
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,

                name: "Payment Integration",
                description: "Test Transaction",

                order_id: order.id,

                handler: function (paymentResponse) {
                    console.log("Payment Response:", paymentResponse);

                    alert("Payment response received. Verification is pending.");
                },

                modal: {
                    ondismiss: function () {
                        console.log("Checkout popup closed");
                    }
                },

                theme: {
                    color: "#3399cc"
                }
            };

            // 4. Open Razorpay Checkout
            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", function (response) {
                console.log("Payment Failed:", response.error);

                alert(
                    response.error.description || "Payment failed"
                );
            });

            razorpay.open();

        } catch (error) {
            console.error("Payment Error:", error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h1>Razorpay Payment Integration</h1>

            <h2>Amount: ₹100</h2>

            <button
                onClick={handlePayment}
                disabled={loading}
            >
                {loading ? "Please wait..." : "Pay Now"}
            </button>
        </div>
    );
}

export default App;
