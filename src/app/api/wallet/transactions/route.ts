import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Transaction from "@/models/Transaction";
import jwt from "jsonwebtoken";

export async function GET(req: Request) {
    try {
        await connectDB();

        const authHeader = req.headers.get("authorization");

        if (!authHeader) {
            return NextResponse.json(
                { message: "No token" },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];

        let decoded: any;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET!);

        } catch {
            return NextResponse.json(
                { message: "Invalid token" },
                { status: 401 }
            );
        }

        const transactions = await Transaction.find({
            $or: [
                { sender: decoded.email },
                { receiver: decoded.email },
            ],
        }).sort({ createAt: -1 });

        return NextResponse.json({ transactions });
    
    } catch (error) {
        console.log(error);
        return NextResponse.json(
            { message: "Error fetching transactons" },
            { status: 500 }
        );
    }
}