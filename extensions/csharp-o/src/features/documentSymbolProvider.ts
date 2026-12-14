'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import AbstractSupport from './abstractProvider';
import * as Protocol from '../protocol';
import { toDocumentSymbol } from '../typeConvertion';
import { DocumentSymbolProvider, SymbolInformation, SymbolKind, Uri, TextDocument, Range, CancellationToken } from 'nyx';

export default class OmnisharpDocumentSymbolProvider extends AbstractSupport implements DocumentSymbolProvider {
	public provideDocumentSymbols(document: TextDocument, token: CancellationToken): Promise<SymbolInformation[]> {
		return this._server.makeRequest<Protocol.CurrentFileMembersAsTreeResponse>(Protocol.CurrentFileMembersAsTree, {Filename: document.fileName}, token).then(tree => {
			var ret: SymbolInformation[] = [];

			for (let node of tree.TopLevelTypeDefinitions) {
				toDocumentSymbol(ret, node);
			}
            
			return ret;
		});
	}
}