const razorpay = require("../config/razorpay");

exports.createOrder = async( req , res ) => {
    try{
        const options = {
            amount : 10000,
            currency : "INR",
            // reciept : "reciept_"+Date.now()
        };

        const order = await razorpay.orders.create(options);

        res.status(200).json({
            success : true,
            order
        });
    }
    catch (error) {
        console.log("Razorpay Error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}