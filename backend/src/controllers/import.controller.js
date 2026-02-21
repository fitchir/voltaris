const prisma = require("../prisma");
const { parse } = require("csv-parse/sync");
const { createConsumptionSchema } = require("../validators/consumption.schema");

async function importCsv(req, res) {
  const userId = req.user.id;

  if (!req.file) return res.status(400).json({ error: "Fichier manquant" });
  if (req.file.size > 1_000_000) return res.status(413).json({ error: "Fichier trop volumineux" });

  // UTF-8 pour éviter les caractères cassés
  const text = req.file.buffer.toString("utf-8");

  let records;
  try {
    records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch {
    return res.status(400).json({ error: "CSV invalide" });
  }

  let inserted = 0;
  const errors = [];

  for (let i = 0; i < records.length; i++) {
    const r = records[i];

    // Format attendu: date,type,quantite,unite,cout,note
    const payload = {
      dateTime: r.date,
      energyType: r.type,
      quantity: Number(r.quantite),
      unit: r.unite,
      cost: r.cout === "" || r.cout == null ? undefined : Number(r.cout),
      note: r.note === "" || r.note == null ? undefined : String(r.note),
    };

    const parsedLine = createConsumptionSchema.safeParse(payload);
    if (!parsedLine.success) {
      errors.push({ line: i + 2, error: "Validation échouée" });
      continue;
    }

    const type = await prisma.energyType.findUnique({ where: { name: parsedLine.data.energyType } });
    if (!type) {
      errors.push({ line: i + 2, error: "Type énergie invalide" });
      continue;
    }

    await prisma.consumption.create({
      data: {
        dateTime: new Date(parsedLine.data.dateTime),
        quantity: parsedLine.data.quantity,
        unit: parsedLine.data.unit,
        cost: parsedLine.data.cost ?? null,
        note: parsedLine.data.note ?? null,
        userId,
        energyTypeId: type.id,
      },
    });

    inserted++;
  }

  return res.json({ inserted, rejected: errors.length, errors });
}

module.exports = { importCsv };
