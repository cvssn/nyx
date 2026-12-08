'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

var es = require('event-stream');

function handleDeletions() {
    return es.mapSync(function(f) {
        if (!f.contents) {
            f.contents = new Buffer('');

            f.stat = {
                mtime: new Date()
            };
        }

        return f;
    });
}

var watch = process.platform === 'win32' ? require('./watch-win32') : require('gulp-watch');

module.exports = function() {
    return watch.apply(null, arguments)
        .pipe(handleDeletions());
};