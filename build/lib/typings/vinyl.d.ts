// definições type para vinyl v0.4.3
//
// projeto: https://github.com/wearefractal/vinyl
//
// definições por: vvakame <https://github.com/vvakame>, jedmao <https://github.com/jedmao>
// definições: https://github.com/borisyankov/definitelytyped

declare module 'vinyl' {
    import fs = require('fs');

    /**
     * um formato e arquivo virtual
     */
    class File {
        constructor(options?: {
            /**
             * padrão: process.cwd()
             */
            cwd?: string;

            /**
             * utilizado para pathing relativo. tipicamente aonde o glob começa
             */
            base?: string;

            /**
             * path completo para o arquivo
             */
            path?: string;

            /**
             * type: buffer|stream|null (padrão: null)
             */
            contents?: any;
        });

        /**
         * padrão: process.cwd()
         */
        public cwd: string;

        /**
         * utilizado para pathing relativo. tipicamente aonde o glob começa
         */
        public base: string;

        /**
         * path completo para o arquivo
         */
        public path: string;
        public stat: fs.Stats;

        /**
         * type: buffer|stream|null (padrão: null)
         */
        public contents: any;

        /**
         * retorna path.relative para o arquivo base e o path do arquivo
         * 
         * exemplo:
         * 
         * var file = new File({
         *     cwd: "/",
         *     base: "/test/",
         *     path: "/test/file.js"
         * });
         * 
         * console.log(file.relative); // file.js
         */
        public relative: string;

        public isBuffer(): boolean;

		public isStream(): boolean;

		public isNull(): boolean;

		public isDirectory(): boolean;

        /**
         * retorna um novo objeto file com todos os atributos clonados.
         * atributos personalizados são deep-clonados.
         */
        public clone(opts?: { contents?: boolean }): File;

        /**
         * se file.contents é um buffer, irá escrever isso na stream.
         * se file.contents é uma stream, irá pipar para a stream.
         * se file.contents é nulo, não fará nada.
         */
        public pipe<T extends NodeJS.ReadWriteStream>(
            stream: T,
            opts?: {
                /**
                 * caso seja false, a stream de destinação não encerrará
                 */
                end?: boolean;
            }
        ): T;

        /**
         * retorna uma interpretação de string no arquivo. útil para console.log
         */
        public inspect(): string;
    }

    export = File;
}