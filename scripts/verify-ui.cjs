// Compare the packaged sources with the ordered modules. No network or SDK needed.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const ui = path.resolve(__dirname, '../app/src/main/ui');
const root = process.argv[2] || path.resolve(__dirname, '../app/build/generated/navachinAssets');
const read = file => fs.readFileSync(file, 'utf8');
const order = read(path.join(ui, 'order.txt')).trim().split(/\r?\n/);
assert.equal(new Set(order).size, order.length, 'duplicate module');
const actions = new Set();
for (const name of ['app.js', 'style.css']) {
  const sources = order.filter(file => file.endsWith(path.extname(name)));
  const bundle = sources.map(file => {
    const source = read(path.join(ui, file));
    assert(source.endsWith('\n'), file);
    if (file.endsWith('.js')) new vm.Script("'use strict';\n" + source, {filename: file});
    if (file.endsWith('Actions.js')) {
      for (const [, id] of source.matchAll(/\bcase\s+'([^']+)'\s*:/g)) {
        assert(!actions.has(id), 'duplicate action ' + id);
        actions.add(id);
      }
    }
    return source;
  }).join('');
  assert(read(path.join(root, name)) === bundle, name + ' differs from source');
  if (name === 'app.js') new vm.Script(bundle, {filename: name});
  console.log(name, sources.length, 'sources verified');
}
for (const action of ['prefPage', 'phoneMusic', 'qItem', 'fullPlayer', 'search']) assert(actions.has(action), action);
console.log(actions.size, 'unique actions');
