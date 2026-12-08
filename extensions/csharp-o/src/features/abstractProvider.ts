'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import { OmnisharpServer } from '../omnisharpServer';
import { Disposable } from 'nyx';

export default class AbstractProvider {
	protected _server: OmnisharpServer;
	protected _disposables: Disposable[];

	constructor(server: OmnisharpServer) {
		this._server = server;
		this._disposables = [];
	}

	dispose() {
		while (this._disposables.length) {
			this._disposables.pop().dispose();
		}
	}
}