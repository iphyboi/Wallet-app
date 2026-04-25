import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

const isValidEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

export async function POST(req: Request) {
    try {
        const body = await req.json();

        const email = body.email?.trim().toLowerCase();
        const password = body.password?.trim();

        if (!email || !password) {
            return NextResponse.json(
                {message: "Email and password are required" },
                { status: 400 }
            );
        }

        if (!isValidEmail(email)) {
            return NextResponse.json({ message: "Pease provide a valid email address." }, { status: 400});
        }

        if (password.length < 6) {
            return NextResponse.json({ message: "Password too short" }, { status: 400 });
        }
        await connectDB();

        

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { message: "User already exist" },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            email,
            password: hashedPassword,
            balance: 0,
        });

        return NextResponse.json(
            {
                message: "User registered successfully",
                user,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}