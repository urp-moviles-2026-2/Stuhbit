// =============================================================================
// A2UI · catálogo de la app
// =============================================================================
// El catálogo es el CONTRATO entre el agente y la app: la lista de componentes
// que el agente puede pedir y las propiedades que acepta cada uno. Todo lo que
// no esté aquí se rechaza, así el agente nunca dibuja algo que la app no
// controle.
//
// Cada entrada tiene:
//   description  lo que se le explica al modelo en el prompt
//   schema       la validación (Zod) de lo que el modelo devuelve
//
// Este archivo no importa React Native: cómo se DIBUJA cada componente está
// en presenters.js.
// =============================================================================

import { z } from "zod";
import { A2UI_VERSION, applyMessage, getAtPath, joinPath } from "./protocol";

// Identifica este catálogo. Es solo un nombre acordado entre agente y app:
// no tiene que ser una URL que exista.
export const CATALOG_ID = "urn:stuhbit:a2ui:catalog:v1";

// ---------- Tipos comunes del protocolo ----------

// Los ids se usan como claves de objetos. Nombres como "constructor" o
// "__proto__" ya existen en cualquier objeto de JavaScript, y aceptarlos
// permitiría saltarse las comprobaciones (parecerían ids que "ya existen").
const notReserved = (id) => !(id in {});

const ComponentId = z
  .string()
  .regex(/^[A-Za-z_][A-Za-z0-9_]*$/, "id inválido: usa letras, números y _")
  .refine(notReserved, "id reservado: usa otro nombre");

// Valor literal o enlace a datos: "Hola" | { "@path": "/titulo" }
const DynamicString = z.union([
  z.string(),
  z.object({ "@path": z.string() }).strict(),
]);

// Hijos fijos (["a", "b"]) o plantilla repetida por cada elemento de una
// lista del modelo de datos ({ path: "/blocks", componentId: "tarjeta" }).
const ChildList = z.union([
  z.array(ComponentId),
  z.object({ path: z.string(), componentId: ComponentId }).strict(),
]);

const Action = z
  .object({
    event: z
      .object({
        name: z.string().min(1),
        userMessage: DynamicString.optional(),
        context: z.record(z.string(), z.any()).optional(),
      })
      .strict(),
  })
  .strict();

// ---------- Componentes ----------
// Solo lo que el chat necesita. Un catálogo corto es más fácil de respetar
// para el modelo y deja menos formas de equivocarse.

export const catalog = {
  // ---- Básicos ----
  Text: {
    description:
      'Texto simple, sin Markdown. Props: text (string o {"@path"}).',
    schema: z.object({ text: DynamicString }),
  },
  Column: {
    description:
      'Apila hijos en vertical. Props: children (lista de ids, o plantilla {"path", "componentId"} para repetir un componente por cada elemento de una lista de datos).',
    schema: z.object({ children: ChildList }),
  },
  Row: {
    description:
      "Coloca hijos en horizontal (hace salto de línea si no caben). Props: children. Úsalo para agrupar botones.",
    schema: z.object({ children: ChildList }),
  },
  Divider: {
    description: "Línea separadora horizontal. Sin props.",
    schema: z.object({}),
  },
  Button: {
    description:
      'Botón. Props: label (texto del botón), action ({"event": {"name", "userMessage", "context"}}).',
    schema: z.object({ label: DynamicString, action: Action }),
  },

  // ---- Propios de Stuhbit ----
  // El agente solo indica QUÉ mostrar (un id); los datos los pone la app, así
  // el modelo no puede inventar horarios, estados ni títulos.
  Subtitle: {
    description:
      "Encabezado de sección. Props: text. Úsalo como título de una lista de bloques o apuntes.",
    schema: z.object({ text: DynamicString }),
  },
  BlockCard: {
    description:
      "Tarjeta de un bloque de estudio del cronograma: título, curso, día, horario y estado; al tocarla abre el detalle del bloque. Props: blockId (id de un bloque de la lista). Úsalo SIEMPRE para mostrar bloques.",
    schema: z.object({ blockId: DynamicString }),
  },
  NoteCard: {
    description:
      "Tarjeta de un apunte: título, curso y formato; al tocarla abre el apunte. Props: noteId (id de un apunte de la lista). Úsalo SIEMPRE para mostrar apuntes.",
    schema: z.object({ noteId: DynamicString }),
  },
  ProgressSummary: {
    description:
      "Resumen del progreso del usuario: bloques completados, en curso y pendientes, y tiempo enfocado. Sin props: la app calcula los números reales. Úsalo cuando pregunten cómo van, su avance o su progreso.",
    schema: z.object({}),
  },
};

// ---------- Acciones ----------
// Contrato de eventos: los nombres que la app sabe resolver por sí misma.
// Cualquier otro nombre se envía al agente como un nuevo turno de la charla.
export const LOCAL_ACTIONS = {
  openBlock: 'Abre el detalle de un bloque. context: {"blockId"}.',
  startFocus: 'Abre el modo Enfoque con ese bloque. context: {"blockId"}.',
  completeBlock: 'Marca el bloque como completado. context: {"blockId"}.',
  openNote: 'Abre un apunte. context: {"noteId"}.',
  openFeature:
    'Abre la pantalla de una funcionalidad de la app. context: {"featureId"} (un id de FUNCIONALIDADES).',
};

// ---------- Validación ----------
// El modelo NO está obligado a respetar el esquema: puede equivocarse. Por eso
// todo mensaje se valida antes de dibujarlo. Los errores usan el formato del
// protocolo para poder devolvérselos al modelo y que se corrija.

const error = (surfaceId, path, message) => ({
  code: "VALIDATION_FAILED",
  surfaceId,
  path,
  message,
});

const validateComponents = (surfaceId, components, basePath, errors) => {
  components.forEach((component, index) => {
    const path = `${basePath}/${index}`;
    const idCheck = ComponentId.safeParse(component?.id);
    if (!idCheck.success) {
      errors.push(
        error(surfaceId, `${path}/id`, idCheck.error.issues[0].message),
      );
    }
    const type = component?.component;
    // Object.hasOwn: solo cuentan las entradas propias del catálogo.
    const entry =
      typeof type === "string" && Object.hasOwn(catalog, type)
        ? catalog[type]
        : null;
    if (!entry) {
      errors.push(
        error(
          surfaceId,
          `${path}/component`,
          `"${type}" no existe en el catálogo. Disponibles: ${Object.keys(catalog).join(", ")}`,
        ),
      );
      return;
    }
    const { id, component: _type, ...props } = component;
    const result = entry.schema.strict().safeParse(props);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        errors.push(
          error(surfaceId, [path, ...issue.path].join("/"), issue.message),
        );
      });
    }
  });
};

// Tope de componentes que puede llegar a dibujar una superficie, contando
// las repeticiones de las plantillas.
const MAX_NODES = 200;

const childRefs = (component) => {
  const { children } = component;
  if (Array.isArray(children)) return children;
  return children ? [children.componentId] : [];
};

// Revisa el árbol completo de una superficie: que exista "root", que todo id
// referenciado como hijo haya llegado, que no haya ciclos (a -> b -> a) y que
// no sea desmesurado. Así el renderer puede recorrerlo sin protegerse.
const validateTree = (surfaceId, { components, dataModel }, errors) => {
  const before = errors.length;
  const fail = (id, message) =>
    errors.push(error(surfaceId, `/components/${id}`, message));

  if (!Object.hasOwn(components, "root")) {
    errors.push(
      error(surfaceId, "/components", 'Falta el componente con id "root"'),
    );
  }

  // Referencias rotas y ciclos. `trail` es el camino desde donde se empezó.
  const done = new Set();
  const visit = (id, trail) => {
    if (trail.includes(id)) {
      fail(id, `Referencia circular: ${[...trail, id].join(" -> ")}`);
      return;
    }
    if (done.has(id)) return;
    done.add(id);
    childRefs(components[id]).forEach((ref) => {
      if (Object.hasOwn(components, ref)) visit(ref, [...trail, id]);
      else fail(id, `Referencia a un id inexistente: "${ref}"`);
    });
  };
  Object.keys(components).forEach((id) => visit(id, []));
  if (errors.length > before) return;

  // Tamaño: se recorre igual que el renderer, repitiendo cada plantilla por
  // los elementos de su lista, y se corta al agotar el presupuesto.
  let budget = MAX_NODES;
  const count = (id, scope) => {
    budget -= 1;
    if (budget < 0) return;
    const { children } = components[id];
    if (Array.isArray(children)) {
      children.forEach((childId) => count(childId, scope));
    } else if (children) {
      const listPath = joinPath(scope, children.path);
      const items = getAtPath(dataModel, listPath);
      if (!Array.isArray(items)) return;
      for (let index = 0; index < items.length && budget >= 0; index++) {
        count(children.componentId, `${listPath}/${index}`);
      }
    }
  };
  count("root", "");
  if (budget < 0) {
    fail(
      "root",
      `La interfaz es demasiado grande (máximo ${MAX_NODES} componentes, contando las repeticiones de las plantillas)`,
    );
  }
};

// ---------- Mensajes ----------
// El cuerpo de cada tipo de mensaje. `components` se valida aparte, contra
// el catálogo (validateComponents).

const SurfaceId = z
  .string()
  .min(1)
  .refine(notReserved, "surfaceId reservado: usa otro nombre");

const MESSAGES = {
  createSurface: z.object({
    surfaceId: SurfaceId,
    catalogId: z.literal(CATALOG_ID, `catalogId debe ser "${CATALOG_ID}"`),
    components: z.array(z.any()).optional(),
    dataModel: z.record(z.string(), z.any()).optional(),
  }),
  updateComponents: z.object({
    surfaceId: SurfaceId,
    components: z.array(z.any()),
  }),
  updateDataModel: z.object({
    surfaceId: SurfaceId,
    path: z
      .string()
      .regex(/^\//, 'path debe empezar con "/"')
      .refine(
        (path) => path.split("/").every(notReserved),
        "path usa un nombre reservado",
      )
      .optional(),
    value: z.any().optional(),
  }),
  deleteSurface: z.object({ surfaceId: SurfaceId }),
};

const MESSAGE_TYPES = Object.keys(MESSAGES);

// Valida los mensajes y, si TODOS son válidos, los aplica.
//   surfaces: el estado actual, para validar contra lo que ya existe
// Devuelve { errors, surfaces }: con errores, `surfaces` es el mismo estado
// que entró (no se aplica nada); sin errores, es el estado resultante.
export const validateMessages = (messages, surfaces = {}) => {
  if (!Array.isArray(messages)) {
    return {
      errors: [error(undefined, "/", "Se esperaba una lista de mensajes A2UI")],
      surfaces,
    };
  }

  const errors = [];
  const touched = new Set();
  let next = surfaces;

  messages.forEach((message, index) => {
    if (message?.version !== A2UI_VERSION) {
      errors.push(
        error(
          undefined,
          `/${index}/version`,
          `version debe ser "${A2UI_VERSION}"`,
        ),
      );
    }
    const types = MESSAGE_TYPES.filter((type) => message?.[type] !== undefined);
    if (types.length !== 1) {
      errors.push(
        error(
          undefined,
          `/${index}`,
          `Cada mensaje lleva exactamente una clave de: ${MESSAGE_TYPES.join(", ")}`,
        ),
      );
      return;
    }
    const type = types[0];
    const path = `/${index}/${type}`;

    const body = MESSAGES[type].safeParse(message[type]);
    if (!body.success) {
      body.error.issues.forEach((issue) => {
        errors.push(
          error(
            message[type]?.surfaceId,
            [path, ...issue.path].join("/"),
            issue.message,
          ),
        );
      });
      return;
    }
    const { surfaceId, components } = body.data;

    // Crear exige que la superficie no exista; lo demás, que exista.
    const exists = Object.hasOwn(next, surfaceId);
    if (type === "createSurface" && exists) {
      errors.push(
        error(
          surfaceId,
          `${path}/surfaceId`,
          "Ya existe una superficie con ese id",
        ),
      );
    }
    if (type !== "createSurface" && !exists) {
      errors.push(
        error(
          surfaceId,
          `${path}/surfaceId`,
          "No existe una superficie con ese id",
        ),
      );
    }
    if (components)
      validateComponents(surfaceId, components, `${path}/components`, errors);

    if (errors.length === 0) {
      next = applyMessage(next, message);
      touched.add(surfaceId);
    }
  });

  // Si cada mensaje es válido por separado, se revisa el árbol resultante.
  if (errors.length === 0) {
    touched.forEach((surfaceId) => {
      if (next[surfaceId]) validateTree(surfaceId, next[surfaceId], errors);
    });
  }
  return { errors, surfaces: errors.length > 0 ? surfaces : next };
};
