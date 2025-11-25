const prisma = require('../lib/prisma');
const bcrypt = require('bcrypt');

async function findAdminByEmail(email) {
  return prisma.admin.findUnique({ where: { email } });
}

module.exports = { findAdminByEmail };
