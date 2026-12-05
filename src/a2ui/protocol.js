// =============================================================================
// A2UI (Agent to UI) · motor del protocolo
// =============================================================================
// El agente no devuelve pantallas ni código: devuelve MENSAJES JSON que
// describen una interfaz. Este archivo los aplica sobre un estado en memoria.
// No sabe nada de React Native: solo de datos.
//
// Mensajes soportados (A2UI v1.0, https://a2ui.org):
//   createSurface    crea una superficie (una interfaz independiente)
//   updateComponents agrega o reemplaza componentes de una superficie
//   updateDataModel  escribe un valor en el modelo de datos de la superficie
//   deleteSurface    elimina una superficie
//
// Explicación completa: README-A2UI.md
// =============================================================================

export const A2UI_VERSION = "1.0";

// ---------- JSON Pointer (RFC 6901): "/meals/0/title" ----------

const parsePointer = (path) => {
  if (!path || path === "/") return [];
  return path
    .replace(/^\//, "")
    .split("/")
    .map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~"));
};

export const getAtPath = (data, path) =>
  parsePointer(path).reduce(
    // Object.hasOwn: solo datos propios, no lo que todo objeto hereda
    // (como "constructor").
    (node, key) =>
      node != null && Object.hasOwn(node, key) ? node[key] : undefined,
    data,
  );

// Devuelve una COPIA del modelo con el valor escrito en la ruta (no muta el
// original, para que React detecte el cambio). Un valor null elimina la clave.
export const setAtPath = (data, path, value) => {
  const keys = parsePointer(path);
  if (keys.length === 0) return value ?? {};

  const write = (node, index) => {
    const key = keys[index];
    const copy = Array.isArray(node) ? [...node] : { ...(node ?? {}) };
    if (index === keys.length - 1) {
      if (value == null) {
        if (Array.isArray(copy)) copy.splice(Number(key), 1);
        else delete copy[key];
      } else {
        copy[key] = value;
      }
    } else {
      copy[key] = write(copy[key], index + 1);
    }
    return copy;
  };
  return write(data, 0);
};

// Las rutas que empiezan con "/" son absolutas. Las demás son relativas al
// "scope": el elemento de la lista que se está dibujando (ver plantillas).
export const joinPath = (scope, path) => {
  if (path.startsWith("/")) return path;
  if (!path || path === ".") return scope || "/";
  return `${scope || ""}/${path}`;
};

// Una propiedad puede ser un valor literal ("Hola") o un enlace a datos
// ({ "@path": "/user/name" }). Esta función devuelve el valor final.
export const resolveValue = (value, dataModel, scope = "") => {
  if (
    value &&
    typeof value === "object" &&
    typeof value["@path"] === "string"
  ) {
    return getAtPath(dataModel, joinPath(scope, value["@path"]));
  }
  return value;
};

// Regla del protocolo para mostrar cualquier valor como texto.
export const toText = (value) => {
  if (value == null) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
};

// ---------- Estado: { [surfaceId]: { catalogId, components, dataModel } } ----------

// Los componentes llegan como LISTA PLANA; aquí se guardan en un mapa por id.
// El árbol se arma al dibujar, siguiendo las referencias (children / child).
const mergeComponents = (current, list = []) => {
  const next = { ...current };
  list.forEach((component) => {
    next[component.id] = component;
  });
  return next;
};

// Aplica UN mensaje y devuelve el nuevo estado (función pura, tipo reducer).
export const applyMessage = (surfaces, message) => {
  if (message.createSurface) {
    const { surfaceId, catalogId, components, dataModel } =
      message.createSurface;
    return {
      ...surfaces,
      [surfaceId]: {
        catalogId,
        components: mergeComponents({}, components),
        dataModel: dataModel ?? {},
      },
    };
  }

  if (message.updateComponents) {
    const { surfaceId, components } = message.updateComponents;
    const surface = surfaces[surfaceId];
    if (!surface) return surfaces;
    return {
      ...surfaces,
      [surfaceId]: {
        ...surface,
        components: mergeComponents(surface.components, components),
      },
    };
  }

  if (message.updateDataModel) {
    const { surfaceId, path = "/", value } = message.updateDataModel;
    const surface = surfaces[surfaceId];
    if (!surface) return surfaces;
    return {
      ...surfaces,
      [surfaceId]: {
        ...surface,
        dataModel: setAtPath(surface.dataModel, path, value),
      },
    };
  }

  if (message.deleteSurface) {
    const next = { ...surfaces };
    delete next[message.deleteSurface.surfaceId];
    return next;
  }

  return surfaces;
};
