import { connectToDatabase } from "../../../lib/mongo";
import User from "../../../models/User";
import { NextResponse } from "next/server";

export async function PUT(req) {
    try {
        await connectToDatabase(); // ensures mongoose is connected

        // Parse body
        const body = await req.json();
        const { qrstring } = body;

        // Query with Mongoose
        const result = await User.find({ qrCodeData: "qrstring" });

        if (result.length > 0) {
            await User.updateOne(
                { qrCodeData: qrstring },  // filter
                { $set: { isScanner: true } }  // update
            );
            return NextResponse.json({ data: result });
        } else {
            return NextResponse.json({ data: "NoEntryFound" });
        }
    } catch (error) {
        console.error(error);
        return NextResponse.json({ data: "ContactCoder" }, { status: 500 });
    }
}
