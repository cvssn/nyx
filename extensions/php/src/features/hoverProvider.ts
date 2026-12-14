'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import { HoverProvider, Hover, MarkedString, TextDocument, CancellationToken, Range, Position } from 'nyx';
import phpGlobals = require('./phpGlobals');

export default class PHPHoverProvider implements HoverProvider {
	public provideHover(document: TextDocument, position: Position, token: CancellationToken): Hover {
		let wordRange = document.getWordRangeAtPosition(position);
		
        if (!wordRange) {
			return;
		}

		let name = document.getText(wordRange);

		var entry = phpGlobals.globalfunctions[name] || phpGlobals.compiletimeconstants[name] || phpGlobals.globalvariables[name] || phpGlobals.keywords[name];
		
        if (entry && entry.description) {
			let signature = name + (entry.signature || '');
			let contents: MarkedString[] = [entry.description, { language: 'php', value: signature }];
		
            return new Hover(contents, wordRange);
		}
	}
}