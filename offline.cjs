const fs = require('fs'),
  esbuild = require('esbuild')
const root = __dirname + '/',
  read = (f) => fs.readFileSync(root + f, 'utf8')
let code = esbuild.buildSync({
  entryPoints: [root + 'src/main.js'],
  format: 'iife',
  bundle: true,
  write: false,
  target: 'es2020',
  minify: true,
  legalComments: 'none',
}).outputFiles[0].text
for (const name of ['light2007', 'shore2007']) {
  const rel = './photos/' + name + '.jpg'
  if (!code.includes(rel)) throw Error('Missing archive entry ' + rel)
  code = code.replaceAll(rel, 'data:image/jpeg;base64,' + fs.readFileSync(root + rel).toString('base64'))
}
const outer = read('index.html')
  .replace('<link rel="stylesheet" href="./style.css" />', () => '<style>' + read('style.css') + '</style>')
  .replace(
    '<script type="module" src="./src/main.js"></script>',
    () =>
      '<script>/*! Map data (geo layout) (c) OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright. Derived database in src/map-data.js, src/harbor-data.js, src/central-data.js and src/antique-data.js.\nThree.js r180\n' +
      read('vendor/THREE-LICENSE.txt') +
      '*/\n' +
      code.replace(/<\/script/gi, '<\\/script') +
      '</script>',
  )
fs.writeFileSync(root + '../ANAPA-WORLD.html', outer)
