'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

/* global process, __dirname, buffer */

var gulp = require('gulp');
var fs = require('fs');
var path = require('path');
var es = require('event-stream');
var azure = require('gulp-azure-storage');
var electron = require('gulp-atom-electron');
var rename = require('gulp-rename');
var filter = require('gulp-filter');
var json = require('gulp-json-editor');
var symdest = require('gulp-symdest');
var insert = require('gulp-insert');
var remote = require('gulp-remote-src');
var File = require('vinyl');
var rimraf = require('rimraf');
var _ = require('underscore');

var packagejson = require('./package.json');
var util = require('./build/lib/util');
var buildfile = require('./src/buildfile');
var common = require('./gulpfile.common');

var commit = process.env['BUILD_SOURCEVERSION'] || require('./build/lib/git').getVersion(__dirname);

var baseModules = [
	'app', 'applicationinsights', 'assert', 'auto-updater', 'browser-window',
	'child_process', 'chokidar', 'crash-reporter', 'crypto', 'dialog', 'emmet',
	'events', 'fs', 'getmac', 'glob', 'graceful-fs', 'http', 'http-proxy-agent',
	'https', 'https-proxy-agent', 'iconv-lite', 'ipc', 'menu', 'menu-item', 'net',
	'original-fs', 'os', 'path', 'readline', 'remote', 'sax', 'screen', 'semver',
	'shell', 'stream', 'string_decoder', 'url', 'nyx-textmate', 'web-frame', 'winreg',
	'yauzl'
];

// build
var builtInExtensions = {
	// 'jrieken.backspace-plusplus': '0.0.6',
};

var nyxEntryPoints = _.flatten([
	buildfile.entrypoint('rw/workbench/workbench.main'),
	buildfile.base,
	buildfile.editor,
	buildfile.languages,
	buildfile.nyx
]);

var nyxResources = [
	'out-build/bootstrap.js',
	'out-build/rw/**/*.{svg,png,cur}',
	'out-build/rw/base/node/{stdForkStart.js,terminateProcess.sh}',
	'out-build/rw/base/worker/workerMainCompatibility.html',
	'out-build/rw/base/worker/workerMain.{js,js.map}',
	'out-build/rw/editor/css/*.css',
	'out-build/rw/languages/typescript/common/lib/lib.{d.ts,es6.d.ts}',
	'out-build/rw/languages/markdown/common/*.css',
	'out-build/rw/workbench/browser/media/*-theme.css',
	'out-build/rw/workbench/browser/media/octicons/**',
	'out-build/rw/workbench/electron-browser/index.html',
	'out-build/rw/workbench/electron-main/bootstrap.js',
	'out-build/rw/workbench/parts/debug/**/*.json',
	'out-build/rw/workbench/parts/execution/**/*.scpt',
	'out-build/rw/workbench/parts/git/**/*.html',
	'out-build/rw/workbench/parts/git/**/*.sh',
	'out-build/rw/workbench/parts/markdown/**/*.md',
	'out-build/rw/workbench/parts/tasks/**/*.json',
	'out-build/rw/workbench/services/files/**/*.exe',
	'out-build/rw/workbench/services/files/**/*.md',
	'!**/test/**'
];

gulp.task('clean-optimized-nyx', util.rimraf('out-nyx'));
gulp.task('optimize-nyx', ['clean-optimized-nyx', 'compile-build', 'compile-plugins'], common.optimizeTask(
	nyxEntryPoints,
	nyxResources,
	common.loaderConfig(baseModules),
	'out-nyx'
));

gulp.task('clean-minified-nyx', util.rimraf('out-nyx-min'));
gulp.task('minify-nyx', ['clean-minified-nyx', 'optimize-nyx'], common.minifyTask('out-nyx'));

// pacote
var product = JSON.parse(fs.readFileSync(path.join(__dirname, 'product.json'), 'utf8'));

var darwinCreditsTemplate;

if (product.darwinCredits) {
	darwinCreditsTemplate = _.template(fs.readFileSync(path.join(__dirname, product.darwinCredits), 'utf8'));
}

var config = {
	version: packagejson.electronVersion,
	productAppName: product.nameLong,
	companyName: product.companyName,
	copyright: product.copyright,
	darwinIcon: product.icons.application.icns,
	darwinBundleIdentifier: product.darwinBundleIdentifier,
	darwinApplicationCategoryType: product.darwinApplicationCategoryType, // Finder: View-->Arrange by Application Category
	darwinBundleDocumentTypes: product.darwinBundleDocumentTypes,
	darwinCredits: darwinCreditsTemplate ? new Buffer(darwinCreditsTemplate({ commit: commit, date: new Date().toISOString() })) : void 0,
	winIcon: product.icons.application.ico,
	win32ExeBasename: product.nameShort
};

gulp.task('electron', function () {
	// forçar o windows à utilizar o ia32
	var arch = (process.platform === 'win32' ? 'ia32' : process.arch);
	
    return electron.dest('../Electron-Build', _.extend({}, config, {
        arch: arch
    }));
});

function mixinProduct() {
	var product;
	var url = process.env['PRODUCT_JSON_URL'];

	if (url) {
		var opts = { base: '' };

		var username = process.env['PRODUCT_JSON_USERNAME'];
		var password = process.env['PRODUCT_JSON_PASSWORD'];

		if (username || password) {
			opts.auth = { username: username || '', password: password || '' };
		}

		product = remote(url, opts);
	} else {
		product = gulp.src(['product.json'], { base: '.' });
	}

	return product.pipe(json({
		commit: commit,
		date: new Date().toISOString()
	}));
}

function packageTask(platform, arch, opts) {
	opts = opts || {};

	var destination = '../Nyx' + (platform ? '-' + platform : '') + (arch ? '-' + arch : '');
	
    platform = platform || process.platform;
	arch = platform === 'win32' ? 'ia32' : arch;

	return function () {
		var out = opts.minified ? 'out-nyx-min' : 'out-nyx';
		var pluginHostFilter = filter(out + '/rw/workbench/node/pluginHostProcess.js', { restore: true });

		var src = gulp.src(out + '/**', { base: '.' })
			.pipe(pluginHostFilter)
			.pipe(insert.append('\n//# sourceMappingURL=pluginHostProcess.js.map'))
			.pipe(pluginHostFilter.restore)
			.pipe(rename(function (path) { path.dirname = path.dirname.replace(new RegExp('^' + out), 'out'); }))
			.pipe(util.setExecutableBit(['**/*.sh']));

		var extensions = gulp.src([
			'extensions/**',
			'!extensions/*/src/**',
			'!extensions/*/out/**/test/**',
			'!extensions/typescript/bin/**',
			'!extensions/csharp-o/node_modules/del/**',
			'!extensions/csharp-o/node_modules/gulp/**',
			'!extensions/csharp-o/node_modules/gulp-decompress/**',
			'!extensions/csharp-o/node_modules/gulp-download/**',
			'!extensions/csharp-o/node_modules/typescript/**'
		], { base: '.' });

		var pluginHostSourceMap = gulp.src(out + '/rw/workbench/node/pluginHostProcess.js.map', { base: '.' })
			.pipe(rename(function (path) { path.dirname = path.dirname.replace(new RegExp('^' + out), 'out'); }));

		var sources = es.merge(
			es.merge(src, extensions).pipe(filter(['**', '!**/*.js.map'])),
			pluginHostSourceMap
		).pipe(util.handleAzureJson({ platform: platform }));

		var packageJson = gulp.src(['package.json'], { base: '.' }).pipe(json({ name: product.nameShort }));

		var license = gulp.src(['Credits_*', 'LICENSE.txt', 'ThirdPartyNotices.txt'], { base: '.' });
		var api = gulp.src('src/rw/nyx.d.ts').pipe(rename('out/rw/nyx.d.ts'));

		var depsSrc = _.flatten(Object.keys(packagejson.dependencies)
			.map(function (d) { return ['node_modules/' + d + '/**', '!node_modules/' + d + '/**/{test,tests}/**']; }));

		var deps = gulp.src(depsSrc, { base: '.', dot: true })
			.pipe(util.cleanNodeModule('fsevents', ['binding.gyp', 'fsevents.cc', 'build/**', 'src/**', 'test/**'], true))
			.pipe(util.cleanNodeModule('oniguruma', ['binding.gyp', 'build/**', 'src/**', 'deps/**'], true));

		var extraExtensions = util.downloadExtensions(builtInExtensions)
			.pipe(rename(function (p) {
				p.dirname = path.posix.join('extensions', p.dirname);
			}));

		var all = es.merge(
			api,
			packageJson,
			mixinProduct(),
			license,
			sources,
			deps,
			extraExtensions
		).pipe(util.skipDirectories());

		var result = all
			.pipe(util.fixWin32DirectoryPermissions())
			.pipe(electron(_.extend({}, config, { platform: platform, arch: arch })))
			.pipe(filter(['**', '!LICENSE', '!version']));

		if (platform === 'win32') {
			result = es.merge(result, gulp.src('resources/win/bin/**', { base: 'resources/win' }));
		}

		if (product.welcomePage) {
			result = es.merge(result, gulp.src(product.welcomePage, { base: '.' }));
		}

		if (platform === 'win32') {
			result = es.merge(result, gulp.src(product.icons.file.ico, { base: '.' }));
		} else if (platform === 'linux') {
			result = es.merge(result, gulp.src(product.icons.application.png, { base: '.' }));
		}

		return result.pipe(opts.zip ? electron.zfsdest(destination + '.zip') : symdest(destination));
	};
}

gulp.task('clean-nyx-win32', util.rimraf('../nyx-win32'));
gulp.task('clean-nyx-darwin', util.rimraf('../nyx-darwin'));
gulp.task('clean-nyx-linux-ia32', util.rimraf('../nyx-linux-ia32'));
gulp.task('clean-nyx-linux-x64', util.rimraf('../nyx-linux-x64'));

gulp.task('nyx-win32', ['optimize-nyx', 'clean-nyx-win32'], packageTask('win32'));
gulp.task('nyx-darwin', ['optimize-nyx', 'clean-nyx-darwin'], packageTask('darwin'));
gulp.task('nyx-linux-ia32', ['optimize-nyx', 'clean-nyx-linux-ia32'], packageTask('linux', 'ia32'));
gulp.task('nyx-linux-x64', ['optimize-nyx', 'clean-nyx-linux-x64'], packageTask('linux', 'x64'));

gulp.task('nyx-win32-min', ['minify-nyx', 'clean-nyx-win32'], packageTask('win32', null, { minified: true }));
gulp.task('nyx-darwin-min', ['minify-nyx', 'clean-nyx-darwin'], packageTask('darwin', null, { minified: true }));
gulp.task('nyx-linux-ia32-min', ['minify-nyx', 'clean-nyx-linux-ia32'], packageTask('linux', 'ia32', { minified: true }));
gulp.task('nyx-linux-x64-min', ['minify-nyx', 'clean-nyx-linux-x64'], packageTask('linux', 'x64', { minified: true }));

gulp.task('nyx-win32-zip', ['optimize-nyx'], packageTask('win32', null, { zip: true }));
gulp.task('nyx-darwin-zip', ['optimize-nyx'], packageTask('darwin', null, { zip: true }));
gulp.task('nyx-linux-ia32-zip', ['optimize-nyx'], packageTask('linux', 'ia32', { zip: true }));
gulp.task('nyx-linux-x64-zip', ['optimize-nyx'], packageTask('linux', 'x64', { zip: true }));

gulp.task('nyx-win32-zip-min', ['minify-nyx'], packageTask('win32', null, { zip: true, minified: true }));
gulp.task('nyx-darwin-zip-min', ['minify-nyx'], packageTask('darwin', null, { zip: true, minified: true }));
gulp.task('nyx-linux-zip-ia32-min', ['minify-nyx'], packageTask('linux', 'ia32', { zip: true, minified: true }));
gulp.task('nyx-linux-zip-x64-min', ['minify-nyx'], packageTask('linux', 'x64', { zip: true, minified: true }));

// sourcemaps
gulp.task('nyx-sourcemaps', ['minify-nyx'], function () {
	return gulp.src('out-nyx-min/**/*.map')
		.pipe(azure.upload({
			account: process.env.AZURE_STORAGE_ACCOUNT,
			key: process.env.AZURE_STORAGE_ACCESS_KEY,
			container: 'sourcemaps',
			prefix: commit + '/'
		}));
});