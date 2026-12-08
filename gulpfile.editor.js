'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

var gulp = require('gulp');
var rename = require('gulp-rename');
var filter = require('gulp-filter');
var _ = require('underscore');
var es = require('event-stream');

var buildfile = require('./src/buildfile');
var util = require('./build/lib/util');
var common = require('./gulpfile.common');

// build
var editorEntryPoints = _.flatten([
	buildfile.entrypoint('rw/editor/editor.main'),
	buildfile.base,
	buildfile.standaloneLanguages,
	buildfile.editor,
	buildfile.languages
]);

var editorResources = [
	'out-build/rw/css.js',
	'out-build/rw/nls.js',
	'out-build/rw/text.js',
	'out-build/rw/{base,editor}/**/*.{svg,png}',
	'out-build/rw/editor/css/*.css',
	'out-build/rw/base/worker/workerMainCompatibility.html',
	'out-build/rw/base/worker/workerMain.{js,js.map}',
	'out-build/rw/languages/typescript/common/lib/lib.{d.ts,es6.d.ts}',
	'!out-build/rw/workbench/**',
	'!**/test/**'
];

function editorLoaderConfig(removeAllOSS) {
	var result = common.loaderConfig();

	// nunca enviar itens marcados no editor
	result.paths['rw/languages/markdown/common/marked'] = 'out-build/rw/languages/markdown/common/marked.mock';

	if (removeAllOSS) {
		result.paths['rw/languages/lib/common/beautify-html'] = 'out-build/rw/languages/lib/common/beautify-html.mock';
	}

	return result;
}

gulp.task('clean-optimized-editor', util.rimraf('out-editor'));
gulp.task('optimize-editor', ['clean-optimized-editor', 'compile-build'], common.optimizeTask(
	editorEntryPoints,
	editorResources,
	editorLoaderConfig(false),
	'out-editor'
));

gulp.task('clean-minified-editor', util.rimraf('out-editor-min'));
gulp.task('minify-editor', ['clean-minified-editor', 'optimize-editor'], common.minifyTask('out-editor'));

// oss free
gulp.task('clean-optimized-editor-ossfree', util.rimraf('out-editor-ossfree'));
gulp.task('optimize-editor-ossfree', ['clean-optimized-editor-ossfree', 'compile-build'], common.optimizeTask(
	editorEntryPoints,
	editorResources,
	editorLoaderConfig(true),
	'out-editor-ossfree'
));

gulp.task('clean-minified-editor-ossfree', util.rimraf('out-editor-ossfree-min'));
gulp.task('minify-editor-ossfree', ['clean-minified-editor-ossfree', 'optimize-editor-ossfree'], common.minifyTask('out-editor-ossfree'));

// pacote
function editorTask(out, dest) {
	return function () {
		return gulp.src(out + '/**', { base: out })
			.pipe(filter(['**', '!**/*.js.map', '!**/bundles.json']))
			.pipe(gulp.dest(dest));
	};
}

gulp.task('clean-editor', util.rimraf('../Monaco-Editor-Build'));
gulp.task('editor', ['clean-editor', 'optimize-editor'],
	editorTask('out-editor', '../Monaco-Editor-Build'));

gulp.task('clean-editor-min', util.rimraf('../Monaco-Editor-Build-Min'));
gulp.task('editor-min', ['clean-editor-min', 'minify-editor'],
	editorTask('out-editor-min', '../Monaco-Editor-Build-Min'));

gulp.task('clean-editor-ossfree', util.rimraf('../Monaco-Editor-Build-OSS-Free'));
gulp.task('editor-ossfree', ['clean-editor-ossfree', 'optimize-editor-ossfree'],
	editorTask('out-editor-ossfree', '../Monaco-Editor-Build-OSS-Free'));

gulp.task('clean-editor-ossfree-min', util.rimraf('../Monaco-Editor-Build-OSS-Free-Min'));
gulp.task('editor-ossfree-min', ['clean-editor-ossfree-min', 'minify-editor-ossfree'],
	editorTask('out-editor-ossfree-min', '../Monaco-Editor-Build-OSS-Free-Min'));