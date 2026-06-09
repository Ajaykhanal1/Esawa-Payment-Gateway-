import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

type pay = {
  transaction_uuid: string,
  product_code: string,
  total_amount: number,
  status: string,
  ref_id: string,
}

function Success() {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<pay>();

  useEffect(() => {
    const transaction_uuid = searchParams.get("transaction_uuid");
    const total_amount = searchParams.get("total_amount");

    if (!transaction_uuid || !total_amount) return;

    const verifyPayment = async () => {
      try {
        const res = await axios.post(
          "http://localhost:5000/verify-payment",
          {
            transaction_uuid,
            total_amount: Number(total_amount),
          }
        );

        setData(res.data);
      } catch (err) {
        console.log(err);
      }
    };

    verifyPayment();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="bg-white p-6 rounded shadow w-96 text-center">

        <h1 className="text-green-600 text-2xl font-bold">
          Payment Details
        </h1>

        {data ? (
          <div className="mt-4 text-left bg-gray-100 p-3 rounded">
            <p><b>Transaction ID:</b> {data.transaction_uuid}</p>
            <p><b>Total Amount:</b> Rs. {data.total_amount}</p>
            <p><b>Product:</b> {data.product_code}</p>
            <p><b>Status:</b> {data.status}</p>
          </div>
        ) : (
          <p className="text-gray-500 mt-4">
            Verifying payment...
          </p>
        )}

      </div>
    </div>
  );
}

export default Success;