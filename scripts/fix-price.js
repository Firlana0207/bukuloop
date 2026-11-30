const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.packageInquiry.updateMany({
    where: { priceValue: 50007 },
    data: { priceValue: 5000 },
  });
  console.log("Updated records count:", result.count);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
