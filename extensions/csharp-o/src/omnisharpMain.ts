'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import DefinitionProvider from './features/definitionProvider';
import CodeLensProvider from './features/codeLensProvider';
import DocumentHighlightProvider from './features/documentHighlightProvider';
import DocumentSymbolProvider from './features/documentSymbolProvider';
import CodeActionProvider from './features/codeActionProvider';
import ReferenceProvider from './features/referenceProvider';
import HoverProvider from './features/hoverProvider';
import RenameProvider from './features/renameProvider';
import FormatProvider from './features/formattingEditProvider';
import CompletionItemProvider from './features/completionItemProvider';
import WorkspaceSymbolProvider from './features/workspaceSymbolProvider';
import reportDiagnostics,{Advisor} from './features/diagnosticsProvider';
import SignatureHelpProvider from './features/signatureHelpProvider';
import registerCommands from './features/commands';
import {StdioOmnisharpServer} from './omnisharpServer';
import forwardChanges from './features/changeForwarding';
import reportStatus from './features/omnisharpStatus';
import findLaunchTargets from './launchTargetFinder';
import {Disposable, ExtensionContext, languages, extensions} from 'nyx';

export function activate(context: ExtensionContext): any {
	const _selector: nyx.DocumentSelector = {
		language: 'csharp',
		scheme: 'file' // apenas arquivos do disco
	};

	const server = new StdioOmnisharpServer();

	let advisor = new Advisor(server);

	let disposables: Disposable[] = [];
	let localDisposables: Disposable[] = [];

	disposables.push(server.onServerStart(() => {
		// registra provedor de feature de idioma ao inicializar
		localDisposables.push(languages.registerDefinitionProvider(_selector, new DefinitionProvider(server)));
		localDisposables.push(languages.registerCodeLensProvider(_selector, new CodeLensProvider(server)));
		localDisposables.push(languages.registerDocumentHighlightProvider(_selector, new DocumentHighlightProvider(server)));
		localDisposables.push(languages.registerDocumentSymbolProvider(_selector, new DocumentSymbolProvider(server)));
		localDisposables.push(languages.registerReferenceProvider(_selector, new ReferenceProvider(server)));
		localDisposables.push(languages.registerHoverProvider(_selector, new HoverProvider(server)));
		localDisposables.push(languages.registerRenameProvider(_selector, new RenameProvider(server)));
		localDisposables.push(languages.registerDocumentRangeFormattingEditProvider(_selector, new FormatProvider(server)));
		localDisposables.push(languages.registerOnTypeFormattingEditProvider(_selector, new FormatProvider(server), '}', ';'));
		localDisposables.push(languages.registerCompletionItemProvider(_selector, new CompletionItemProvider(server), '.', '<'));
		localDisposables.push(languages.registerWorkspaceSymbolProvider(new WorkspaceSymbolProvider(server)));
		localDisposables.push(languages.registerSignatureHelpProvider(_selector, new SignatureHelpProvider(server), '(', ','));
		
        let codeActionProvider = new CodeActionProvider(server);
		
        localDisposables.push(codeActionProvider);
		localDisposables.push(languages.registerCodeActionsProvider(_selector, codeActionProvider));
		localDisposables.push(reportDiagnostics(server, advisor));
		localDisposables.push(forwardChanges(server));
	}));

	disposables.push(server.onServerStop(() => {
		// remove os provedores da feature de idioma ao finalizar
		Disposable.from(...localDisposables).dispose();
	}));

	disposables.push(registerCommands(server));
	disposables.push(reportStatus(server));

	// lê e armazena a última solução ou path de pasta
	server.autoStart(context.workspaceState.get<string>('lastSolutionPathOrFolder'));
	server.onBeforeServerStart(path => context.workspaceState.update('lastSolutionPathOrFolder', path));

	// parar servidor ao desativar
	disposables.push(new Disposable(() => {
		advisor.dispose();

		server.stop();
	}));

	context.subscriptions.push(...disposables);
}