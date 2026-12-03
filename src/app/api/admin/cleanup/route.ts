import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const adminCookie = cookieStore.get("bukuloop_admin_auth");
    if (adminCookie?.value !== "verified") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Clean all dummy/test data except admin account
    // 1. Transactions
    await prisma.transaction.deleteMany({});
    // 2. Wishlist offers & requests
    await prisma.wishlistOffer.deleteMany({});
    await prisma.wishlistRequest.deleteMany({});
    // 3. Package inquiries
    await prisma.packageInquiry.deleteMany({});
    // 4. Listing images & listings
    await prisma.listingImage.deleteMany({});
    await prisma.listing.deleteMany({});
    // 5. Non-admin users (keep users where isVerified is true or email contains admin, or just delete demo/test users)
    // Let's delete users who are not admin or keep users who don't have active demo sessions
    await prisma.user.deleteMany({
      where: {
        NOT: {
          email: { contains: "admin" }
        }
      }
    });

    return NextResponse.json({
      message: "Database berhasil dibersihkan dari data dummy/percobaan!",
    });
  } catch (error) {
    console.error("Cleanup error:", error);
    return NextResponse.json(
      { message: "Gagal membersihkan database", error: String(error) },
      { status: 500 }
    );
  }
}
