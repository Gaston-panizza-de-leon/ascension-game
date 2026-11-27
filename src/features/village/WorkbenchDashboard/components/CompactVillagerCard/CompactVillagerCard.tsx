import { useDraggable } from "@dnd-kit/core";
import styles from "./CompactVillagerCard.module.css";
import type { Villager } from "../../../../../store/slices/villagersSlice";
import villagerMImage from "@assets/villagers/villagerMReduced.png";
import villagerFImage from "@assets/villagers/villagerFReduced.png";

interface VillagerPillProps {
  villager: Villager;
  isOverlay?: boolean;
}

/** Vista de la "píldora" del aldeano, sin lógica de arrastre. */
export const VillagerPill = ({ villager, isOverlay = false }: VillagerPillProps) => (
  <div className={`${styles.card} ${isOverlay ? styles.overlay : ""}`}>
    <img
      src={villager.sex === "male" ? villagerMImage : villagerFImage}
      alt="Aldeano"
      className={styles.workerIcon}
    />
    <span className={styles.villagerName}>{villager.name}</span>
  </div>
);

interface CompactVillagerCardProps {
  villager: Villager;
  /** Prefijo del id de arrastre; debe ser distinto si el aldeano aparece en varios sitios. */
  dragIdPrefix?: string;
}

export const CompactVillagerCard = ({
  villager,
  dragIdPrefix = "villager",
}: CompactVillagerCardProps) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `${dragIdPrefix}-${villager.id}`,
    data: { villager }, // Pasamos el aldeano completo en los datos
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`${styles.draggable} ${isDragging ? styles.dragging : ""}`}
      title={`Arrastra a ${villager.name} a un trabajo`}
    >
      <VillagerPill villager={villager} />
    </div>
  );
};
