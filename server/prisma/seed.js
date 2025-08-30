
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const cat1 = await prisma.category.upsert({
    where: { name: 'Home Decor' },
    update: {},
    create: { name: 'Home Decor' },
  });
  const cat2 = await prisma.category.upsert({
    where: { name: 'Art & Craft' },
    update: {},
    create: { name: 'Art & Craft' },
  });

  const p1 = await prisma.product.create({
    data: {
      title: 'Handmade Resin Coaster Set',
      description: 'Premium glossy resin coasters, set of 4.',
      price: 129900, // in paise => ₹1299.00
      images: JSON.stringify(['/static/sample/coaster1.jpg']),
      stock: 25,
      categoryId: cat2.id,
      rating: 4.6,
    }
  });
  const p2 = await prisma.product.create({
    data: {
      title: 'Leafy Wall Art',
      description: 'Nature-inspired wall art for living rooms.',
      price: 259900,
      images: JSON.stringify(['/static/sample/art1.jpg']),
      stock: 10,
      categoryId: cat1.id,
      rating: 4.3,
    }
  });

  await prisma.coupon.create({
    data: { code: 'WELCOME10', type: 'percent', value: 10, active: true, minAmount: 100000 }
  });

  console.log('Seeded sample data.');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
