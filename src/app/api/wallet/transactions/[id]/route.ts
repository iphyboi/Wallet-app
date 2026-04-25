import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Transaction from "@/models/Transaction";
import Jwt from "jsonwebtoken";

export async function GET(
    req: Request,
    { params }: { params:
        Promise<{ id: string }> }
) {

    try {
        const { id } = await params;
        const token = req.headers.get("authorization") ?.split(" ")[1];

        if (!token) {
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        Jwt.verify(token, process.env.JWT_SECRET!);

        await connectDB();

        const transaction = await Transaction.findById(id);

        if (!transaction) {
            return NextResponse.json(
                { message: "Transaction not found"},
                { status: 404 }
            );
        }

        return NextResponse.json({ transaction });

    } catch (error) {
        return NextResponse.json(
            { message: "Server error" },
            { status: 500}
        );
    }
}