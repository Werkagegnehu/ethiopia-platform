const https = require('https');
const fs = require('fs');
const path = require('path');

// Target directory for place images
const PLACES_DIR = path.join(__dirname, '..', 'public', 'images', 'places');
if (!fs.existsSync(PLACES_DIR)) {
  fs.mkdirSync(PLACES_DIR, { recursive: true });
}

// User-Agent required by Wikimedia API
const USER_AGENT = 'EthiopiaPlatform/1.0 (contact@ethiopia-platform.org; automated photo resolver)';

function searchCommons(query) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' +
      encodeURIComponent(query) + '&srnamespace=6&srlimit=5&format=json';
    https.get(url, { headers: { 'User-Agent': USER_AGENT } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const j = JSON.parse(data);
          resolve(j.query && j.query.search ? j.query.search : []);
        } catch (e) {
          resolve([]);
        }
      });
    }).on('error', () => resolve([]));
  });
}

function getImageUrl(fileTitle) {
  return new Promise((resolve) => {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' +
      encodeURIComponent(fileTitle) + '&prop=imageinfo&iiprop=url&iiurlwidth=1280&format=json';
    https.get(url, { headers: { 'User-Agent': USER_AGENT } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const j = JSON.parse(data);
          for (const id in j.query.pages) {
            const p = j.query.pages[id];
            if (p.imageinfo && p.imageinfo[0]) {
              resolve(p.imageinfo[0].thumburl || p.imageinfo[0].url);
              return;
            }
          }
          resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        'Referer': 'https://commons.wikimedia.org/'
      }
    }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        fs.unlink(destPath, () => {});
        return reject(new Error('HTTP ' + res.statusCode));
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve());
      });
    });
    req.on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

module.exports = {
  searchCommons,
  getImageUrl,
  downloadFile,
  PLACES_DIR
};
