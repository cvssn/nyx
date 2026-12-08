// definições type para through
//
// projeto: https://github.com/dominictarr/through
//
// definições por: andrew gaspar <https://github.com/andrewgaspar>
// definições: https://github.com/borisyankov/definitelytyped

declare module "through" {
    import stream = require("stream");

    function through(write?: (data: any) => void, end?: () => void, opts?: {
        autoDestroy: boolean;
    }): through.ThroughStream;

    module through {
        export interface ThroughStream extends stream.Transform {
            autoDestroy: boolean;
        }
    }

    export = through;
}