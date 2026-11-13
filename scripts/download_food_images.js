const fs = require('fs');
const https = require('https');
const path = require('path');

const outputDir = path.join(__dirname, '..', 'public', 'images', 'food');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Verified Wikimedia Commons files for authentic Ethiopian cuisine
const items = [
  {
    id: 'doro-wat',
    name: 'Doro Wat',
    wikiFile: 'File:Injera and doro wat.jpg'
  },
  {
    id: 'siga-wat',
    name: 'Siga Wat',
    wikiFile: 'File:Ethiopian wat.jpg'
  },
  {
    id: 'kitfo',
    name: 'Kitfo',
    wikiFile: 'File:Kitfo, Ayib and Injera.jpg'
  },
  {
    id: 'tibs',
    name: 'Tibs',
    wikiFile: 'File:Siga Tibs.jpg'
  },
  {
    id: 'shiro',
    name: 'Shiro Tegabino',
    wikiFile: 'File:Shiro wet.jpg'
  },
  {
    id: 'misir-wat',
    name: 'Misir Wat',
    wikiFile: 'File:Misir Wat in Pot.jpg'
  },
  {
    id: 'gomen',
    name: 'Gomen',
    wikiFile: 'File:Ayib and gomen.jpg'
  },
  {
    id: 'chechebsa',
    name: 'Chechebsa',
    wikiFile: 'File:Chipchipsa Ethiopian dish 2014.jpg'
  },
  {
    id: 'firfir',
    name: 'Firfir',
    wikiFile: 'File:Firfir.JPG'
  },
  {
    id: 'genfo',
    name: 'Genfo',
    wikiFile: "File:Ga'at food.jpg"
  },
  {
    id: 'ful-medames',
    name: 'Ful Medames',
    wikiFile: 'File:Ful Medames.JPG'
  },
  {
    id: 'sambusa',
    name: 'Sambusa',
    wikiFile: 'File:Ethiopian Sambusa.jpg'
  },
  {
    id: 'kolo',
    name: 'Kolo',
    wikiFile: 'File:ASC Leiden - Dabo kolo - "Elsa kolo Yegbes Kolo Belewez" - A bowl of bread chunks with packaging, Leiden 2022 (cropped).jpg'
  },
  {
    id: 'beyaynetu',
    name: 'Beyaynetu',
    wikiFile: 'File:Beyaynetu.JPG'
  },
  {
    id: 'gored-gored',
    name: 'Gored Gored',
    wikiFile: 'File:Gored gored plate, July 2019.jpg'
  },
  {
    id: 'ambasha',
    name: 'Ambasha',
    wikiFile: 'File:Ambasha.jpg'
  },
  {
    id: 'injera',
    name: 'Injera',
    wikiFile: 'File:Injera from ivory teff.jpg'
  },
  {
    id: 'buna',
    name: 'Buna (Coffee Ceremony)',
    wikiFile: 'File:Ethiopian coffee ceremony.jpg'
  },
  {
    id: 'tej',
    name: 'Tej',
    wikiFile: 'File:Tej, Honey Wine, Ethiopia (13796990915).jpg'
  },
  {
    id: 'tella',
    name: 'Tella',
    wikiFile: 'File:Lalibella-Tella.jpg'
  },
  {
    id: 'berz',
    name: 'Berz',
    wikiFile: 'File:Berz is the less-alcoholic version of tej..jpg'
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchImageUrl(wikiTitle) {
  return new Promise((resolve, reject) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(wikiTitle) + '&prop=imageinfo&iiprop=url&iiurlwidth=1200&format=json';
    https.get(url, { headers: { 'User-Agent': 'EthiopiaPlatform/1.0 (contact@ethiopia-platform.org)' } }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const j = JSON.parse(d);
          for (const id in j.query.pages) {
            const p = j.query.pages[id];
            if (p.imageinfo && p.imageinfo[0]) {
              return resolve(p.imageinfo[0].thumburl || p.imageinfo[0].url);
            }
          }
          resolve(null);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Referer': 'https://commons.wikimedia.org/'
      }
    }, res => {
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
    req.on('error', err => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  console.log('Fetching & downloading Ethiopian food images...');
  for (const item of items) {
    const dest = path.join(outputDir, `${item.id}.jpg`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
      console.log(`[EXISTS] ${item.name} -> ${item.id}.jpg (${fs.statSync(dest).size} bytes)`);
      continue;
    }

    try {
      await sleep(1000);
      const imgUrl = await fetchImageUrl(item.wikiFile);
      if (!imgUrl) {
        console.error(`[NOT FOUND] No URL for ${item.wikiFile}`);
        continue;
      }
      await sleep(1000);
      await download(imgUrl, dest);
      const sz = fs.statSync(dest).size;
      console.log(`[DOWNLOADED] ${item.name} (${item.wikiFile}) -> ${item.id}.jpg (${sz} bytes)`);
    } catch (err) {
      console.error(`[ERROR] ${item.name}: ${err.message}`);
    }
  }

  console.log('\n--- Result in public/images/food ---');
  const files = fs.readdirSync(outputDir);
  for (const f of files) {
    const s = fs.statSync(path.join(outputDir, f));
    console.log(`  ${f}: ${s.size} bytes`);
  }
}

run();
