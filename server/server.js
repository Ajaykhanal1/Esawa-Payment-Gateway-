const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const axios = require("axios");
const mongoose = require("mongoose");

// Make sure this model path is correct
const Payment = require("./Models/Payment");

mongoose.connect("mongodb://127.0.0.1:27017/esewa");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/create-payment", async (req, res) => {
  try {
    let { amount } = req.body;
    
    // Validate and clean amount
    amount = Number(amount);
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount" });
    }

    const transaction_uuid = Date.now().toString();
    const product_code = "EPAYTEST";
    
    // For eSewa, total_amount should include tax and other charges
    const tax_amount = 0;
    const product_service_charge = 0;
    const product_delivery_charge = 0;
    const total_amount = amount + tax_amount + product_service_charge + product_delivery_charge;

    // Create message for signature (use exact format)
    const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    
    const signature = crypto
      .createHmac("sha256", process.env.SECRET_KEY)
      .update(message)
      .digest("base64");

    // Save initially as PENDING
    await Payment.create({
      transaction_uuid,
      total_amount: total_amount,
      amount: amount,
      product_code,
      status: "PENDING",
    });

    res.json({
      amount: amount.toString(), // Send as string
      total_amount: total_amount.toString(), // Send as string
      transaction_uuid,
      signature,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Verify payment endpoint
app.post("/verify-payment", async (req, res) => {
  try {
    const { transaction_uuid, total_amount } = req.body;
    
    const payment = await Payment.findOne({ transaction_uuid });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    // Call eSewa status API
    const response = await axios.get(
      "https://rc-epay.esewa.com.np/api/epay/transaction/status/",
      {
        params: {
          product_code: "EPAYTEST",
          total_amount: payment.total_amount.toString(),
          transaction_uuid: transaction_uuid,
        },
      }
    );

    if (!response.data) {
      return res.status(400).json({
        message: "No response from eSewa",
      });
    }

    const updated = await Payment.findOneAndUpdate(
      { transaction_uuid },
      {
        status: response.data.status || "UNKNOWN",
        ref_id: response.data.ref_id || null,
      },
      { returnDocument: "after" }
    );

    return res.json(updated);
  } catch (err) {
    console.log("VERIFY ERROR:", err.response?.data || err.message);
    return res.status(500).json({
      error: err.message,
    });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server Running on port", process.env.PORT || 5000);
});