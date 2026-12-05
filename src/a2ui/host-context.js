import { createContext } from "react";

// Lo que la app (el "host") pone a disposición de los componentes propios del
// catálogo: los bloques del cronograma y los apuntes, que BlockCard y NoteCard
// buscan por id.
export const A2UIHostContext = createContext({ blocks: [], notes: [] });
