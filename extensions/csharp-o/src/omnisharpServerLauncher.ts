'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import { exists as fileExists } from 'fs';
import { spawn, ChildProcess } from 'child_process';
import { workspace } from 'nyx';
import { satisfies } from 'semver';
import { join } from 'path';

var omnisharpEnv = 'OMNISHARP';
var isWindows = /^win/.test(process.platform);

export default function launch(cwd: string, args: string[]): Promise<{ process: ChildProcess, command: string }> {
    return new Promise((resolve, reject) => {
        try {
            (isWindows ? launchWindows(cwd, args) : launchNix(cwd, args)).then(value => {
                // erro assíncrono - quando o alvo não eneot
                value.process.on('error', reject);

                // sucesso após um loop de evento de liberação
                setTimeout(function() {
                    resolve(value);
                }, 0);
            }, err => {
                reject(err);
            });
        } catch (err) {
            reject(err);
        }
    });
}

function launchWindows(cwd: string, args: string[]): Promise<{ process: ChildProcess, command: string }> {
    return getOmnisharpPath().then(command => {
        args = args.slice(0);

        args.unshift(command);

        args = [[
            '/s',
            '/c',
            '"' + args.map(arg => /^[^"].* .*[^"]/.test(arg) ? `"${arg}"` : arg).join(' ') + '"'
        ].join(' ')];

        let process = spawn('cmd', args, <any>{
            windowsVerbatimArguments: true,
            detached: false,
            // env: details.env,
            cwd: cwd
        });

        return {
            process,
            command
        };
    });
}

function launchNix(cwd: string, args: string[]): Promise<{ process: ChildProcess, command: string }> {
    return new Promise((resolve, reject) => {
        hasMono('>=4.0.1').then(hasIt => {
            if (!hasIt) {
                reject(new Error('não foi possível iniciar o omnisharp porque é necessário ter a versão >=4.0.1 de mono. veja: http://go.microsoft.com/fwlink/?linkID=534832#_20001'));
            } else {
                resolve();
            }
        });
    }).then(_ => {
        return getOmnisharpPath();
    }).then(command => {
        let process = spawn(command, args, {
            detached: false,
            // env: details.env,
            cwd
        });

        return {
            process,
            command
        }
    });
}

function getOmnisharpPath(): Promise<string> {
    let pathCandidate: string;

	let config = workspace.getConfiguration();

	if (config.has('csharp.omnisharp')) {
		// configuração de form
		pathCandidate = config.get<string>('csharp.omnisharp');
	} else if (typeof process.env[omnisharpEnv] === 'string') {
		// variável de ambiente de form
		console.warn('[desatualizado] utilize workspace ou configurações de usuário com "csharp.omnisharp":"/path/to/omnisharp"');
		
        pathCandidate = process.env[omnisharpEnv];
	} else {
		// versão bundled do omnisharp
		pathCandidate = join(__dirname, '../bin/omnisharp')

		if (isWindows) {
			pathCandidate += '.cmd';
		}
	}

    return new Promise<string>((resolve, reject) => {
        fileExists(pathCandidate, localExists => {
            if (localExists) {
                resolve(pathCandidate);
            } else {
                reject('omnisharp não existe na localização: ' + pathCandidate);
            }
        });
    });
}

const versionRegexp = /(\d+\.\d+\.\d+)/;

export function hasMono(range?: string): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
		let childprocess: ChildProcess;

		try {
			childprocess = spawn('mono', ['--version']);
		} catch (e) {
			return resolve(false);
		}

		childprocess.on('error', function (err: any) {
			resolve(false);
		});

		let stdout = '';
		
        childprocess.stdout.on('data', (data: NodeBuffer) => {
			stdout += data.toString();
		});

		childprocess.stdout.on('close', () => {
			let match = versionRegexp.exec(stdout),
				ret: boolean;

			if (!match) {
				ret = false;
			} else if (!range) {
				ret = true;
			} else {
				ret = satisfies(match[1], range);
			}

			resolve(ret);
		});
	});
}