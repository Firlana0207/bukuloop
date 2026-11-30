export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import AdminDashboardClient from "./AdminDashboardClient";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const adminCookie = cookieStore.get("bukuloop_admin_auth");
  const isAuthenticated = adminCookie?.value === "verified";

  let stats = {
    totalUsers: 0,
    totalListings: 0,
    availableListings: 0,
    soldListings: 0,
    totalTransactions: 0,
    completedTransactions: 0,
    scheduledTransactions: 0,
    platformFeeTotal: 0,
    inquiryPackageTotal: 0,
    totalRevenue: 0,
  };

  let users: any[] = [];
  let listings: any[] = [];
  let transactions: any[] = [];
  let packageInquiries: any[] = [];

  if (isAuthenticated) {
    try {
      const [
        totalUsers,
        totalListings,
        availableListings,
        soldListings,
        totalTransactions,
        completedTransactions,
        scheduledTransactions,
        allTx,
        allInquiries,
        fetchedUsers,
        fetchedListings,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.listing.count(),
        prisma.listing.count({ where: { status: "AVAILABLE" } }),
        prisma.listing.count({ where: { status: "SOLD" } }),
        prisma.transaction.count(),
        prisma.transaction.count({ where: { status: "COMPLETED" } }),
        prisma.transaction.count({ where: { status: "SCHEDULED" } }),
        prisma.transaction.findMany({
          select: {
            id: true,
            platformFee: true,
            status: true,
            paymentMethod: true,
            totalAmount: true,
            createdAt: true,
            listing: { select: { title: true, courseCode: true } },
            buyer: { select: { name: true } },
            seller: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.packageInquiry.findMany({
          orderBy: { createdAt: "desc" },
        }),
        prisma.user.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            faculty: true,
            major: true,
            semester: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.listing.findMany({
          select: {
            id: true,
            title: true,
            courseCode: true,
            price: true,
            status: true,
            createdAt: true,
            seller: { select: { name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
      ]);

      users = fetchedUsers;
      listings = fetchedListings;
      transactions = allTx;
      packageInquiries = allInquiries;

      // Akumulasi Pendapatan Platform: (jumlah transaksi COMPLETED * Rp3.000) + total priceValue dari PackageInquiry
      const completedCount = allTx.filter((t) => t.status === "COMPLETED").length;
      const platformFeeTotal = completedCount * 3000;
      const inquiryPackageTotal = allInquiries.reduce((acc, curr) => acc + curr.priceValue, 0);
      const totalRevenue = platformFeeTotal + inquiryPackageTotal;

      stats = {
        totalUsers,
        totalListings,
        availableListings,
        soldListings,
        totalTransactions,
        completedTransactions,
        scheduledTransactions,
        platformFeeTotal,
        inquiryPackageTotal,
        totalRevenue,
      };
    } catch (dbError) {
      console.error("Error fetching admin dashboard data:", dbError);
    }
  }

  return (
    <AdminDashboardClient
      isAuthenticated={isAuthenticated}
      stats={stats}
      users={users}
      listings={listings}
      transactions={transactions}
      packageInquiries={packageInquiries}
    />
  );
}
