// Mirror bundleUi for source tests without requiring Gradle or an Android SDK.
const fs = require('node:fs');
const path = require('node:path');
module.exports = name => {
  if (process.env.NAVA_ASSETS) return fs.readFileSync(path.join(process.env.NAVA_ASSETS, name), 'utf8');
  const dir = path.join(__dirname, '../app/src/main/ui');
  const read = file => fs.readFileSync(path.join(dir, file), 'utf8');
  return read('order.txt').trim().split(/\r?\n/)
    .filter(file => file.endsWith(path.extname(name))).map(read).join('');
};
