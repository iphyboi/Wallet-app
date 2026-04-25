import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Transaction from "@/models/Transaction";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
    try {
        await connectDB();

        // Get token
        const authHeader = req.headers.get("authorization");

        if (!authHeader) {
            return NextResponse.json(
                { message: "Unauthorized - No token provided" },
                { status: 401 }
            );
        }

        const token = authHeader.split(" ")[1];
        const decoded: any = verifyToken(token);

        if (!decoded) {
            return NextResponse.json(
                { message: "Unauthorized - Invalid token" },
                { status: 401}
            );
        }

        // Get email from token
        const email = decoded.email;

        // fetch only user's transaction
        const transactions = await Transaction.find({
            $or: [{ sender: email }, { receiver: email }],
        }).sort({ createdAt: -1});

        return NextResponse.json(
            { transactions },
            { status: 200 }
        );

    } catch (error) {
        console.error("TRANSACTION ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}