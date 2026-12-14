'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import AbstractSupport from './abstractProvider';
import * as proto from '../protocol';
import { createRequest, toRange } from '../typeConvertion';
import { DocumentHighlightProvider, DocumentHighlight, DocumentHighlightKind, Uri, CancellationToken, TextDocument, Position, Range } from 'nyx';

export default class OmnisharpDocumentHighlightProvider extends AbstractSupport implements DocumentHighlightProvider {
	public provideDocumentHighlights(resource: TextDocument, position: Position, token: CancellationToken): Promise<DocumentHighlight[]> {
		let req = createRequest<proto.FindUsagesRequest>(resource, position);
		
        req.OnlyThisFile = true;
		req.ExcludeDefinition = false;

		return this._server.makeRequest<proto.QuickFixResponse>(proto.FindUsages, req, token).then(res => {
			if (res && Array.isArray(res.QuickFixes)) {
				return res.QuickFixes.map(OmnisharpDocumentHighlightProvider._asDocumentHighlight);
			}
		});
	}

	private static _asDocumentHighlight(quickFix: proto.QuickFix): DocumentHighlight {
		return new DocumentHighlight(toRange(quickFix), DocumentHighlightKind.Read);
	}
}