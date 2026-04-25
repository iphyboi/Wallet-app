import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
    try {
        await connectDB();

        const authHeader = req.headers.get("authorization");

        if (!authHeader) {
            return NextResponse.json(
                { message: "No uthorization header " },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return NextResponse.json(
                { message: "No token provided" },
                { status: 401}
            );
        }

        let decoded: any;

        try {
         decoded = jwt.verify(token, process.env.JWT_SECRET!);

        } catch (err) {
            return NextResponse.json(
                { message: "invalid token" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const amount = Number(body.amount);

        // validate input
        if (!amount || amount <= 0) {
            return NextResponse.json(
                { message: "Invalid amount" },
                { status: 400 }
            );
        }

        // Find user
        const user = await User.findOne({ email: decoded.email });
        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

          // update balance
        user.balance += amount;
        await user.save();

        await Transaction.create({
            type: "deposit",
            amount,
            receiver: user.email,
        });

        return NextResponse.json({
                message: "Deposit successful",
                newBalance: user.balance,
            });
            { status: 200 }
        
    } catch (error) {
        console.log("DEPOSIT ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}