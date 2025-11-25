const prisma = require('../lib/prisma');
const bcrypt = require('bcrypt');

// Check phone exists
async function isPhoneTaken(phone) {
  return prisma.customer.findUnique({ where: { phone } });
}

// Check email exists
async function isEmailTaken(email) {
  if (!email) return null;
  return prisma.customer.findUnique({ where: { email } });
}

// Create customer
async function createCustomer({ name, email, phone, password, initialBalance }) {
  const rounds = Number(process.env.BCRYPT_ROUNDS || 10);

  const plainPassword = password || Math.random().toString(36).slice(-8);
  const hashed = await bcrypt.hash(plainPassword, rounds);

  const customer = await prisma.customer.create({
    data: {
      name,
      email,
      phone,
      passwordHash: hashed,
      role: "CUSTOMER",
      status: "ACTIVE",
      walletBalance: initialBalance || 0,
      kycStatus: "PENDING"
    }
  });

  return { customer, plainPassword };
}

// Audit log
async function auditAction({ actorId, action, objectId, meta }) {
  return prisma.auditLog.create({
    data: { actorId, action, objectId, meta }
  });
}

module.exports = {
  isPhoneTaken,
  isEmailTaken,
  createCustomer,
  auditAction
};
