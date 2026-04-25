"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 space-y-6">
      <h1 className="text-3x1 font-bold">Fintech Wallet App</h1>

      <p className="text-gray-600 text-center max-w-md">
        Secure digital wallet system for deposits, transfers, and transaction tracking.
      </p>

      <div className="space-x-4">
        <button
        onClick={() => router.push("/login")}
        className="bg-blue-600 text-white px-5 py-2 rounded"
        >
          Login
        </button>

        <button
        onClick={() => router.push("/register")}
        className="bg-green-600 text-white px-5 py-2 rounded"
        >
          Register
        </button>
      </div>
    </div>
  );
}