import axios from "axios";
import { useState } from "react";

function App() {
  const [amount, setAmount] = useState<number | null>(null);
  
  const handlePayment = async () => {
    // Validate amount
    if (!amount || amount <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/create-payment",
        {
          amount: Number(amount),
        }
      );

      const data = res.data;

      const form = document.createElement("form");
      form.method = "POST";
      form.action = "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

      const fields = {
        amount: data.amount.toString(),
        tax_amount: "0",
        total_amount: data.total_amount.toString(),
        transaction_uuid: data.transaction_uuid,
        product_code: "EPAYTEST",
        product_service_charge: "0",
        product_delivery_charge: "0",
        success_url: `http://localhost:5173/success?transaction_uuid=${data.transaction_uuid}&total_amount=${data.total_amount}`,
        failure_url: "http://localhost:5173/failure",
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature: data.signature,
      };

      Object.entries(fields).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Payment creation failed:", error);
      alert("Failed to initialize payment");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-96 bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">eSewa Demo</h1>

        <input
          type="number"
          placeholder="Enter Amount"
          value={amount === null ? "" : amount}
          onChange={(e) => {
            const value = e.target.value;
            setAmount(value === "" ? null : Number(value));
          }}
          className="w-full border p-2 rounded mb-4"
        />

        <button
          onClick={handlePayment}
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
        >
          Pay with eSewa
        </button>
      </div>
    </div>
  );
}

export default App;