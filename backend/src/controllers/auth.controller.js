const prisma = require("../prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { registerSchema, loginSchema } = require("../validators/auth.schema");

const err = (res, code, msg) => res.status(code).json({ error: msg });

async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return err(res, 400, "Données invalides");

  const { email, password } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return err(res, 409, "Email déjà utilisé");

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { email, passwordHash } });

  return res.status(201).json({ message: "Compte créé" });
}

async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return err(res, 400, "Données invalides");

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) return err(res, 401, "Identifiants invalides");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return err(res, 401, "Identifiants invalides");

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "2h" });
  return res.json({ token });
}

module.exports = { register, login };
