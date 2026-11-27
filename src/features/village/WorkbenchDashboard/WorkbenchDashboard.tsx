import { useGameStore } from "../../../store/gameStore";
import { CompactVillagerCard } from "./components/CompactVillagerCard/CompactVillagerCard";
import { JobColumn } from "./components/JobColumn/JobColumn";
import styles from "./WorkbenchDashboard.module.css";
import { GiCompass, GiWoodAxe, GiFruitTree, GiHammerNails} from "react-icons/gi";

// El DndContext vive en <VillagerDndProvider> (App.tsx) para que también se
// puedan arrastrar aldeanos desde el panel flotante de ociosos.
const WorkbenchDashboard = () => {
  const villagers = useGameStore((state) => state.villagers);
  const trees = useGameStore((state) => state.trees);
  const activeConstruction = useGameStore((state) => state.activeConstruction);

  // Filtramos aldeanos por estado
  const unemployedVillagers = villagers.filter((v) => !v.assignedTask);
  const employedVillagers = villagers.filter((v) => v.assignedTask);

  // Lógica para saber si las columnas de tala/recolección están llenas
  const woodTrees = trees.filter((t) => t.taskType === "wood");
  const foodTrees = trees.filter((t) => t.taskType === "food");
  const woodJobsOccupied = employedVillagers.filter(
    (v) => v.assignedTask?.type === "wood"
  ).length;
  const foodJobsOccupied = employedVillagers.filter(
    (v) => v.assignedTask?.type === "food"
  ).length;
  const isWoodColumnFull = woodJobsOccupied >= woodTrees.length;
  const isFoodColumnFull = foodJobsOccupied >= foodTrees.length;

  return (
    <div className={styles.container}>
      <JobColumn id="unemployed" title="Desempleados">
        {unemployedVillagers.map((v) => (
          <CompactVillagerCard key={v.id} villager={v} />
        ))}
      </JobColumn>

      <div className={styles.separator}></div>

      <div className={styles.jobsArea}>
        <JobColumn id="explore" title="Explorar" icon={<GiCompass />}>
          {employedVillagers
            .filter((v) => v.assignedTask?.type === "exploration")
            .map((v) => (
              <CompactVillagerCard key={v.id} villager={v} />
            ))}
        </JobColumn>
        <JobColumn id="chop" title="Talar" icon={<GiWoodAxe />} isFull={isWoodColumnFull}>
          {employedVillagers
            .filter((v) => v.assignedTask?.type === "wood")
            .map((v) => (
              <CompactVillagerCard key={v.id} villager={v} />
            ))}
        </JobColumn>
        <JobColumn
          id="gather"
          title="Recolectar"
          icon={<GiFruitTree />}
          isFull={isFoodColumnFull}
        >
          {employedVillagers
            .filter((v) => v.assignedTask?.type === "food")
            .map((v) => (
              <CompactVillagerCard key={v.id} villager={v} />
            ))}
        </JobColumn>
        <JobColumn
          id="construction"
          title="Construir"
          icon={<GiHammerNails />}
          // La columna está "llena" (deshabilitada) si NO hay una construcción activa
          isFull={!activeConstruction}
        >
          {employedVillagers
            .filter((v) => v.assignedTask?.type === "construction")
            .map((v) => (
              <CompactVillagerCard key={v.id} villager={v} />
            ))}
        </JobColumn>
      </div>
    </div>
  );
};
export default WorkbenchDashboard;
