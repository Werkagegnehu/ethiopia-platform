const https = require('https');

const files = [
  'File:Injera and doro wat.jpg',
  'File:Ethiopian wat.jpg',
  'File:Kitfo, gomen and aybe.jpg',
  'File:Kitfo.jpg',
  'File:Tibs and Injera.jpg',
  'File:Mutton tibs and injera.jpg',
  'File:Taita and shiro.jpg',
  'File:Shiro wet.jpg',
  'File:Misir Wot and Gomen Besiga - Abyssinia, Brighton.jpg',
  'File:Ayib and gomen.jpg',
  'File:Chipchipsa Ethiopian dish 2014.jpg',
  'File:Firfir.JPG',
  'File:Ga\'at food.jpg',
  'File:Ethiopian Sambusa.jpg',
  'File:ASC Leiden - Dabo kolo - "Elsa kolo Yegbes Kolo Belewez" - A bowl of bread chunks with packaging, Leiden 2022 (cropped).jpg',
  'File:Beyaynetu.JPG',
  'File:Eating Traditional Tihlo, Ethiopia.jpg',
  'File:Ambasha.jpg',
  'File:Kocho (flat bread) made from the false banana with sauces (29029519772).jpg',
  'File:Gored gored plate, July 2019.jpg',
  'File:Ethiopian coffee ceremony.jpg',
  'File:Tej, Honey Wine, Ethiopia (13796990915).jpg',
  'File:Lalibella-Tella.jpg',
  'File:Berz is the less-alcoholic version of tej..jpg',
  'File:Fried fish served with vegetables and bread on a Lake Tana island..jpg',
  'File:Injera from ivory teff.jpg'
];

const titlesParam = files.join('|');
const url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(titlesParam) + '&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json';

https.get(url, { headers: { 'User-Agent': 'EthiopiaPlatform/1.0 (contact@ethiopia-platform.org)' } }, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    try {
      const j = JSON.parse(d);
      const results = {};
      for (const id in j.query.pages) {
        const p = j.query.pages[id];
        if (p.imageinfo && p.imageinfo[0]) {
          results[p.title] = p.imageinfo[0].thumburl || p.imageinfo[0].url;
        } else {
          results[p.title] = null;
        }
      }
      console.log(JSON.stringify(results, null, 2));
    } catch (e) {
      console.error(e.message);
    }
  });
}).on('error', err => console.error(err));
