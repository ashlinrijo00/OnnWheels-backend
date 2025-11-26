// controllers/admin.controller.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const prisma = require('../lib/prisma');
const adminService = require('../services/admin.service');
const customerService = require('../services/customer.service');
const { Prisma } = require('@prisma/client');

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
    if (!admin) return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, admin.password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: admin.id, role: admin.role, email: admin.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      token,
      expiresIn: JWT_EXPIRES_IN,
      admin: { id: admin.id, name: admin.name, email: admin.email }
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
    // Debug log: show body + files received
    console.log('admin.createCustomer payload:', {
      body: req.body,
      files: Object.keys(req.files || {}).reduce((acc, k) => {
        acc[k] = (req.files[k] || []).map(f => ({ originalname: f.originalname, path: f.path, filename: f.filename, size: f.size }));
        return acc;
      }, {})
    });

    // Support both JSON body and multipart/form-data (files in req.files)
    const {
      name,
      email,
      phone,
      password,
      initialBalance,
      dob,
      address,
      idNumber,
      docType,
      totalRides,
      matchScore
    } = req.body || {};

    // Determine uploaded file paths (if any)
    let profileImage = null;
    let documentImage = null;
    if (req.files) {
      if (req.files.profileImage && req.files.profileImage[0]) {
        profileImage = req.files.profileImage[0].path || req.files.profileImage[0].filename;
      }
      if (req.files.documentImage && req.files.documentImage[0]) {
        documentImage = req.files.documentImage[0].path || req.files.documentImage[0].filename;
      }
      // fallback to body fields if no uploaded file
      if (!profileImage && req.body.profileImage) profileImage = req.body.profileImage;
      if (!documentImage && req.body.documentImage) documentImage = req.body.documentImage;
    } else {
      profileImage = req.body.profileImage || null;
      documentImage = req.body.documentImage || null;
    }

    if (!phone) return res.status(400).json({ error: "Phone is required" });

    try {
      const { customer, plainPassword } = await customerService.createCustomer({
        name,
        email,
        phone,
        password,
        initialBalance: Number(initialBalance || 0),
        dob,
        address,
        idNumber,
        docType,
        profileImage,
        documentImage,
        totalRides: Number(totalRides || 0),
        matchScore: Number(matchScore || 0),
        actorId: req.user?.id || null
      });

      const walletBalance = customer.walletBalance?.toString ? customer.walletBalance.toString() : customer.walletBalance;

      return res.status(201).json({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        walletBalance,
        tempPassword: plainPassword // remove in production
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const target = err.meta && err.meta.target ? err.meta.target.join(', ') : 'unique field';
        return res.status(409).json({ error: `${target} already exists` });
      }
      throw err;
    }
  } catch (err) {
    console.error("admin.createCustomer error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
}

// ---------------------------
// LIST CUSTOMERS
// ---------------------------
async function listCustomers(req, res) {
  try {
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        dob: true,
        address: true,
        idNumber: true,
        docType: true,
        profileImage: true,
        documentImage: true,
        kycStatus: true,
        walletBalance: true,
        totalRides: true,
        matchScore: true,
        status: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { createdAt: "desc" }
    });

    // convert Decimal -> string for JSON safety
    const data = customers.map(c => ({
      ...c,
      walletBalance: c.walletBalance?.toString ? c.walletBalance.toString() : c.walletBalance
    }));

    return res.json({ data });
  } catch (err) {
    console.error("admin.listCustomers error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

// ---------------------------
// SUSPEND CUSTOMER
// ---------------------------
async function suspendCustomer(req, res) {
  try {
    const { id } = req.params;
    const reason = req.body?.reason || null;

    try {
      const updated = await customerService.suspendCustomer({
        id,
        actorId: req.user?.id || null,
        reason
      });

      return res.json({ ok: true, customer: updated });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ error: "Customer not found" });
      }
      throw err;
    }
  } catch (err) {
    console.error("suspendCustomer error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

// ---------------------------
// UPDATE CUSTOMER KYC
// ---------------------------
async function updateCustomerKYC(req, res) {
  try {
    const { id } = req.params;
    const { kycStatus } = req.body;
    if (!kycStatus) return res.status(400).json({ error: "kycStatus required" });

    try {
      const updated = await customerService.updateCustomerKYC({
        id,
        kycStatus,
        actorId: req.user?.id || null,
        meta: req.body.meta || null
      });

      return res.json({ ok: true, customer: updated });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ error: "Customer not found" });
      }
      throw err;
    }
  } catch (err) {
    console.error("updateCustomerKYC error:", err);
    res.status(500).json({ error: "Server error" });
  }
}

module.exports = {
  login,
  createCustomer,
  listCustomers,
  suspendCustomer,
  updateCustomerKYC
};
