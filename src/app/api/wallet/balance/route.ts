import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import jwt from "jsonwebtoken";

export async function GET(req: Request) {
    try {
        await connectDB();

        const authHeader = req.headers.get("authorization");

        if (!authHeader) {
            return NextResponse.json(
                { message: "No authorization header" },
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

          let decoded: any = null;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET!)
        } catch (err) {
            return NextResponse.json(
                { message: "Invalid token" },
                { status: 401 }
            );
        }

        const user = await User.findOne({ email: decoded.email });

        if (!user) {
                return NextResponse.json(
                    { message: "User not found" },
                    { status: 404 }
                );
            }

            return NextResponse.json({
                balance: user.balance || 0,
            });
        } catch (error) {
            console.log("BALANCE ERROR:", error);

            return NextResponse.json(
                { message: "Server error" },
                { status: 500 }
            );
        }
    }
        