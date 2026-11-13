const fs = require('fs');
const path = require('path');

const files = fs.readdirSync('lib').filter(f => f.endsWith('DirectoryData.ts'));
for (const file of files) {
  const content = fs.readFileSync(path.join('lib', file), 'utf8');
  const covers = content.match(/coverImage:\s*['"][^'"]+['"]/g) || [];
  const uniqueCovers = [...new Set(covers.map(c => c.replace(/coverImage:\s*['"]/, '').replace(/['"]/, '')))];
  console.log(file, 'places count:', covers.length, 'unique covers:', uniqueCovers);
}
