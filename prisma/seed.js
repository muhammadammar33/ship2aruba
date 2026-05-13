const { PrismaClient, PackageStatus, Role } = require("@prisma/client");
const { createHash } = require("crypto");

const prisma = new PrismaClient();

async function main() {
  await prisma.statusHistory.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.package.deleteMany();
  await prisma.shipRequest.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      id: "admin-1",
      name: "Ammar Admin",
      email: "admin@ship2aruba.com",
      password: hashPassword("Admin@123"),
      role: Role.ADMIN,
    },
  });

  const client = await prisma.user.create({
    data: {
      id: "client-1",
      name: "Mila Croes",
      email: "client@ship2aruba.com",
      password: hashPassword("Client@123"),
      role: Role.CLIENT,
    },
  });

  await prisma.package.create({
    data: {
      id: "pkg-1001",
      trackingNumber: "S2A-7831-AR",
      clientId: client.id,
      contents: "Sneakers and phone accessories",
      weight: "4.8 lb",
      dimensions: "16 x 12 x 8 in",
      arrivedAt: new Date("2026-05-10T09:15:00.000Z"),
      status: PackageStatus.READY_FOR_INVOICE,
      history: {
        create: [
          { label: `Package uploaded by ${admin.name}` },
          { label: `Assigned to ${client.name}` },
        ],
      },
    },
  });
}

function hashPassword(password) {
  return createHash("sha256").update(password).digest("hex");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
