// services/customer.service.js
const prisma = require('../lib/prisma');
const bcrypt = require('bcrypt');
const { Prisma } = require('@prisma/client');

async function isPhoneTaken(phone) {
  if (!phone) return false;
  const found = await prisma.customer.findUnique({ where: { phone } });
  return Boolean(found);
}

async function isEmailTaken(email) {
  if (!email) return false;
  const found = await prisma.customer.findUnique({ where: { email } });
  return Boolean(found);
}

/**
 * Create customer and audit in a single transaction.
 * Accepts the new KYC/profile fields.
 * Returns { customer, plainPassword }.
 */
async function createCustomer({
  name,
  email,
  phone,
  password,
  initialBalance = 0,
  dob,
  address,
  idNumber,
  docType,
  profileImage,
  documentImage,
  totalRides = 0,
  matchScore = 0,
  actorId = null
}) {
  const rounds = Number(process.env.BCRYPT_ROUNDS || 10);
  const plainPassword = password || Math.random().toString(36).slice(-8);
  const hashed = await bcrypt.hash(plainPassword, rounds);

  const walletVal = String(initialBalance || 0);

  const result = await prisma.$transaction(async (tx) => {
    const customer = await tx.customer.create({
      data: {
        name,
        email: email || null,
        phone,
        passwordHash: hashed,
        walletBalance: walletVal,
        kycStatus: "PENDING",
        status: "ACTIVE",
        dob: dob ? new Date(dob) : null,
        address: address || null,
        idNumber: idNumber || null,
        docType: docType || null,
        profileImage: profileImage || null,
        documentImage: documentImage || null,
        totalRides: Number(totalRides || 0),
        matchScore: Number(matchScore || 0)
      }
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "CREATE_CUSTOMER",
        objectId: customer.id,
        meta: { phone, email }
      }
    });

    return customer;
  });

  return { customer: result, plainPassword };
}

/**
 * Suspend a customer (status + kycStatus) and create audit log.
 */
async function suspendCustomer({ id, actorId = null, reason = null }) {
  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.customer.update({
      where: { id },
      data: { status: "SUSPENDED", kycStatus: "SUSPENDED" }
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "SUSPEND_CUSTOMER",
        objectId: id,
        meta: { reason }
      }
    });

    return updated;
  });

  return result;
}

/**
 * Update customer's KYC status and audit
 */
async function updateCustomerKYC({ id, kycStatus, actorId = null, meta = null }) {
  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.customer.update({
      where: { id },
      data: { kycStatus }
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "UPDATE_CUSTOMER_KYC",
        objectId: id,
        meta: { kycStatus, ...meta }
      }
    });

    return updated;
  });

  return result;
}

module.exports = {
  isPhoneTaken,
  isEmailTaken,
  createCustomer,
  suspendCustomer,
  updateCustomerKYC
};
