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
    totalPageViews: 0,
    uniqueVisitors: 0,
    conversionRate: 0,
  };

  let users: any[] = [];
  let listings: any[] = [];
  let transactions: any[] = [];
  let packageInquiries: any[] = [];
  let topPages: any[] = [];
  let dailyTraffic: any[] = [];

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
        totalPageViews,
        distinctVisitors,
        allPageViews,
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
        prisma.pageView.count(),
        prisma.pageView.findMany({
          select: { visitorId: true },
          distinct: ["visitorId"],
        }),
        prisma.pageView.findMany({
          select: { path: true, createdAt: true },
        }),
      ]);

      users = fetchedUsers;
      listings = fetchedListings;
      transactions = allTx;
      packageInquiries = allInquiries;

      const uniqueVisitors = distinctVisitors.length;
      const conversionRate = uniqueVisitors > 0 ? Number(((totalUsers / uniqueVisitors) * 100).toFixed(1)) : 0;

      // Akumulasi Pendapatan Platform
      const completedCount = allTx.filter((t) => t.status === "COMPLETED").length;
      const platformFeeTotal = completedCount * 3000;
      const inquiryPackageTotal = allInquiries.reduce((acc, curr) => acc + curr.priceValue, 0);
      const totalRevenue = platformFeeTotal + inquiryPackageTotal;

      // Top Pages
      const pathCounts: Record<string, number> = {};
      allPageViews.forEach((pv) => {
        const cleanPath = pv.path.split("?")[0];
        pathCounts[cleanPath] = (pathCounts[cleanPath] || 0) + 1;
      });

      topPages = Object.entries(pathCounts)
        .map(([path, count]) => {
          let label = path;
          if (path === "/") label = "Beranda";
          else if (path === "/catalog") label = "Katalog MK";
          else if (path === "/wishlist") label = "Barang Dicari";
          else if (path === "/paket-mitra") label = "Paket & Mitra";
          else if (path === "/cara-kerja") label = "Cara Kerja";
          else if (path.startsWith("/listings/")) label = "Detail Barang";
          else if (path.startsWith("/transactions")) label = "Transaksi";
          return { path, label, count };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Grafik Kunjungan 7 Hari Terakhir
      const now = new Date();
      const last7Days: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().split("T")[0]; // YYYY-MM-DD
        const dayName = d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
        last7Days[dateKey] = { label: dayName, count: 0 } as any;
      }

      allPageViews.forEach((pv) => {
        const dateKey = new Date(pv.createdAt).toISOString().split("T")[0];
        if (last7Days[dateKey]) {
          (last7Days[dateKey] as any).count += 1;
        }
      });

      dailyTraffic = Object.values(last7Days);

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
        totalPageViews,
        uniqueVisitors,
        conversionRate,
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
      topPages={topPages}
      dailyTraffic={dailyTraffic}
    />
  );
}
