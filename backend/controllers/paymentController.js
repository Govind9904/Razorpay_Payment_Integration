const razorpay = require("../config/razorpay");
const crypto = require("crypto");

exports.createOrder = async (req, res) => {
  try {
    const options = {
      amount: 10000,
      currency: "INR",
      // reciept : "reciept_"+Date.now()
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("Razorpay Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // Validate require Fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    // Generate Expected Signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    console.log("Razorpay Secret Loaded:",Boolean(process.env.RAZORPAY_KEY_SECRET));
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");


    // Compare signatures
    const recieved = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    const isAuthentic =
      /^[a-f0-9]{64}$/i.test(razorpay_signature) &&
      recieved.length === expected.length &&
      crypto.timingSafeEqual(recieved, expected);

    // return validation result

    if (isAuthentic) {
      return res.status(200).json({
        success: true,
        message: "Payment Signature verified Successfully.",
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid payment Signature",
    });
  } catch (error) {
    console.error("Verification Error:", error);
    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};
