import { NextResponse, userAgent } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {

    const JWT_SECRET = process.env.JWT_SECRET as string;

    if (!JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in environment variables");
    }
    try {
        await connectDB();

        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { message: "Email and password are required" },
                { status: 400 }
            );
        }

        const user = await User.findOne({ email });
        if ( !user) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 400}
            );
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 400}
            );
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: "1d" }
        );

        return NextResponse.json(
            {
                message: "Login successful",
                token,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}