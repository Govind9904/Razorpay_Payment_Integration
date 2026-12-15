require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/payment",require("./routes/paymentRoutes"));

app.get("/health",(req,res)=>{
    return res.status(200).json({
        success : true,
        message : "Server is proper running..."
    })
})

app.listen(process.env.PORT,()=>{
    console.log(`Server running on port ${process.env.PORT}`);
})