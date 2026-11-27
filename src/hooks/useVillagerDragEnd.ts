import { useCallback } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import { useGameStore } from "../store/gameStore";
import type { Villager, VillagerTask } from "../store/slices/villagersSlice";

/** Zonas de soltado que desasignan al aldeano (lo dejan ocioso). */
export const UNASSIGN_DROP_IDS = ["unemployed", "idle-panel"];

/** Prefijo de las zonas de asignación rápida del panel de ociosos (p. ej. "quick-chop"). */
export const QUICK_JOB_PREFIX = "quick-";

/**
 * Lógica compartida para asignar trabajos arrastrando aldeanos.
 * La usan tanto el Banco de Trabajo como el panel flotante de ociosos.
 */
export const useVillagerDragEnd = () => {
  return useCallback((event: DragEndEvent) => {
    const { over, active } = event;
    const villager = active.data.current?.villager as Villager | undefined;
    if (!villager) return;

    const state = useGameStore.getState();
    const { assignTaskToVillager, villagers, trees, playerTask } = state;

    // Si no se suelta sobre una columna válida, o sobre una zona de "ociosos", se desasigna
    if (!over || UNASSIGN_DROP_IDS.includes(over.id.toString())) {
      if (villager.assignedTask) assignTaskToVillager(villager.id, null);
      return;
    }

    const isTreeFree = (treeId: number) =>
      !villagers.some(
        (v) => v.id !== villager.id && v.assignedTask?.targetId === treeId
      ) && playerTask?.targetId !== treeId;

    let task: VillagerTask | null = null;
    // Las zonas rápidas ("quick-chop") equivalen a las columnas del Banco de Trabajo ("chop")
    const jobId = over.id.toString().replace(QUICK_JOB_PREFIX, "");

    switch (jobId) {
      case "explore":
        task = { type: "exploration" };
        break;
      case "chop": {
        const freeWoodTree = trees.find(
          (t) => t.taskType === "wood" && isTreeFree(t.id)
        );
        if (freeWoodTree) task = { type: "wood", targetId: freeWoodTree.id };
        break;
      }
      case "gather": {
        const freeFoodTree = trees.find(
          (t) => t.taskType === "food" && isTreeFree(t.id)
        );
        if (freeFoodTree) task = { type: "food", targetId: freeFoodTree.id };
        break;
      }
      case "construction": {
        // Solo asignamos la tarea si hay una construcción activa
        if (state.activeConstruction) task = { type: "construction" };
        break;
      }
    }

    // Soltarlo en la columna en la que ya estaba no cambia nada
    if (task && task.type !== villager.assignedTask?.type) {
      assignTaskToVillager(villager.id, task);
    }
  }, []);
};
