import { createSlice, nanoid } from "@reduxjs/toolkit";

export const STATUS = {
  PENDIENTE: "pendiente",
  EN_CURSO: "en curso",
  COMPLETADO: "completado",
};

const initialState = { items: [], totalFocusSeconds: 0 };

const scheduleSlice = createSlice({
  name: "schedule",
  initialState,
  reducers: {
    addBlock: {
      reducer(state, action) {
        state.items.unshift(action.payload);
      },
      prepare(datos = {}) {
        return {
          payload: {
            id: datos.id || nanoid(),
            title: datos.titulo || datos.title,
            course: datos.curso || datos.course,
            courseId: datos.courseId || datos.course_id || null,
            noteId: datos.noteId || datos.note_id || null,
            noteTitle: datos.noteTitle || datos.note_title || null,
            focusMode: datos.focusMode || "pomodoro",
            type: datos.tipo || datos.type || "clase",
            day: datos.dia || datos.day || "Lunes",
            startTime: datos.horaInicio || datos.startTime || "08:00",
            endTime: datos.horaFin || datos.endTime || "10:00",
            status: STATUS.PENDIENTE,
            notes: datos.notes || "",
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    updateBlock(state, action) {
      const { id, ...changes } = action.payload;
      const block = state.items.find((i) => i.id === id);
      if (block) Object.assign(block, changes);
    },
    deleteBlock(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    hydrateBlocks(state, action) {
      const p = action.payload;
      if (Array.isArray(p)) {
        state.items = p;
      } else if (p && Array.isArray(p.items)) {
        state.items = p.items;
        if (typeof p.totalFocusSeconds === "number") {
          state.totalFocusSeconds = p.totalFocusSeconds;
        }
      }
    },
    addFocusSeconds(state, action) {
      const s = Number(action.payload) || 0;
      if (s > 0) state.totalFocusSeconds += s;
    },
    resetSchedule: () => initialState, // para el logout
  },
});

export const {
  addBlock,
  updateBlock,
  deleteBlock,
  hydrateBlocks,
  addFocusSeconds,
  resetSchedule,
} = scheduleSlice.actions;

export const selectAllBlocks = (s) => s.schedule.items;
export const selectBlockById = (id) => (s) =>
  s.schedule.items.find((i) => i.id === id);
export const selectPendingBlocksCount = (s) =>
  s.schedule.items.filter((i) => i.status === STATUS.PENDIENTE).length;
export const selectCompletedBlocksCount = (s) =>
  s.schedule.items.filter((i) => i.status === STATUS.COMPLETADO).length;
export const selectTotalFocusSeconds = (s) => s.schedule.totalFocusSeconds || 0;

export default scheduleSlice.reducer;
