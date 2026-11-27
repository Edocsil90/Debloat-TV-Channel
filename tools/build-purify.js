#!/usr/bin/env node

/*
 * Writes frontend/vendor/purify.js: DOMPurify as one ES5 file for the app's
 * packager (enyo pack), whose UglifyJS reads only ES5. DOMPurify 3.1 and
 * later ship ES2015, and the 2.x line no longer gets security fixes, so the
 * current 3.x is bundled here rather than pinned at an old release.
 *
 * webpack bundles it with the core-js parts it uses, for TVs whose browser
 * predates them (webOS 3 runs Chromium 38). They are bundled in rather than
 * left as require() calls because enyo pack cannot resolve core-js's module
 * names, which contain dots.
 */

/* eslint-disable import/no-extraneous-dependencies -- runs at build time, from devDependencies */
const webpack = require('webpack');
/* eslint-enable import/no-extraneous-dependencies */
const fs = require('fs');
const path = require('path');

// The package's "require" export (dist/purify.cjs.js); its exports map hides other paths.
const source = require.resolve('dompurify');
const { version } = JSON.parse(fs.readFileSync(path.join(path.dirname(source), '..', 'package.json'), 'utf8'));
const outDir = path.join(__dirname, '..', 'frontend', 'vendor');

webpack(
  {
    mode: 'production',
    target: ['web', 'es5'],
    devtool: false,
    entry: source,
    output: {
      path: outDir,
      filename: 'purify.js',
      library: { type: 'commonjs2' },
    },
    optimization: {
      // enyo pack minifies the app as a whole.
      minimize: false,
    },
    module: {
      rules: [
        {
          test: /\.m?js$/,
          exclude: /node_modules[\\/]core-js/,
          use: {
            loader: 'babel-loader',
            options: {
              babelrc: false,
              configFile: false,
              sourceType: 'unambiguous',
              presets: [['@babel/preset-env', { targets: { chrome: '38' }, useBuiltIns: 'usage', corejs: '3' }]],
            },
          },
        },
      ],
    },
  },
  (err, stats) => {
    if (err || stats.hasErrors()) {
      console.error(err || stats.toString('errors-only'));
      process.exit(1);
    }
    const file = path.join(outDir, 'purify.js');
    fs.writeFileSync(file, `/* DOMPurify ${version}, bundled to ES5 by tools/build-purify.js. Do not edit. */\n${fs.readFileSync(file, 'utf8')}`);
    console.log(`[*] Wrote ${path.relative(process.cwd(), file)} from DOMPurify ${version}`);
  },
);
