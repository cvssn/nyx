declare class Client {
    public context: any;
    public config: any;
    public trackEvent(eventName: string, properties: { [keyof, string]: string }, measures?: { [key: string]: number }): void;
}

declare class ApplicationInsights {
    static client: Client;

    /**
     * inicializa o client com a key de instrumentação fornecida, caso
     * não haja nenhuma especificada, o valor será lido a variável de
     * ambiente appinsights_instrumentationkey
     * 
     * @returns {ApplicationInsights/Client} um novo client
     */
    static getClient(instrumentationKey?: string): Client;

    /**
     * inicializa o client padrão do client e define a configuração padrão
     * 
     * @param instrumentationKey a chave de instrumentação a utilizar.
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static setup(instrumentationKey?: string): typeof ApplicationInsights;

    /**
     * inicia a coleta automática de telemetria
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static start(): typeof ApplicationInsights;

    /**
     * define o estado do tracking de console (habilitado por padrão)
     * 
     * @param value caso seja true, a atividade do console será enviada
     * para os insights de aplicativo
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static setAutoCollectConsole(value: boolean): typeof ApplicationInsights;

    /**
     * define o estado de tracking de exceção (habilitado por padrão)
     * 
     * @param value caso seja true, exceções não capturadas serão enviadas
     * para os insights de aplicativo
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static setAutoCollectExceptions(value: boolean): typeof ApplicationInsights;

    /**
     * define o estado de tracking de performance (habilitado por padrão)
     * 
     * @param value caso seja true, contadores de performance serão
     * coletados cada segundo e enviados para os insights de aplicativo
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static setAutoCollectPerformance(value: boolean): typeof ApplicationInsights;

    /**
     * define o estado de tracking de solicitação (habilitado por padrão)
     * 
     * @param value caso seja true, solicitações serão enviadas para os
     * insights de aplicativo
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static setAutoCollectRequests(value: boolean): typeof ApplicationInsights;

    /**
     * define o estado de habilitação de modo offline para evento de cache
     * quando o client estiver offline (desativado por padrão)
     * 
     * @param value caso seja true, eventos que ocorrerem enquanto o client
     * estiver offline serão armazenados no disco, o client tentará
     * novamente enviar eventos quando voltar a ficar online
     * 
     * @returns {ApplicationInsights} essa classe
     */
    public static setOfflineMode(value: boolean): typeof ApplicationInsights;

    /**
     * habilita o logging de debug verbose
     * 
     * @returns {ApplicationInsights} essa classe
     */
    static enableVerboseLogging(): typeof ApplicationInsights;
}

declare module 'applicationinsights' {
    export = ApplicationInsights;
}