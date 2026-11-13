const { MongoClient } = require('mongodb');
const { SAMPLE_BUSINESSES } = require('../lib/sampleData.ts');

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/around-ethiopia';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('around-ethiopia');
    const col = db.collection('businesses');

    console.log(`Connected to MongoDB. Syncing ${SAMPLE_BUSINESSES.length} businesses...`);

    let inserted = 0;
    let updated = 0;

    for (const biz of SAMPLE_BUSINESSES) {
      const now = new Date();
      const doc = {
        name: biz.name,
        slug: biz.slug,
        categoryId: biz.category.id,
        categoryName: biz.category.name,
        cityId: biz.citySlug ? `city-${biz.citySlug}` : undefined,
        cityName: biz.location.city,
        region: biz.location.region,
        address: biz.location.address,
        lat: biz.location.coordinates?.latitude,
        lng: biz.location.coordinates?.longitude,
        phone: biz.phone,
        email: biz.email,
        website: biz.website,
        description: biz.description,
        shortDescription: biz.shortDescription,
        coverImage: biz.coverImage,
        images: biz.images,
        services: biz.services || [],
        facilities: biz.facilities || [],
        prices: (biz.prices || []).map(p => ({
          amount: p.amount,
          currency: p.currency,
          unit: p.unit,
          source: p.source || 'Verified Source',
          lastUpdated: now,
          isVerified: p.isVerified,
        })),
        priceIndicator: biz.priceIndicator,
        rating: biz.rating,
        reviewCount: biz.reviewCount || 0,
        viewCount: 100,
        favoriteCount: 15,
        status: 'verified',
        verificationStatus: 'verified',
        isFeatured: Boolean(biz.isFeatured),
        isActive: true,
        sourceName: biz.sourceName || 'Verified Official Source',
        sourceUrl: biz.sourceUrl || biz.website,
        googleMapsUrl: biz.googleMapsUrl,
        updatedAt: now,
      };

      const res = await col.updateOne(
        { slug: biz.slug },
        {
          $set: doc,
          $setOnInsert: {
            ownerId: 'system-seed',
            createdAt: now,
          }
        },
        { upsert: true }
      );

      if (res.upsertedCount > 0) inserted++;
      else if (res.modifiedCount > 0) updated++;
    }

    console.log(`Sync complete! Inserted: ${inserted}, Updated: ${updated}, Total in DB: ${await col.countDocuments()}`);
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await client.close();
  }
}

seed();
