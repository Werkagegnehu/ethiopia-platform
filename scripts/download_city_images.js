const fs = require('fs');
const https = require('https');
const path = require('path');

const outputDir = path.join(__dirname, '..', 'public', 'images', 'cities');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const cityImages = [
  {
    slug: 'addis-ababa',
    name: 'Addis Ababa',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Meskel_Square%2C_Addis_Ababa.jpg/1280px-Meskel_Square%2C_Addis_Ababa.jpg'
  },
  {
    slug: 'lalibela',
    name: 'Lalibela',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Bete_Giyorgis_01.jpg/1280px-Bete_Giyorgis_01.jpg'
  },
  {
    slug: 'bahir-dar',
    name: 'Bahir Dar',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Blue_Nile_Bahir_Dar.jpg/1280px-Blue_Nile_Bahir_Dar.jpg'
  },
  {
    slug: 'hawassa',
    name: 'Hawassa',
    url: 'https://upload.wikimedia.org/wikipedia/commons/d/dd/Awassa%2C_2016.png'
  },
  {
    slug: 'jimma',
    name: 'Jimma',
    url: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Abbajifar_palace_from_Jimma-september_2022.jpg'
  },
  {
    slug: 'arba-minch',
    name: 'Arba Minch',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Monument_in_Arba_Minch.jpg/1280px-Monument_in_Arba_Minch.jpg'
  },
  {
    slug: 'harar',
    name: 'Harar',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/City_Gate%2C_Harar_Jugol_%2814464345823%29.jpg'
  },
  {
    slug: 'bishoftu',
    name: 'Bishoftu',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Lac_Babogaya_at_dawn_Bishoftu_122017.jpg/1280px-Lac_Babogaya_at_dawn_Bishoftu_122017.jpg'
  },
  {
    slug: 'adama',
    name: 'Adama',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/AdamaHotels.jpg/1280px-AdamaHotels.jpg'
  },
  {
    slug: 'dire-dawa',
    name: 'Dire Dawa',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Dire_Dawa_Station_%28cropped%29.jpg/1280px-Dire_Dawa_Station_%28cropped%29.jpg'
  },
  {
    slug: 'mekelle',
    name: 'Mekelle',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/ET_Mekele_asv2018-01_img19_pano_from_Choma_%28cropped%29.jpg/1280px-ET_Mekele_asv2018-01_img19_pano_from_Choma_%28cropped%29.jpg'
  },
  {
    slug: 'gondar',
    name: 'Gondar',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Fasilides_Palace_01.jpg/1280px-Fasilides_Palace_01.jpg'
  },
  {
    slug: 'dessie',
    name: 'Dessie',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Dessie_TosssaView.JPG/1280px-Dessie_TosssaView.JPG'
  },
  {
    slug: 'shashamane',
    name: 'Shashamane',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Shashemene.jpg/1280px-Shashemene.jpg'
  },
  {
    slug: 'dilla',
    name: 'Dilla',
    url: 'https://upload.wikimedia.org/wikipedia/commons/4/4b/Dilla_University.jpg'
  },
  {
    slug: 'wolaita-sodo',
    name: 'Wolaita Sodo',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Wolayta_Sodo_Tona_Roundabout.jpg'
  },
  {
    slug: 'nekemte',
    name: 'Nekemte',
    url: 'https://upload.wikimedia.org/wikipedia/commons/7/7d/Nekemte_city.jpg'
  },
  {
    slug: 'jijiga',
    name: 'Jijiga',
    url: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Jijiga.jpg'
  },
  {
    slug: 'debre-markos',
    name: 'Debre Markos',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/DebreMarkos3.jpg/1280px-DebreMarkos3.jpg'
  },
  {
    slug: 'debre-birhan',
    name: 'Debre Birhan',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Debre_Birham_%283%29.jpg/1280px-Debre_Birham_%283%29.jpg'
  },
  {
    slug: 'assosa',
    name: 'Assosa',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Asosa%2C_Ethiopia_-_panoramio.jpg/1280px-Asosa%2C_Ethiopia_-_panoramio.jpg'
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Referer': 'https://en.wikipedia.org/'
      }
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        fs.unlink(dest, () => {});
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(dest));
      });
    });
    req.on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  for (const item of cityImages) {
    const ext = item.url.includes('.png') ? '.png' : '.jpg';
    const dest = path.join(outputDir, `${item.slug}${ext}`);
    
    // Check if valid file already exists (> 5000 bytes)
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
      console.log(`[EXISTS] ${item.name} -> ${item.slug}${ext} (${fs.statSync(dest).size} bytes)`);
      continue;
    }

    let success = false;
    let attempts = 0;
    while (!success && attempts < 5) {
      attempts++;
      try {
        await sleep(1500); // Respect Wikimedia rate limit
        await download(item.url, dest);
        const sz = fs.statSync(dest).size;
        if (sz > 2000) {
          console.log(`[DOWNLOADED] ${item.name} -> ${item.slug}${ext} (${sz} bytes)`);
          success = true;
        } else {
          console.warn(`[RETRY] File too small for ${item.name}: ${sz} bytes`);
          fs.unlinkSync(dest);
          await sleep(3000);
        }
      } catch (err) {
        console.warn(`[ATTEMPT ${attempts}] Error downloading ${item.name}: ${err.message}`);
        await sleep(3500);
      }
    }

    if (!success) {
      console.error(`[FAILED] Could not download image for ${item.name}`);
    }
  }

  console.log('\n--- Final verification of files in public/images/cities ---');
  const files = fs.readdirSync(outputDir);
  for (const f of files) {
    const s = fs.statSync(path.join(outputDir, f));
    console.log(`  ${f}: ${s.size} bytes`);
  }
}

run();
