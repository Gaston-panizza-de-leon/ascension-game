import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useGameStore } from '../../../store/gameStore';
import { CompactVillagerCard } from '../../../features/village/WorkbenchDashboard/components/CompactVillagerCard/CompactVillagerCard';
import { QuickJobDock } from '../QuickJobDock/QuickJobDock';
import styles from './IdleVillagersDisplay.module.css';

/**
 * Panel flotante con los aldeanos sin trabajo.
 * - Al arrastrar a un aldeano desde aquí aparecen zonas de trabajo al lado,
 *   para asignarlo directamente desde cualquier pestaña.
 * - También se puede soltar en las columnas del Banco de Trabajo.
 * - Soltar aquí a un aldeano con trabajo lo deja ocioso.
 * - La cabecera pliega/despliega el panel (estado `isIdlePanelSuppressed`).
 */
export const IdleVillagersDisplay = () => {
  const villagers = useGameStore((state) => state.villagers);
  const isCollapsed = useGameStore((state) => state.isIdlePanelSuppressed);
  const setCollapsed = useGameStore((state) => state.setIdlePanelSuppressed);

  // Solo se recalcula cuando cambia la lista de aldeanos
  const idleVillagers = useMemo(
    () => villagers.filter((v) => v.assignedTask === null),
    [villagers]
  );

  const { setNodeRef, isOver, active } = useDroppable({ id: 'idle-panel' });

  // Mientras se arrastra a un aldeano con trabajo, el panel se muestra como zona para desasignarlo
  const isDraggingEmployed = Boolean(active?.data.current?.villager?.assignedTask);
  // Mientras se arrastra desde este panel se muestran las zonas de asignación rápida
  const isDraggingFromPanel = active?.id.toString().startsWith('idle-villager-') ?? false;

  // Sin aldeanos ociosos no mostramos nada, salvo que haga falta como zona de soltado
  if (idleVillagers.length === 0 && !isDraggingEmployed) {
    return null;
  }

  const panelClass = [
    styles.panel,
    isDraggingEmployed ? styles.dropTarget : '',
    isDraggingEmployed && isOver ? styles.over : '',
  ].join(' ');

  return (
    <>
      {isDraggingFromPanel && <QuickJobDock />}
      <aside ref={setNodeRef} className={panelClass} aria-label="Aldeanos ociosos">
        <button
          type="button"
          className={styles.header}
          onClick={() => setCollapsed(!isCollapsed)}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Mostrar aldeanos ociosos' : 'Ocultar aldeanos ociosos'}
        >
          <span>Ociosos ({idleVillagers.length})</span>
          <span className={styles.chevron} aria-hidden>{isCollapsed ? '▸' : '▾'}</span>
        </button>

        {!isCollapsed && (
          <>
            {idleVillagers.length > 0 ? (
              <ul className={styles.villagerList}>
                {idleVillagers.map((villager) => (
                  <li key={villager.id}>
                    <CompactVillagerCard villager={villager} dragIdPrefix="idle-villager" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.hint}>Suelta aquí para dejarlo ocioso</p>
            )}
            {idleVillagers.length > 0 && (
              <p className={styles.hint}>
                Arrástralos para asignarles un trabajo
              </p>
            )}
          </>
        )}
      </aside>
    </>
  );
};

export default IdleVillagersDisplay;
