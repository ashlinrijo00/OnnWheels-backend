// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database (Admin)...');

    const adminEmail = 'admin@onnwheels.com';

    // check for existing admin (uses the Admin model -> prisma.admin)
    const existing = await prisma.admin.findUnique({
        where: { email: adminEmail },
    });

    if (existing) {
        console.log('✔ Admin already exists, skipping:', adminEmail);
        return;
    }

    const hashedPassword = await bcrypt.hash('12345678', 10);

    const created = await prisma.admin.create({
        data: {
            name: 'Super Admin',
            email: adminEmail,
            password: hashedPassword,
            // role defaults to 'ADMIN' per your schema, no need to set explicitly
        },
    });

    console.log('✔ Admin created:', created.email, 'id:', created.id);
}

main()
    .then(() => prisma.$disconnect())
    .catch((err) => {
        console.error(err);
        prisma.$disconnect();
        process.exit(1);
    });
