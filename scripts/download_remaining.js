const fs = require('fs');
const https = require('https');
const path = require('path');

const targetDir = path.join(__dirname, '..', 'public', 'images', 'cities');

const remaining = [
  {
    slug: 'gondar',
    file: 'gondar.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Fasilides_Palace_01.jpg/1280px-Fasilides_Palace_01.jpg'
  },
  {
    slug: 'shashamane',
    file: 'shashamane.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Shashemene.jpg/1280px-Shashemene.jpg'
  },
  {
    slug: 'wolaita-sodo',
    file: 'wolaita-sodo.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Wolayta_Sodo_Tona_Roundabout.jpg'
  },
  {
    slug: 'debre-birhan',
    file: 'debre-birhan.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Debre_Birham_%283%29.jpg/1280px-Debre_Birham_%283%29.jpg'
  },
  {
    slug: 'assosa',
    file: 'assosa.jpg',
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
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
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
        file.close(() => resolve());
      });
    });
    req.on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  for (const it of remaining) {
    const dest = path.join(targetDir, it.file);
    let done = false;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        console.log(`[FETCHING] ${it.slug} (Attempt ${attempt})...`);
        await sleep(3500); // 3.5s pause to avoid 429
        await download(it.url, dest);
        const sz = fs.statSync(dest).size;
        if (sz > 5000) {
          console.log(`[OK] ${it.slug}: ${sz} bytes`);
          done = true;
          break;
        } else {
          console.log(`[RETRY] ${it.slug}: response too small (${sz} bytes)`);
          fs.unlinkSync(dest);
          await sleep(5000);
        }
      } catch (err) {
        console.log(`[ERR] ${it.slug}: ${err.message}`);
        await sleep(5000);
      }
    }
    if (!done) {
      console.error(`[FAILED] ${it.slug}`);
    }
  }

  console.log('\n--- Final directory contents ---');
  const files = fs.readdirSync(targetDir);
  console.log(`Total files: ${files.length}`);
  for (const f of files) {
    const s = fs.statSync(path.join(targetDir, f));
    console.log(`  ${f}: ${s.size} bytes`);
  }
}

run();
