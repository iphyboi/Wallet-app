"use client";

import jwt from "jsonwebtoken";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Transaction = {
    _id: string;
    type: "deposit" | "transfer";
    amount: number;
    sender?: string;
    receiver?: string
    createdAt: string;
};

export default function Dashboard() {
    const [balance, setBalance] = useState(0);

    const [depositAmount, setDepositAmount] = useState("");
    const [transferAmount, setTransferAmount] = useState("");
    const [receiver, setReceiver] = useState("");
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [userEmail, setUserEmail] = useState("");
    const [filter, setFilter] = useState("all");
    const [darkMode, setDarkMode] = useState(false);
    const router = useRouter();
   

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    useEffect(() => {
        if (token) {
            const payload = JSON.parse(atob(token.split(".")[1]));
            setUserEmail(payload.email || "");
        }
    }, [token]);

    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        if (savedTheme === "dark") {
            setDarkMode(true);
        }
    }, []);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    }, [darkMode]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login"
    };

     const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    useEffect(() => {
        if (token) {
            const decoded: any = jwt.decode(token)
            setUserEmail(decoded?.email || "");
        }
    }, [token]);

    const fetchBalance = async () => {
         const token = localStorage.getItem("token");
        const res = await fetch("/api/wallet/balance", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setBalance(data.balance || 0);
    };

    const fetchTransactions = async () => {
        const res =  await fetch("/api/wallet/transactions", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setTransactions(data.transactions || []);
    };

    useEffect(() => {
        fetchBalance();
        fetchTransactions();
    }, []);

    const handleDeposit = async () => {
        const token = localStorage.getItem("token");
        console.log("TOKEN:", token);
        const res = await fetch("/api/wallet/deposit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                amount: Number(depositAmount),
            }),
        });

        const data = await res.json();
        console.log("RESPONSE:", data);
        setDepositAmount("");
        fetchBalance();
        fetchTransactions();
    };

    const  handleTransfer = async (e?: any) => {
      const token = localStorage.getItem("token");   
        if (e) e.preventDefault();

        console.log("TRANSFER CLICKED");

        if (!receiver || !transferAmount) {
            alert("All fieds are required");
            return;
        }

        if (!isValidEmail(receiver)) {
            alert("Enter a valid email address");
            return;
        }

        if (Number(transferAmount) <= 0) {
            alert("Amount must br greater than 0");
            return;
        }

        const res = await fetch("/api/wallet/transfer", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                receiver,
                amount: Number(transferAmount),
            }),
        });

        const data = await res.json();
        console.log(data);

        setReceiver("");
        setTransferAmount("");
        fetchBalance();
        fetchTransactions();
    };

    const formatTime =(dateString: string) => {
        const date = new Date(dateString);
        const now =new Date();

        const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diff < 60) return "Just now";
        if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} hrs ago`;
        if (diff < 172800) return "Yesterday";

        return date.toLocaleDateString();
    };

    const cleanEmail = userEmail.toLowerCase().trim();

    let totalIn = 0;
    let totalOut = 0;

    const filteredTransactions = transactions.filter((t) => {
        const isDeposit = t.type === "deposit";

        const isSent =
        t.sender &&
        t.sender.toLowerCase().trim() === cleanEmail;

        const isReceived =
        t.receiver &&
        t.receiver.toLowerCase().trim() === cleanEmail;

        if (isDeposit || isReceived) totalIn += t.amount;
        if (isSent) totalOut += t.amount;

        if (filter === "all") return true;
        if (filter === "deposit") return isDeposit;
        if (filter === "sent") return isSent;
        if (filter === "received") return isReceived;

        return true;
    });

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 dark:text-white p-6">

            <div className="flex justify-between items-center mb-6">
                <div>
            <h1 className="text-3x1 font-bold">Wallet Dashboard</h1>
            <p className="text=gray-500 dark:text-gray-400">Manage your money securely
            </p>
            </div>

         <div className="flex gap-3">
                <button
                onClick={() => setDarkMode(!darkMode)}
                className="px-3 py-1 bg-gray-800 text-white rounded"
                >
                    {darkMode ? "Light" : "Dark"}
                </button>

                <button
                onClick={handleLogout}
                className="px-3 py-1 bg-red-600 text-white rounded"
                >
                    Logout
                </button>
            </div>
            </div>


            <div className="grid md:grid-cols-3 gap-4 mb-6">

            <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow mb-6">
                <p className="text-gray-500 dark:text-gray-400">Current Balance</p>
            <h2 className="text-3x1 font-bold">&#8358;{balance}</h2>
            </div>

            <div className="bg-green-100 dark:bg-green-900 p-5 rounded-xl">
                <p className="text-green-700 dark:text-green-300">Money In</p>
                <h2 className="font-bold">
                    +&#8358;{totalIn}
                </h2>
            </div>

            <div className="bg-red-100 dark:bg-red-900 p-5 rounded-xl">
                <p className="text-red-700 dark:text-red-300">Money Out</p>
                <h2 className="font-bold">
                    -&#8358;{totalOut}
                </h2>
            </div>
            </div>
            

            <div className="grid md:grid-cols-2 gap-6">

                <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-lg font-semibold mb-3">Deposit</h3>

            <input
            type="number"
            className="w-full p-2 border rounded mb-3
            text-black dark:text-white
            bg-white dark:bg-gray-800
            border-gray-300 dark:border-gray-600
            placeholder-gray-400 dark:placeholder-gray-500"
            placeholder="Deposit amount"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            />

            <button 
            onClick={handleDeposit}
            className="w-full bg-blue-600 text-white p-2 rounded"
            >
                Deposit
                </button>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-lg font-semibold mb-3">Transfer</h3>

            <input
            className="w-full p-2 border rounded mb-3
            text-black dark:text-white
            bg-white dark:bg-gray-800
            border-gray-300 dark:border-gray-600
            placeholder-gray-400 dark:placeholder-gray-500"
            type="email"
            placeholder="Receiver email"
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
            />

            <input
            className="w-full p-2 border rounded mb-3 text-black dark:text-white"
            placeholder="Amount"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            />

            <button
             onClick={handleTransfer}
             className="w-full bg-red-500 text-white p-2 rounded"
             >
                Send Money
            </button>
        </div>
        </div>

        <div className="flex gap-2 mt-6 mb-4">
            {["all", "deposit", "sent", "received"].map((f) => (
                <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded ${
                    filter === f ? "bg-black text-white" : "bg-gray-200"
                }`}
                >
                    {f.toUpperCase()}
                    </button>
            ))}
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">Transaction History</h2>

            {filteredTransactions.length === 0 ? (
                <p className="text-gray-500">No transactions yet</p>
            ) : (
                filteredTransactions.map((t: any) => {
                    const isSent =
                     t.sender &&
                     t.sender.toLowerCase().trim() === cleanEmail;

                     const isDeposit = t.type === "deposit";

                    return (
                    <div
                    key={t._id}
                    onClick={() =>
                        router.push(`/dashboard/transaction/${t._id}`)
                    }
                    className="flex justify-between items-center border-b py-3"
                    >
                        <div>
                            <p className="font-semibold">
                                {isDeposit
                                ? "Deposit"
                                : isSent
                                ? "Money Sent"
                                : "Money Received"}
                                </p>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {isDeposit
                                ? "From: System"
                                : isSent
                                ? `To: ${t.receiver}`
                                : `From: ${t.sender}`}
                            </p>
                            <p className="text-xs text-gray-400">
                                {formatTime(t.createdAt)}
                            </p>

                            </div>
                            <p 
                            className={`font-bold ${
                                isSent ? "text-red-500" : "text-green-600"
                            }`}
                            >
                            {isSent ? "-" : "+"}&#8358;{t.amount}
                            </p>
                            </div>
                );
                        })
                        )}
        </div>
        </div>
    );
}
        