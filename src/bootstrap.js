// será definido caso haja um fork de outro processo node. neste caso,
// sobrepor console.log/warn/error é útil para que seja possível enviar
// issues de carregamento para a parte principal para logging
if (!!process.send && process.env.PIPE_LOGGING === 'true') {
    var MAX_LENGTH = 100000;

    // prevenir stringify circular
    function safeStringify(obj) {
        var seen = [];
        var res;

        try {
            res = JSON.stringify(obj, function(key, value) {
                // objetos obtém tratamento especial para prevenir
                // círculos em função stringify
                if (value && Object.prototype.toString.call(value) === '[object Object]') {
                    if (seen.indexOf(value) !== -1) {
                        return Object.create(null); // prevenir referências circulares
                    }

                    seen.push(value);
                }

                return value;
            });
        } catch (error) {
            return 'output omitido para um objeto que não pode ser inspecionado (' + error.toString() + ')';
        }

        if (res && res.length > MAX_LENGTH) {
            return 'output omitido para um objeto longo que excedeu os limites';
        }

        return res;
    }

    // passar o logging de console para fora, de modo que fique ele
    // fique disponível no contexto principal, caso isso seja solicitado
    if (process.env.VERBOSE_LOGGING === 'true') {
        console.log = function() {
            process.send({
                type: '__$console',
                severity: 'log',
                arguments: safeStringify(arguments)
            });
        };

        console.warn = function() {
            process.send({
                type: '__$console',
                severity: 'warn',
                arguments: safeStringify(arguments)
            });
        };
    } else {
        console.log = function() {
            /* ignorar */
        };
        
        console.warn = function() {
            /* ignorar */
        };
    }

    console.error = function() {
        process.send({
            type: '__$console',
            severity: 'error',
            arguments: safeStringify(arguments)
        });
    };

    // deixar que stdout, stderr e stdin sejam streams não-operadoras.
    // isso evita um problema em que ocorre um erro ebadf quando, dentro
    // de um processo criado via um fork, esse processo tenta acessar
    // esses tais canais
    var stream = require('stream');
    
    var writable = new stream.Writable({
        write: function(chunk, encoding, next) {
            /* não-operador */
        }
    });

    process.__defineGetter__('stdout', function() {
        return writable;
    });

    process.__defineGetter__('stderr', function() {
        return writable;
    });

    process.__defineGetter__('stdin', function() {
        return writable;
    });
}

// auxiliar exceções não capturadas
process.on('uncaughtException', function(err) {
    console.error('exceção não capturada: ', err.toString());

    if (err.stack) {
        console.error(err.stack);
    }
});

var path = require('path');
var loader = require('./rw/loader');

// todo: duplicado em:
// - src\bootstrap.js
// - src\rw\workbench\electron-main\bootstrap.js
// - src\rw\platform\plugins\common\nativepluginservice.ts
function uriFromPath(_path) {
    var pathName = path.resolve(_path).replace(/\\/g, '/');

    if (pathName.length > 0 && pathName.charAt(0) !== '/') {
        pathName = '/' + pathName;
    }

    return encodeURI('file://' + pathName);
}

loader.config({
    baseUrl: uriFromPath(path.join(__dirname, '..')),

    paths: {
        'rw': path.basename(__dirname) + '/rw'
    },

    catchError: true,

    nodeRequire: require,
    nodeMain: __filename
});

var entrypoint = process.env.AMD_ENTRYPOINT;

if (entrypoint) {
    loader([entrypoint], function() {}, function(err) {
        console.error(err);
    });
}