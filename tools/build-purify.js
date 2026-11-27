#!/usr/bin/env node

/*
 * Writes frontend/vendor/purify.js: DOMPurify brought down to ES5 for the
 * app's packager (enyo pack), whose UglifyJS reads only ES5. DOMPurify 3.1
 * and later ship ES2015, and the 2.x line no longer gets security fixes, so
 * the current 3.x is transpiled here rather than pinned at an old release.
 * The core-js parts it needs are required from the output, for TVs whose
 * browser predates them (webOS 3 runs Chromium 38).
 */

// eslint-disable-next-line import/no-extraneous-dependencies -- runs at build time, from devDependencies
const babel = require('@babel/core');
const fs = require('fs');
const path = require('path');

// The package's "require" export (dist/purify.cjs.js); its exports map hides other paths.
const source = require.resolve('dompurify');
const outDir = path.join(__dirname, '..', 'frontend', 'vendor');
const outFile = path.join(outDir, 'purify.js');

const result = babel.transformFileSync(source, {
  babelrc: false,
  configFile: false,
  sourceType: 'script',
  compact: false,
  comments: false,
  presets: [
    [
      '@babel/preset-env',
      {
        targets: { chrome: '38' },
        useBuiltIns: 'usage',
        corejs: '3',
        modules: false,
      },
    ],
  ],
});

const { version } = JSON.parse(fs.readFileSync(path.join(path.dirname(source), '..', 'package.json'), 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, `/* DOMPurify ${version}, transpiled to ES5 by tools/build-purify.js. Do not edit. */\n${result.code}\n`);
console.log(`[*] Wrote ${path.relative(process.cwd(), outFile)} from DOMPurify ${version}`);
