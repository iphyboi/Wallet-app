"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleRegister = async () => {
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
            alert(data.message);
               return;
        }
        
        alert("Registration successfully");
            router.push("/login");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-6 rounded-xl shadow w-full max-w-sm space-y-4">
                <h1 className="text-xl font-bold text-black text-center">Register</h1>

                <input
                type="text"
                placeholder="Email"
                className="w-full border p-3 rounded text-black placeholder-gray-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

                <input
                type="password"
                placeholder="password"
                className="w-full border p-3 rounded text-black placeholder-gray-400"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <button
                onClick={handleRegister}
                className="w-full bg-green-600 text-white py-2 rounded"
                >
                    Register
                </button>

                <p className="text-sm text-center">
                    Already have an account?(" ")
                    <span
                    className="text-blue-600 cursor-pointer"
                    onClick={() => router.push("/login")}
                    >
                        Login
                    </span>
                </p>
            </div>
        </div>
    );
}