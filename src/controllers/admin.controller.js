const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const adminService = require('../services/admin.service');
const customerService = require('../services/customer.service');

const JWT_SECRET = process.env.JWT_SECRET || "onnwheels_super_secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

// ---------------------------
// ADMIN LOGIN
// ---------------------------
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Email & password required" });

    const admin = await adminService.findAdminByEmail(email);
    if (!admin)
      return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, admin.password);
    if (!ok)
      return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin.id, role: admin.role, email: admin.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      token,
      expiresIn: JWT_EXPIRES_IN,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (err) {
    console.error("admin.login error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

// ---------------------------
// CREATE CUSTOMER
// ---------------------------
async function createCustomer(req, res) {
  try {
    const { name, email, phone, password, initialBalance } = req.body;

    if (!phone)
      return res.status(400).json({ error: "Phone is required" });

    const phoneExists = await customerService.isPhoneTaken(phone);
    if (phoneExists)
      return res.status(409).json({ error: "Phone already exists" });

    if (email) {
      const emailExists = await customerService.isEmailTaken(email);
      if (emailExists)
        return res.status(409).json({ error: "Email already exists" });
    }

    const { customer, plainPassword } = await customerService.createCustomer({
      name,
      email,
      phone,
      password,
      initialBalance: Number(initialBalance || 0)
    });

    await customerService.auditAction({
      actorId: req.user.id,
      action: "CREATE_CUSTOMER",
      objectId: customer.id,
      meta: { phone, email }
    });

    return res.status(201).json({
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      walletBalance: customer.walletBalance,
      tempPassword: plainPassword  // remove in production
    });
  } catch (err) {
    console.error("admin.createCustomer error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

// ---------------------------
// LIST CUSTOMERS (Grid View)
// ---------------------------
async function listCustomers(req, res) {
  try {
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        kycStatus: true,
        walletBalance: true,
        status: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" }
    });

    return res.json({ data: customers });
  } catch (err) {
    console.error("admin.listCustomers error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

module.exports = {
  login,
  createCustomer,
  listCustomers
};
