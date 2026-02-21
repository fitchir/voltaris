const prisma = require("./prisma");

async function main() {
  const types = ["ELECTRICITE", "GAZ", "EAU"];
  for (const name of types) {
    await prisma.energyType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log("Seed OK");
}

main()
  .catch(console.error)
  .finally(async () => prisma.$disconnect());

