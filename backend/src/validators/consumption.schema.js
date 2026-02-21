const { z } = require("zod");

const createConsumptionSchema = z.object({
  dateTime: z.string().min(1), // ISO string
  energyType: z.enum(["ELECTRICITE", "GAZ", "EAU"]),
  quantity: z.number().positive(),
  unit: z.string().min(1).max(20),
  cost: z.number().nonnegative().optional(),
  note: z.string().max(255).optional(),
});

module.exports = { createConsumptionSchema };
