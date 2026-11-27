import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { GiCompass, GiWoodAxe, GiFruitTree, GiHammerNails } from 'react-icons/gi';
import { useGameStore } from '../../../store/gameStore';
import { QUICK_JOB_PREFIX } from '../../../hooks/useVillagerDragEnd';
import styles from './QuickJobDock.module.css';

interface QuickJobTargetProps {
  jobId: string;
  label: string;
  icon: ReactNode;
  detail?: string;
  disabled?: boolean;
}

const QuickJobTarget = ({ jobId, label, icon, detail, disabled = false }: QuickJobTargetProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `${QUICK_JOB_PREFIX}${jobId}`,
    disabled,
  });

  const className = [
    styles.target,
    disabled ? styles.disabled : '',
    isOver && !disabled ? styles.over : '',
  ].join(' ');

  return (
    <div ref={setNodeRef} className={className}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{label}</span>
      {detail && <span className={styles.detail}>{detail}</span>}
    </div>
  );
};

/**
 * Zonas de trabajo que aparecen junto al panel de ociosos mientras se arrastra
 * a un aldeano desde él. Permiten asignar cualquier trabajo desde cualquier pestaña.
 */
export const QuickJobDock = () => {
  const villagers = useGameStore((state) => state.villagers);
  const trees = useGameStore((state) => state.trees);
  const playerTask = useGameStore((state) => state.playerTask);
  const activeConstruction = useGameStore((state) => state.activeConstruction);

  // Árboles libres = asignados a ese tipo de tarea y sin nadie trabajándolos
  const isTreeTaken = (treeId: number) =>
    playerTask?.targetId === treeId ||
    villagers.some((v) => v.assignedTask?.targetId === treeId);
  const freeTrees = (type: 'wood' | 'food') =>
    trees.filter((t) => t.taskType === type && !isTreeTaken(t.id)).length;

  const freeWood = freeTrees('wood');
  const freeFood = freeTrees('food');

  return (
    <div className={styles.dock} role="group" aria-label="Asignar trabajo">
      <div className={styles.title}>Suelta en un trabajo</div>
      <QuickJobTarget jobId="explore" label="Explorar" icon={<GiCompass />} />
      <QuickJobTarget
        jobId="chop"
        label="Talar"
        icon={<GiWoodAxe />}
        detail={freeWood > 0 ? `${freeWood} libres` : 'Sin árboles'}
        disabled={freeWood === 0}
      />
      <QuickJobTarget
        jobId="gather"
        label="Recolectar"
        icon={<GiFruitTree />}
        detail={freeFood > 0 ? `${freeFood} libres` : 'Sin árboles'}
        disabled={freeFood === 0}
      />
      <QuickJobTarget
        jobId="construction"
        label="Construir"
        icon={<GiHammerNails />}
        detail={activeConstruction ? undefined : 'Sin obra activa'}
        disabled={!activeConstruction}
      />
    </div>
  );
};

export default QuickJobDock;
