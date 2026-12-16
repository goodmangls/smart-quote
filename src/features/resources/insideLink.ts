import { createContext } from 'react';

/** True inside a Markdown link. A link cannot hold another one, so the credit of
 *  a linked photo is plain text. */
export const InsideLink = createContext(false);
