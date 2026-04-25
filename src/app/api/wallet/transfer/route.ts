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
    return NextResponse.json({ message: "No token" }, { status: 401});   
    }

    const token = authHeader.split(" ")[1];

    let decoded: any;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET!);
    } catch (err) {
        return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    const { receiver, amount } = await req.json();

    if (!receiver || !amount || amount <= 0) {
        return NextResponse.json(
            { message: "Invalid input" },
            { status: 400 }
        );
    }

    const sender = await User.findOne({ email: decoded.email });
    const receiverUser = await User.findOne({ email: receiver });

    if (!sender) {
        return NextResponse.json({ message: "Sender not found" }, { status: 404});
    }

    if (!receiverUser) {
        return NextResponse.json({ message: "Receiver not found" }, { status: 404});
    }

    if (sender.balance < amount) {
        return NextResponse.json(
            { message: "Insufficient balance" },
            { status: 400 }
        );
    }

    sender.balance -= amount;
    receiverUser.balance += amount;

    await sender.save();
    await receiverUser.save();

    await Transaction.create({
        type: "transfer",
        amount,
        sender: sender.email,
        receiver: receiverUser.email,
    });

    return NextResponse.json({
        message: "Transfer successful",
        senderBalance: sender.balance,
        receiverBalance: receiverUser.balance,
    });

} catch (error) {
    console.log("TRANSFER ERROR:", error);

    return NextResponse.json(
        { message: "Server error" },
        { status: 500 }
    );
}
}