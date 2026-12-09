// definições de type para semver v2.2.1
//
// projeto: https://github.com/isaacs/node-semver
//
// definições por: bart van der schoor <https://github.com/bartvds>
// definições: https://github.com/borisyankov/definitelytyped

declare module SemVerModule {
    /**
     * retorna a versão capturada, ou nulo caso não seja válida
     */
    function valid(v: string, loose?: boolean): string;

    /**
     * retorna a versão incrementada pelo tipo de release (major, minor,
     * patch ou então prerelease), ou nulo caso não seja válida
     */
    function inc(v: string, release: string, loose?: boolean): string;

    // comparação

    /**
     * v1 > v2
     */
    function gt(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * v1 >= v2
     */
    function gte(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * v1 < v2
     */
    function lt(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * v1 <= v2
     */
    function lte(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * v1 == v2 (é true caso sejam logicamente equivalentes)
     */
    function eq(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * v1 != v2 (o oposto de eq())
     */
    function neq(v1: string, v2: string, loose?: boolean): boolean;

    /**
     * passa uma string de comparação, e irá chamar pela função de
     * comparação de semver correspondente
     */
    function cmp(v1: string, comparator: any, v2: string, loose?: boolean): boolean;

    /**
     * retorna 0 se v1 == v2, ou 1 se v1 for maior, ou -1 se v2 for maior
     */
    function compare(v1: string, v2: string, loose?: boolean): number;

    /**
     * o reverso do compare()
     */
    function rcompare(v1: string, v2: string, loose?: boolean): number;

    // ranges

    /**
     * retorna o range válido ou nulo se não for válido
     */
    function validRange(range: string, loose?: boolean): string;

    /**
     * retorna true se a versão satisfazer o range
     */
    function satisfies(version: string, range: string, loose?: boolean): boolean;

    /**
     * retorna a maior versão na lista que satisfaz o range, ou nulo se
     * nenhuma delas for maior
     */
    function maxSatisfying(versions: string[], range: string, loose?: boolean): string;

    /**
     * retorna true se a versão é maior do que todas as possíveis versões
     * no range
     */
    function gtr(version: string, range: string, loose?: boolean): boolean;

    /**
     * retorna true se a versão é menor do que todas as possíveis versões
     * no range
     */
    function ltr(version: string, range: string, loose?: boolean): boolean;

    /**
     * retorna true se a versão estiver fora dos limites do range
     */
    function outside(version: string, range: string, hilo: string, loose?: boolean): boolean;

    class SemVerBase {
        raw: string;
        loose: boolean;

        format(): string;
        inspect(): string;
        toString(): string;
    }

    class SemVer extends SemVerBase {
        constructor(version: string, loose?: boolean);

        major: number;
        minor: number;
        patch: number;
        version: string;
        build: string[];
        prerelease: string[];

        compare(other:SemVer): number;
        compareMain(other:SemVer): number;
        comparePre(other:SemVer): number;
        inc(release: string): SemVer;
    }

    class Comparator extends SemVerBase {
        constructor(comp: string, loose?: boolean);

        semver: SemVer;
        operator: string;
        value: boolean;

        parse(comp: string): void;
        test(version:SemVer): boolean;
    }

    class Range extends SemVerBase {
        constructor(range: string, loose?: boolean);

        set: Comparator[][];

        parseRange(range: string): Comparator[];
        test(version: SemVer): boolean;
    }
}

declare module "semver" {
    export = SemVerModule;
}