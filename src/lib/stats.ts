import { prisma } from "@/lib/prisma";

export interface CommunityStats {
  completedTransactionsCount: number;
  totalSavingsIdr: number;
  averageSavingsPercent: number;
  activeListingsCount: number;
  openWishlistsCount: number;
  verifiedStudentsCount: number;
  topCourseCodes: Array<{
    courseCode: string;
    courseName: string;
    demandScore: number;
    wishlistCount: number;
    listingCount: number;
  }>;
}

export async function getCommunityStats(): Promise<CommunityStats> {
  const [
    completedTransactions,
    activeListingsCount,
    openWishlistsCount,
    verifiedStudentsCount,
    wishlistGroups,
    listingGroups,
  ] = await Promise.all([
    prisma.transaction.findMany({
      where: { status: "COMPLETED" },
      select: {
        itemPrice: true,
        listing: {
          select: {
            originalPrice: true,
          },
        },
      },
    }),
    prisma.listing.count({
      where: { status: "AVAILABLE" },
    }),
    prisma.wishlistRequest.count({
      where: { status: "OPEN" },
    }),
    prisma.user.count({
      where: { isVerified: true },
    }),
    prisma.wishlistRequest.groupBy({
      by: ["courseCode", "courseName"],
      _count: { id: true },
    }),
    prisma.listing.groupBy({
      by: ["courseCode", "courseName"],
      _count: { id: true },
    }),
  ]);

  let totalSavingsIdr = 0;
  let totalOriginalCompleted = 0;

  for (const tx of completedTransactions) {
    const orig = tx.listing.originalPrice;
    const diff = Math.max(0, orig - tx.itemPrice);
    totalSavingsIdr += diff;
    totalOriginalCompleted += orig;
  }

  // Also include average savings across available catalog if no completed tx or to complement
  let averageSavingsPercent = 0;
  if (totalOriginalCompleted > 0) {
    averageSavingsPercent = Math.round(
      (totalSavingsIdr / totalOriginalCompleted) * 100
    );
  } else {
    const availableListings = await prisma.listing.findMany({
      where: { status: "AVAILABLE" },
      select: { price: true, originalPrice: true },
    });
    if (availableListings.length > 0) {
      const sumPct = availableListings.reduce((acc, item) => {
        if (item.originalPrice <= item.price) return acc;
        return acc + ((item.originalPrice - item.price) / item.originalPrice) * 100;
      }, 0);
      averageSavingsPercent = Math.round(sumPct / availableListings.length);
    }
  }

  const courseMap = new Map<
    string,
    {
      courseCode: string;
      courseName: string;
      wishlistCount: number;
      listingCount: number;
    }
  >();

  for (const w of wishlistGroups) {
    const existing = courseMap.get(w.courseCode);
    if (existing) {
      existing.wishlistCount += w._count.id;
    } else {
      courseMap.set(w.courseCode, {
        courseCode: w.courseCode,
        courseName: w.courseName,
        wishlistCount: w._count.id,
        listingCount: 0,
      });
    }
  }

  for (const l of listingGroups) {
    const existing = courseMap.get(l.courseCode);
    if (existing) {
      existing.listingCount += l._count.id;
    } else {
      courseMap.set(l.courseCode, {
        courseCode: l.courseCode,
        courseName: l.courseName,
        wishlistCount: 0,
        listingCount: l._count.id,
      });
    }
  }

  const topCourseCodes = Array.from(courseMap.values())
    .map((item) => ({
      ...item,
      // Weight wishlist requests higher because they explicitly indicate unmet demand
      demandScore: item.wishlistCount * 2 + item.listingCount,
    }))
    .sort((a, b) => b.demandScore - a.demandScore)
    .slice(0, 6);

  return {
    completedTransactionsCount: completedTransactions.length,
    totalSavingsIdr,
    averageSavingsPercent,
    activeListingsCount,
    openWishlistsCount,
    verifiedStudentsCount,
    topCourseCodes,
  };
}
