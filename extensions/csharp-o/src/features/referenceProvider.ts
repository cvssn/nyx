'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import AbstractSupport from './abstractProvider';
import * as Protocol from '../protocol';
import { createRequest, toLocation } from '../typeConvertion';
import { ReferenceProvider, Location, Range, TextDocument, Uri, CancellationToken, Position } from 'nyx';

export default class OmnisharpReferenceProvider extends AbstractSupport implements ReferenceProvider {
	public provideReferences(document: TextDocument, position: Position, options: { includeDeclaration: boolean;}, token: CancellationToken): Promise<Location[]> {
		let req = createRequest<Protocol.FindUsagesRequest>(document, position);
		
        req.OnlyThisFile = false;
		req.ExcludeDefinition = false;

		return this._server.makeRequest<Protocol.QuickFixResponse>(Protocol.FindUsages, req, token).then(res => {
			if (res && Array.isArray(res.QuickFixes)) {
				return res.QuickFixes.map(toLocation);
			}
		});
	}
}