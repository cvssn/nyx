'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import AbstractSupport from './abstractProvider';
import * as Protocol from '../protocol';
import { createRequest, toLocation } from '../typeConvertion';
import { Uri, TextDocument, Position, Location, CancellationToken, DefinitionProvider } from 'nyx';

export default class CSharpDefinitionProvider extends AbstractSupport implements DefinitionProvider {
	public provideDefinition(document: TextDocument, position: Position, token: CancellationToken): Promise<Location> {
		let req = createRequest(document, position);

		return this._server.makeRequest<Protocol.ResourceLocation>(Protocol.GoToDefinition, req, token).then(value => {
			if (value && value.FileName) {
				return toLocation(value);
			}
		});
	}
}