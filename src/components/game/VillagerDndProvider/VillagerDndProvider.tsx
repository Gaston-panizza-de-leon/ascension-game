import { useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useVillagerDragEnd } from "../../../hooks/useVillagerDragEnd";
import type { Villager } from "../../../store/slices/villagersSlice";
import { VillagerPill } from "../../../features/village/WorkbenchDashboard/components/CompactVillagerCard/CompactVillagerCard";

/**
 * Contexto de arrastre global: permite arrastrar aldeanos desde el panel
 * flotante de ociosos hasta las columnas del Banco de Trabajo.
 */
export const VillagerDndProvider = ({ children }: { children: ReactNode }) => {
  const handleDragEnd = useVillagerDragEnd();
  const [draggedVillager, setDraggedVillager] = useState<Villager | null>(null);

  // Una pequeña distancia mínima evita que un simple clic inicie un arrastre
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const onDragStart = (event: DragStartEvent) => {
    setDraggedVillager(
      (event.active.data.current?.villager as Villager | undefined) ?? null
    );
  };

  const onDragEnd = (event: DragEndEvent) => {
    setDraggedVillager(null);
    handleDragEnd(event);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDraggedVillager(null)}
    >
      {children}
      {/* La vista previa se dibuja encima de todo, incluso fuera de paneles con scroll */}
      <DragOverlay zIndex={2000}>
        {draggedVillager ? <VillagerPill villager={draggedVillager} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default VillagerDndProvider;
