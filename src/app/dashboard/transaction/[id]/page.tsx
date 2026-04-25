"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";


type Transaction = {
    _id: string;
    type: "deposit" | "transfer";
    amount: number;
    sender?: string;
    receiver?: string;
    createdAt: string;
};

export default function TransactionDetails() {
    const { id } = useParams();
    const [transaction, setTransaction] = useState<Transaction | null>(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    useEffect(() => {
        const fetchTransaction = async () => {
            const res = await fetch(`/api/wallet/transactions/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json();
            setTransaction(data.transaction);
        };

        if (id) fetchTransaction();
    }, [id]);

    if (!transaction) {
        return <p className="p-6">Loading receipt...</p>;
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
            <div className="bg-white p-6 rounded-xl shadow w-full max-w-md">

                <h2 className="text-xl font-bold mb-4 text-center">
                    Transaction Receipt
                </h2>

                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Amount</span>
                        <span className="font-bold">&#8358;{transaction.amount}</span>

                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">Type</span>
                        <span>{transaction.type}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">From</span>
                        <span>{transaction.sender || "system"}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">To</span>
                        <span>{transaction.receiver || "N/A"}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">Date</span>
                        <span>
                            {new Date(transaction.createdAt).toLocaleString()}
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">Status</span>
                        <span className="text-green-600 font-semibold">
                            Successful
                        </span>
                    </div>

                    </div>
                </div>
            </div>
    );
}