"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";


export default function Login() {
    const router = useRouter();

    const [email, setEmail] = useState("") ;
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (res.ok) {
            localStorage.setItem("token", data.token);

            router.push("/dashboard");
        } else {
            alert(data.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white -6 rounded-xl shadow w-full max-w-sm space-y-4">
                <h1 className="text-xl font-bold text-center">Login</h1>

                <input
                type="email"
                placeholder="Email"
                className="w-full border p-2 rounded"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                />

                <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <button
                onClick={handleLogin}
                className="w-full bg-blue-600 text-white py-2 rounded"
                >
                    Login
                </button>

                <p className="text-sm text-center">
                    Dont have an account?(" ")
                    <span
                    className="text-green-600 cursor-pointer"
                    onClick={() => router.push("/register")}
                    >
                        Register
                    </span>
                </p>
                </div>
        </div>
    );
}