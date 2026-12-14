'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import { basename } from 'path';

import * as nyx from 'nyx';
import { OmnisharpServer } from '../omnisharpServer';
import { dnxRestoreForProject } from './commands';
import * as proto from '../protocol';

export default function reportStatus(server: OmnisharpServer) {
	return nyx.Disposable.from(
		reportServerStatus(server),
		forwardOutput(server),
		reportDocumentStatus(server));
}

// --- status de documento

let defaultSelector: nyx.DocumentSelector = [
	'csharp', // or de arquivos c#
	{ pattern: '**/project.json' }, // or de arquivos project.json
	{ pattern: '**/*.sln' }, // or de arquivo de qualquer solução
	{ pattern: '**/*.csproj' } // um arquivo csproj
];

class Status {
	selector: nyx.DocumentSelector;
	text: string;
	command: string;
	color: string;

	constructor(selector: nyx.DocumentSelector) {
		this.selector = selector;
	}
}

export function reportDocumentStatus(server: OmnisharpServer): nyx.Disposable {
    let disposables: nyx.Disposable[] = [];

	let entry = nyx.window.createStatusBarItem(nyx.StatusBarAlignment.Right, Number.MIN_VALUE);
	let defaultStatus = new Status(defaultSelector);
	let projectStatus: Status;

    function render() {
        if (!nyx.window.activeTextEditor) {
			entry.hide();

			return;
		}

		let document = nyx.window.activeTextEditor.document;
		let status: Status;

		if (projectStatus && nyx.languages.match(projectStatus.selector, document)) {
			status = projectStatus;
		} else if (defaultStatus.text && nyx.languages.match(defaultStatus.selector, document)) {
			status = defaultStatus;
		}

		if (status) {
			entry.text = status.text;
			entry.command = status.command;
			entry.color = status.color;

			entry.show();

			return;
		}

		entry.hide();
    }

    disposables.push(nyx.window.onDidChangeActiveTextEditor(render));

	disposables.push(server.onServerError(err => {
		defaultStatus.text = '$(flame) erro ao inicializar o omnisharp';
		defaultStatus.command = 'o.showOutput';
		defaultStatus.color = '';

		render();
	}));

	disposables.push(server.onMultipleLaunchTargets(targets => {
		defaultStatus.text = '$(flame) selecionar projeto';
		defaultStatus.command = 'o.pickProjectAndStart';
		defaultStatus.color = 'rgb(90, 218, 90)';

		render();
	}));

	disposables.push(server.onBeforeServerStart(path => {
		defaultStatus.text = '$(flame) inicializando...';
		defaultStatus.command = 'o.showOutput';
		defaultStatus.color = '';

		render();
	}));

    disposables.push(server.onServerStop(() => {
		projectStatus = undefined;
		defaultStatus.text = undefined;
	}));

    disposables.push(server.onServerStart(path => {
        defaultStatus.text = '$(flame) rodando';
		defaultStatus.command = 'o.pickProjectAndStart';
		defaultStatus.color = '';

		render();

        function updateProjectInfo() {
            server.makeRequest<proto.WorkspaceInformationResponse>(proto.Projects).then(info => {
                let fileNames: nyx.DocumentSelector[] = [];
				let label: string;

                // mostrar arquivo sln caso aplicável
                if (info.MSBuild.SolutionPath) {
					label = basename(info.MSBuild.SolutionPath) // workspace.getRelativePath(info.MSBuild.SolutionPath);
					fileNames.push({ pattern: info.MSBuild.SolutionPath });

					for (let project of info.MSBuild.Projects) {
						fileNames.push({ pattern: project.Path });

						for (let sourceFile of project.SourceFiles) {
							fileNames.push({ pattern: sourceFile });
						}
					}
				}

                // mostrar projetos dnx caso aplicável
                let count = 0;

				for (let project of info.Dnx.Projects) {
					count += 1;

					fileNames.push({ pattern: project.Path });

					for (let sourceFile of project.SourceFiles) {
						fileNames.push({ pattern: sourceFile });
					}
				}

				if (label) {
					// já há uma mensagem de um arquivo sln
				} else if (count === 1) {
					label = basename(info.Dnx.Projects[0].Path) // workspace.getRelativePath(info.Dnx.Projects[0].Path);
				} else {
					label = `${count} projetos`;
				}

                // define a informação do projeto
                projectStatus = new Status(fileNames);
				projectStatus.text = '$(flame) ' + label;
				projectStatus.command = 'o.pickProjectAndStart';

                // o padrão é alterar o projeto
                defaultStatus.text = '$(flame) alterar projetos';
				defaultStatus.command = 'o.pickProjectAndStart';

				render();
            });
        }

        disposables.push(server.onProjectAdded(updateProjectInfo));
		disposables.push(server.onProjectChange(updateProjectInfo));
		disposables.push(server.onProjectRemoved(updateProjectInfo));
    }));

    return nyx.Disposable.from(...disposables);
}

// --- status de servidor

export function reportServerStatus(server: OmnisharpServer): nyx.Disposable {
    function appendLine(value: string = '') {
		server.getChannel().appendLine(value);
	}

	let d0 = server.onServerError(err => {
		appendLine('[erro] ' + err);
	});

	let d1 = server.onError(message => {
		if (message.FileName) {
			appendLine(`${message.FileName}(${message.Line},${message.Column})`);
		}

		appendLine(message.Text);
		appendLine();

		showMessageSoon();
	});

    let d2 = server.onMsBuildProjectDiagnostics(message => {
		function asErrorMessage(message: proto.MSBuildDiagnosticsMessage) {
			let value = `${message.FileName}(${message.StartLine},${message.StartColumn}): Error: ${message.Text}`;
			
            appendLine(value);
		}

		function asWarningMessage(message: proto.MSBuildDiagnosticsMessage) {
			let value = `${message.FileName}(${message.StartLine},${message.StartColumn}): Warning: ${message.Text}`;
			
            appendLine(value);
		}

		if (message.Errors.length > 0 || message.Warnings.length > 0) {
			appendLine(message.FileName);

			message.Errors.forEach(error => asErrorMessage);
			message.Warnings.forEach(warning => asWarningMessage);

			appendLine();
			showMessageSoon();
		}
	});

	let d3 = server.onUnresolvedDependencies(message => {
		let info = `há dependências não resolvidas provenientes de '${nyx.workspace.asRelativePath(message.FileName) }'. Please execute the restore command to continue.`;

		return nyx.window.showInformationMessage(info, 'restaurar').then(value => {
			if (value) {
				dnxRestoreForProject(server, message.FileName);
			}
		});
	});

	return nyx.Disposable.from(d0, d1, d2, d3);
}

// mostrar mensagem de usuário
let _messageHandle: number;

function showMessageSoon() {
	clearTimeout(_messageHandle);

	_messageHandle = setTimeout(function() {
		let message = "alguns projetos apresentam problemas ao carregar. consulte o resultado para obter mais detalhes.";
		
        nyx.window.showWarningMessage(message, { title: "mostrar output", command: 'o.showOutput' }).then(value => {
			if (value) {
				nyx.commands.executeCommand(value.command);
			}
		});
	}, 1500);
}

// --- output espelho em canal

function forwardOutput(server: OmnisharpServer) {
	const logChannel = server.getChannel();
	const timing200Pattern = /^\[INFORMATION:OmniSharp.Middleware.LoggingMiddleware\] \/\w+: 200 \d+ms/;

	function forward(message: string) {
		// remover elementos como: /codecheck: 200 339ms
		if(!timing200Pattern.test(message)) {
			logChannel.append(message);
		}
	}

	return nyx.Disposable.from(
		server.onStdout(forward),
		server.onStderr(forward));
}