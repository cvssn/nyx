'*-----------------------------------------------*'
'* copyright (c) cavassani. all rights reserved. *'
'*  licensed under mit license. see license.txt  *'
'*-----------------------------------------------*'

'use strict';

var _regExp = /<(\S*?).*?>((.|\r|\n)*?)<\/\1>/;

/**
 * remove tags xml da string
 */
export function plain(doc: string): string {
    if (!doc) {
        return doc;
    }

    var newDoc: string;

    while (true) {
        newDoc = doc.replace(_regExp, (m, g1, g2, g3) => g2);

        if (newDoc === doc) {
            break;
        }

        doc = newDoc;
    }

    return newDoc;
}