"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function TransactionsPage() {
    const router = useRouter();
    const [transactions, setTransactions] = useState([]);

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
        } else {
            fetchTransactions();
        }
    }, []);

    const fetchTransactions = async () => {
        const res = await fetch("/api/transactions", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setTransactions(data.transactions || []);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex justify- center p-4">
            <div className="w-full max-w-md space-y-6">

                <div className="flex justify-between items-center">
                    <h1 className="text-2x1 font-bold">Transactions</h1>

                    <button
                    onClick={() => router.push("/dashboard")}
                    className="text-sm bg-gray-800 text-white px-3 py-1 rounded"
                    >
                        Back
                    </button>
                </div>

                <div className="bg-white p-5 rounded-xl shadow">
                    {transactions.length === 0 ? (
                        <p className="text-gray-500 text-sm">No transaction found</p>
                    ) : (
                        transactions.map((t: any, i) => (
                            <div key={i} className="border-b py-3 text-sm">
                                <p className="font-semibold">
                                    {t.type.toUpperCase()} - &#8358;{t.amount}
                                </p>
                                <p className="text-gray-500">
                                    {t.sender || "system"} {"=>"} {t.receiver}
                                </p>

                                <p className="text-xs text-gray-400">
                                    {new Date(t.createdAt).toLocaleString()}
                                </p>
                                </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}