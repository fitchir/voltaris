const prisma = require("../prisma");

async function compare(req, res) {
  const userId = req.user.id;
  const { fromA, toA, fromB, toB, energyType } = req.query;

  if (!fromA || !toA || !fromB || !toB) {
    return res.status(400).json({ error: "Périodes incomplètes" });
  }

  let energyTypeId;
  if (energyType) {
    const type = await prisma.energyType.findUnique({ where: { name: String(energyType) } });
    if (!type) return res.status(400).json({ error: "Type énergie invalide" });
    energyTypeId = type.id;
  }

  const baseWhere = { userId };
  if (energyTypeId) baseWhere.energyTypeId = energyTypeId;

  const [a, b] = await Promise.all([
    prisma.consumption.findMany({
      where: { ...baseWhere, dateTime: { gte: new Date(fromA), lte: new Date(toA) } },
    }),
    prisma.consumption.findMany({
      where: { ...baseWhere, dateTime: { gte: new Date(fromB), lte: new Date(toB) } },
    }),
  ]);

  const totalA = a.reduce((acc, r) => acc + r.quantity, 0);
  const totalB = b.reduce((acc, r) => acc + r.quantity, 0);

  // si totalA=0, éviter division par zéro
  const variationPercent = totalA === 0 ? null : ((totalB - totalA) / totalA) * 100;

  return res.json({ totalA, totalB, variationPercent });
}

module.exports = { compare };
