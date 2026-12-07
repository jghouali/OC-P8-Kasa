import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";


export async function GET(request: NextRequest) {
    (await cookies()).delete("token");
    return NextResponse.redirect(new URL("/login", request.url));
}
