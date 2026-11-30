'use strict';

const path = require('path');
const { babel } = require('@rollup/plugin-babel');
const banner = require('./banner.js');

const plugins = [
	babel({
		babelHelpers: 'bundled',
		configFile: path.resolve(__dirname, 'babel.config.js'),
	}),
];

const theme = {
	input: path.resolve(__dirname, '../js/theme.js'),
	output: [
		{
			file: path.resolve(__dirname, '../../js/theme.js'),
			format: 'iife',
			banner: banner(),
		},
		{
			file: path.resolve(__dirname, '../../js/theme.min.js'),
			format: 'iife',
			banner: banner(),
		},
	],
	plugins,
};

// Loaded on its own, only on pages whose hero has the murmuration switched on
// (see blocks/hero/render.php) — it's ~50KB of engine most pages don't need.
const murmuration = {
	input: path.resolve(__dirname, '../js/murmuration.js'),
	output: [
		{
			file: path.resolve(__dirname, '../../js/murmuration.js'),
			format: 'iife',
			banner: banner(),
		},
		{
			file: path.resolve(__dirname, '../../js/murmuration.min.js'),
			format: 'iife',
			banner: banner(),
		},
	],
	plugins,
};

module.exports = [theme, murmuration];
