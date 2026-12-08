'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

import * as proto from './protocol';
import * as nyx from 'nyx';

export function toLocation(location: proto.ResourceLocation): nyx.Location {
    let { FileName, Line, Column } = location;

    return new nyx.Location(nyx.Uri.file(FileName), new nyx.Position(Line - 1, Column - 1));
}

export function toRange(rangeLike: { Line: number; Column: number; EndLine: number; EndColumn: number;}): nyx.Range {
	let {Line, Column, EndLine, EndColumn} = rangeLike;
	
    return new nyx.Range(Line - 1, Column - 1, EndLine - 1, EndColumn - 1);
}

export function toRange2(rangeLike: { StartLine: number; StartColumn: number; EndLine: number; EndColumn: number;}): nyx.Range {
	let {StartLine, StartColumn, EndLine, EndColumn} = rangeLike;
	
    return new nyx.Range(StartLine - 1, StartColumn - 1, EndLine - 1, EndColumn - 1);
}

export function createRequest<T extends proto.Request>(document: nyx.TextDocument, where: nyx.Position | nyx.Range, includeBuffer: boolean = false): T {
    let Line: number, Column: number;

    if (where instanceof nyx.Position) {
        Line = where.line + 1;
        Column = where.character + 1;
    } else if (where instanceof nyx.Range) {
        Line = where.start.line + 1;
        Column = where.start.character + 1;
    }

    let request: proto.Request = {
        Filename: document.fileName,
        Buffer: includeBuffer ? document.getText() : undefined,
        Line,
        Column
    };

    return <T>request;
}

export function toDocumentSymbol(bucket: nyx.SymbolInformation[], node: proto.Node, containerLabel?: string): void {
    let ret = new nyx.SymbolInformation(node.Location.Text, kinds[node.Kind], toRange(node.Location), undefined, containerLabel);

	if (node.ChildNodes) {
		for (let child of node.ChildNodes) {
			toDocumentSymbol(bucket, child, ret.name)
		}
	}

	bucket.push(ret);
}

var kinds: {
    [kind: string]: nyx.SymbolKind;
} = Object.create(null);

kinds['NamespaceDeclaration'] = nyx.SymbolKind.Namespace;
kinds['ClassDeclaration'] = nyx.SymbolKind.Class;
kinds['FieldDeclaration'] = nyx.SymbolKind.Field;
kinds['PropertyDeclaration'] = nyx.SymbolKind.Property;
kinds['EventFieldDeclaration'] = nyx.SymbolKind.Property;
kinds['MethodDeclaration'] = nyx.SymbolKind.Method;
kinds['EnumDeclaration'] = nyx.SymbolKind.Enum;
kinds['StructDeclaration'] = nyx.SymbolKind.Enum;
kinds['EnumMemberDeclaration'] = nyx.SymbolKind.Property;
kinds['InterfaceDeclaration'] = nyx.SymbolKind.Interface;
kinds['VariableDeclaration'] = nyx.SymbolKind.Variable;