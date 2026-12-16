
import { NextResponse } from "next/server";
import { getBrilliants } from "@/lib/chess-brilliants";

export const maxDuration = 60;

export async function GET(request, { params }) {
  try {
    const { username } = await params;

    if (!username || !/^[a-zA-Z0-9_-]{1,30}$/.test(username)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Chess.com username.",
        },
        { status: 400 }
      );
    }

    const result = await getBrilliants(username);

    return NextResponse.json(result, {
      status: result.success ? 200 : 404,
    });

  } catch (error) {
    console.error("Brilliant API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch Brilliant stats.",
      },
      { status: 500 }
    );
  }
}
