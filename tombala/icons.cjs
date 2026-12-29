const fs = require('node:fs');
const names =
  'volume-2 volume-x maximize minimize circle-help arrow-right arrow-left mail lock-keyhole users trophy ticket gamepad-2 sparkles log-out qr-code settings-2 history play pause refresh-cw x check circle-check hash timer search download copy mouse-pointer-click send radio shield-check party-popper chevron-right gift crown medal star list-ordered'.split(
    ' ',
  );
const icons = names.map((name) => {
  const body = fs
    .readFileSync('node_modules/lucide-static/icons/' + name + '.svg', 'utf8')
    .split(/<svg[^>]*>/)[1]
    .split('</svg>')[0];
  return '<symbol id="' + name + '" viewBox="0 0 24 24">' + body + '</symbol>';
});
fs.writeFileSync(
  'public/icons.svg',
  '<svg xmlns="http://www.w3.org/2000/svg">' + icons.join('') + '</svg>',
);
fs.writeFileSync(
  'public/licenses.txt',
  ['lucide-static', 'three', '@fontsource-variable/inter', '@fontsource-variable/space-grotesk']
    .map((s) => s + '\n' + fs.readFileSync('node_modules/' + s + '/LICENSE', 'utf8'))
    .join('\n\n'),
);
