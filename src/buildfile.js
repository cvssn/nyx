exports.base = require('./rw/base/buildfile').collectModules();
exports.editor = require('./rw/editor/buildfile').collectModules();
exports.languages = require('./rw/languages/buildfile').collectModules();
exports.nyx = require('./rw/workbench/buildfile').collectModules(['rw/workbench/workbench.main']);
exports.standaloneLanguages = require('./rw/editor/standalone-languages/buildfile').collectModules();

exports.entrypoint = function(name) {
    return [{
        name: name,

        include: [],
        
        exclude: [
            'rw/css',
            'rw/nls',
            'rw/text'
        ]
    }];
};