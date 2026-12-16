import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { build, transform } from 'esbuild';

const [output] = process.argv.slice(2);
if (!output) throw new Error('Pass a new output filename.');

const project = new URL('../', import.meta.url);
const stylesheet = /<link rel="stylesheet" href="\.\/game\.css(?:\?[^"]*)?">/;
const script = /<script type="module" src="\.\/app\.js(?:\?[^"]*)?"><\/script>/;
const [template, css, bundle] = await Promise.all([
  readFile(new URL('index.html', project), 'utf8'),
  readFile(new URL('game.css', project), 'utf8').then(source => transform(source, { loader: 'css', minify: true })),
  build({
    absWorkingDir: fileURLToPath(project),
    entryPoints: ['app.js'],
    bundle: true,
    format: 'esm',
    minify: true,
    target: 'es2020',
    write: false,
  }),
]);

if (!stylesheet.test(template) || !script.test(template)) {
  throw new Error('The HTML entry must reference game.css and app.js.');
}

const { code } = await transform(bundle.outputFiles[0].text, {
  loader: 'js',
  minifySyntax: true,
  minifyWhitespace: true,
});
new Script(code);
// Keep the blank line left by the original export's removed preload tag.
const html = template
  .replace(stylesheet, () => '<style>\n' + css.code + '\n</style>')
  .replace(script, () => '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>')
  .replace('</head>', '\n</head>');

await writeFile(output, html, { flag: 'wx' });
