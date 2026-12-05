// =============================================================================
// A2UI · renderer
// =============================================================================
// Convierte una superficie (componentes en lista plana + modelo de datos) en
// un árbol de componentes nativos. Empieza en el componente "root" y sigue
// las referencias a hijos. Solo recibe superficies ya validadas (catalog.js),
// así que puede recorrer el árbol sin protegerse de ciclos.
// =============================================================================

import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";
import { A2UIHostContext } from "./host-context";
import { presenters } from "./presenters";
import { getAtPath, joinPath, resolveValue, toText } from "./protocol";

function Notice({ text }) {
  return <Text style={styles.notice}>{text}</Text>;
}

// Dibuja UN componente. `scope` es la ruta del elemento de lista dentro del
// que se está dibujando ("" si no está dentro de una plantilla).
function Node({ id, scope, surface, surfaceId, onAction }) {
  const component = surface.components[id];
  if (!component) {
    return <Notice text={`[componente no disponible: ${id}]`} />;
  }
  const Presenter = presenters[component.component];
  if (!Presenter) {
    return <Notice text={`[componente desconocido: ${component.component}]`} />;
  }

  const resolve = (value) => resolveValue(value, surface.dataModel, scope);

  const renderChild = (childId, childScope = scope, key = childId) => (
    <Node
      key={key}
      id={childId}
      scope={childScope}
      surface={surface}
      surfaceId={surfaceId}
      onAction={onAction}
    />
  );

  const renderChildren = (childList) => {
    // Hijos fijos: ["titulo", "boton"]
    if (Array.isArray(childList)) {
      return childList.map((childId) => renderChild(childId));
    }
    // Plantilla: se repite `componentId` una vez por cada elemento del arreglo
    // en `path`. Dentro, las rutas relativas apuntan a ese elemento.
    if (childList?.componentId) {
      const listPath = joinPath(scope, childList.path);
      const items = getAtPath(surface.dataModel, listPath);
      if (!Array.isArray(items)) return null;
      return items.map((_, index) =>
        renderChild(childList.componentId, `${listPath}/${index}`, index),
      );
    }
    return null;
  };

  // Arma el mensaje "action" del protocolo (app -> agente) y se lo entrega a
  // la pantalla. Los enlaces a datos del contexto se resuelven en este momento.
  const dispatch = (action) => {
    const event = action?.event;
    if (!event) return;
    const context = {};
    Object.entries(event.context ?? {}).forEach(([key, value]) => {
      context[key] = resolve(value);
    });
    onAction?.({
      name: event.name,
      surfaceId,
      sourceComponentId: id,
      timestamp: new Date().toISOString(),
      userMessage: event.userMessage
        ? toText(resolve(event.userMessage))
        : undefined,
      context,
    });
  };

  return (
    <Presenter
      props={component}
      resolve={resolve}
      renderChildren={renderChildren}
      dispatch={dispatch}
    />
  );
}

// Props:
//   surface, surfaceId  la superficie a dibujar y su id
//   host                datos de la app para los componentes propios del
//                       catálogo: { blocks, notes }
//   onAction(action)    lo que el usuario tocó dentro de la superficie
function A2UISurface({ surface, surfaceId, host, onAction }) {
  if (!surface?.components?.root) return null;
  return (
    <A2UIHostContext.Provider value={host}>
      <View style={styles.surface}>
        <Node
          id="root"
          scope=""
          surface={surface}
          surfaceId={surfaceId}
          onAction={onAction}
        />
      </View>
    </A2UIHostContext.Provider>
  );
}

export default A2UISurface;

const styles = StyleSheet.create({
  surface: { alignSelf: "stretch" },
  notice: { fontSize: 12, fontStyle: "italic", color: colors.textSecondary },
});
