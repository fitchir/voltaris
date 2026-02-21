const prisma = require("../prisma");
const { createConsumptionSchema } = require("../validators/consumption.schema");

function keyBy(date, groupBy) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  if (groupBy === "day") return `${y}-${m}-${day}`;
  if (groupBy === "month") return `${y}-${m}`;

  // week (ISO-like simple)
  const tmp = new Date(Date.UTC(y, d.getMonth(), d.getDate()));
  const weekday = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

async function listEnergyTypes(req, res) {
  const types = await prisma.energyType.findMany({ orderBy: { name: "asc" } });
  res.json(types);
}

async function createConsumption(req, res) {
  const parsed = createConsumptionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Données invalides" });

  const userId = req.user.id;
  const { dateTime, energyType, quantity, unit, cost, note } = parsed.data;

  const type = await prisma.energyType.findUnique({ where: { name: energyType } });
  if (!type) return res.status(400).json({ error: "Type énergie invalide" });

  const created = await prisma.consumption.create({
    data: {
      dateTime: new Date(dateTime),
      quantity,
      unit,
      cost: cost ?? null,
      note: note ?? null,
      userId,
      energyTypeId: type.id,
    },
  });

  res.status(201).json(created);
}

async function getConsumptions(req, res) {
  const userId = req.user.id;
  const { from, to, energyType, groupBy = "month" } = req.query;

  const where = { userId };

  if (from || to) {
    where.dateTime = {};
    if (from) where.dateTime.gte = new Date(from);
    if (to) where.dateTime.lte = new Date(to);
  }

  if (energyType) {
    const type = await prisma.energyType.findUnique({ where: { name: String(energyType) } });
    if (!type) return res.status(400).json({ error: "Type énergie invalide" });
    where.energyTypeId = type.id;
  }

  const rows = await prisma.consumption.findMany({
    where,
    orderBy: { dateTime: "asc" },
    include: { energyType: true },
  });

  const buckets = new Map();
  for (const r of rows) {
    const k = keyBy(r.dateTime, String(groupBy));
    buckets.set(k, (buckets.get(k) ?? 0) + r.quantity);
  }

  const aggregated = Array.from(buckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, totalQuantity]) => ({ label, totalQuantity }));

  const total = rows.reduce((acc, r) => acc + r.quantity, 0);
  const totalCost = rows.reduce((acc, r) => acc + (r.cost ?? 0), 0);

  res.json({ rows, aggregated, total, totalCost });
}

module.exports = { listEnergyTypes, createConsumption, getConsumptions };
