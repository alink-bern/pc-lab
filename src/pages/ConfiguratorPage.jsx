import { useState } from "react";
import {
  configurationExercises,
  configuratorOptions,
} from "../data/pcData";

const fieldLabels = {
  cpu: "Prozessor",
  board: "Mainboard",
  ram: "Arbeitsspeicher",
  gpu: "Grafikkarte",
  psu: "Netzteil",
  case: "Gehäuse",
};

const initialSelections = {
  office: {
    cpu: "ryzen-5-7600",
    board: "b660",
    ram: "ddr4-16",
    gpu: "rtx-4060",
    psu: "psu-550",
    case: "case-midi",
  },
  gaming: {
    cpu: "ryzen-7-7800x3d",
    board: "z790",
    ram: "ddr5-16",
    gpu: "rtx-4060",
    psu: "psu-550",
    case: "case-midi",
  },
  creative: {
    cpu: "i7-13700k",
    board: "b650",
    ram: "ddr5-32",
    gpu: "rtx-4070s",
    psu: "psu-750",
    case: "case-mid",
  },
};

function shuffleOptions(options) {
  const shuffled = [...options];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

function getSpecification(field, option) {
  switch (field) {
    case "cpu":
      return `${option.socket} · ${option.cores} Kerne · ${option.tdp} W`;
    case "board":
      return `${option.socket} · ${option.ram} · ${option.formFactor}`;
    case "ram":
      return `${option.ram} · ${option.size} GB`;
    case "gpu":
      return `${option.tdp} W · ${option.length} mm · ${option.power}`;
    case "psu":
      return `${option.watts} W · GPU: ${option.gpuCables.join(", ")}`;
    case "case":
      return `GPU bis ${option.gpuLimit} mm · ${option.formFactors.join("/")}`;
    default:
      return "";
  }
}

function checkConfiguration(selection, exercise) {
  const cpu = configuratorOptions.cpu.find((item) => item.id === selection.cpu);
  const board = configuratorOptions.board.find((item) => item.id === selection.board);
  const ram = configuratorOptions.ram.find((item) => item.id === selection.ram);
  const gpu = configuratorOptions.gpu.find((item) => item.id === selection.gpu);
  const psu = configuratorOptions.psu.find((item) => item.id === selection.psu);
  const pcCase = configuratorOptions.case.find((item) => item.id === selection.case);
  const issues = [];
  const recommendations = [];

  if (cpu.socket !== board.socket) {
    issues.push({
      title: "CPU-Sockel passt nicht",
      text: `${cpu.name} braucht ${cpu.socket}; ${board.name} hat den Sockel ${board.socket}.`,
    });
  }
  if (ram.ram !== board.ram) {
    issues.push({
      title: "RAM-Generation passt nicht",
      text: `${ram.name} ist ${ram.ram}; ${board.name} unterstützt ${board.ram}. DDR4 und DDR5 lassen sich nicht mischen.`,
    });
  }
  if (!pcCase.formFactors.includes(board.formFactor)) {
    issues.push({
      title: "Mainboard passt nicht ins Gehäuse",
      text: `${board.name} hat das Format ${board.formFactor}; das Gehäuse unterstützt ${pcCase.formFactors.join(" und ")}.`,
    });
  }
  if (gpu.length > pcCase.gpuLimit) {
    issues.push({
      title: "Grafikkarte ist zu lang",
      text: `${gpu.name} ist ${gpu.length} mm lang. Das Gehäuse bietet höchstens ${pcCase.gpuLimit} mm Platz.`,
    });
  }
  if (!psu.gpuCables.includes(gpu.power)) {
    issues.push({
      title: "Grafikkarten-Stromanschluss fehlt",
      text: `${gpu.name} benötigt ${gpu.power}. Das Netzteil bietet ${psu.gpuCables.join(" oder ")}.`,
    });
  }
  const estimatedWatts = cpu.tdp + gpu.tdp + 100;
  if (estimatedWatts > psu.watts * 0.85) {
    issues.push({
      title: "Netzteil hat zu wenig Reserve",
      text: `CPU und GPU benötigen ungefähr ${estimatedWatts} W inklusive Systemverbrauch. Für Reserve sollte das Netzteil mindestens ${Math.ceil(estimatedWatts / 0.85)} W liefern.`,
    });
  }

  if (exercise.id === "office") {
    if (ram.size > 16) {
      recommendations.push({
        title: "Weniger RAM reicht für Office",
        text: "16 GB RAM reichen für Schule und Office meist aus. Mehr RAM ist sinnvoll, wenn viele Programme gleichzeitig laufen.",
      });
    }
    if (gpu.tier > 1) {
      recommendations.push({
        title: "Grafikkarte ist stärker als nötig",
        text: "Für Schule und Office reicht eine einfachere Grafikkarte. Eine stärkere lohnt sich vor allem für Spiele oder 3D.",
      });
    }
  }
  if (exercise.id === "gaming") {
    if (ram.size < 32) {
      recommendations.push({
        title: "Mehr RAM verbessert den Spielraum",
        text: "16 GB können für viele Spiele reichen. 32 GB sind für aktuelle Spiele und nebenbei geöffnete Programme komfortabler.",
      });
    }
    if (gpu.tier < 2) {
      recommendations.push({
        title: "Stärkere Grafikkarte für aktuelle Spiele",
        text: "Die RTX 4060 eignet sich für Gaming, aber eine RTX 4070 SUPER oder RX 7800 XT bietet mehr Leistung bei hohen Einstellungen.",
      });
    }
  }
  if (exercise.id === "creative") {
    if (ram.size < 64) {
      recommendations.push({
        title: "Mehr RAM hilft bei großen Projekten",
        text: "32 GB sind für viele Kreativprogramme brauchbar. 64 GB bieten mehr Reserve bei großen Video- und 3D-Projekten.",
      });
    }
    if (cpu.cores < 16) {
      recommendations.push({
        title: "Eine stärkere CPU kann Exporte beschleunigen",
        text: `${cpu.name} kann Kreativaufgaben erledigen. Der i7-13700K mit 16 Kernen kann lange Videoexporte und CPU-Rendering aber schneller abschließen.`,
      });
    }
    if (gpu.tier < 3) {
      recommendations.push({
        title: "Mehr GPU-Leistung für 3D",
        text: "Die Grafikkarte passt grundsätzlich. Eine RTX 4080 SUPER bringt bei GPU-Rendering und komplexen 3D-Szenen mehr Leistung.",
      });
    }
  }

  return { issues, recommendations };
}

export function ConfiguratorPage() {
  const [activeExerciseId, setActiveExerciseId] = useState(
    configurationExercises[0].id,
  );
  const [selections, setSelections] = useState(() =>
    Object.fromEntries(
      configurationExercises.map((item) => [
        item.id,
        { ...initialSelections[item.id] },
      ]),
    ),
  );
  const [optionOrders] = useState(() =>
    Object.fromEntries(
      configurationExercises.map((item) => [
        item.id,
        Object.fromEntries(
          Object.entries(configuratorOptions).map(([field, options]) => [
            field,
            shuffleOptions(options),
          ]),
        ),
      ]),
    ),
  );
  const [results, setResults] = useState({});
  const exercise = configurationExercises.find(
    (item) => item.id === activeExerciseId,
  );
  const selection = selections[activeExerciseId];
  const result = results[activeExerciseId] || null;

  const selectExercise = (id) => {
    setActiveExerciseId(id);
  };
  const changeSelection = (field, value) => {
    setSelections((current) => ({
      ...current,
      [activeExerciseId]: { ...current[activeExerciseId], [field]: value },
    }));
    setResults((current) => ({ ...current, [activeExerciseId]: null }));
  };
  const checkBuild = (event) => {
    event.preventDefault();
    setResults((current) => ({
      ...current,
      [activeExerciseId]: checkConfiguration(selection, exercise),
    }));
  };

  return (
    <section className="content-section configurator-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">04 · PC-CONFIGURATOR</p>
          <h2>
            Drei Aufgaben,
            <br />
            <em>drei PCs.</em>
          </h2>
        </div>
        <p className="section-intro">
          Stelle für jede Aufgabe einen PC aus Einzelteilen zusammen. Erst wenn
          du auf „Konfiguration prüfen“ klickst, erhältst du eine Auswertung.
        </p>
      </div>

      <div className="exercise-list" aria-label="Konfigurationsübungen">
        {configurationExercises.map((item, index) => {
          const completed = results[item.id]?.issues.length === 0;
          return (
            <button
              type="button"
              key={item.id}
              className={`exercise-card ${activeExerciseId === item.id ? "active" : ""} ${completed ? "completed" : ""}`}
              onClick={() => selectExercise(item.id)}
              aria-pressed={activeExerciseId === item.id}
            >
              <span>ÜBUNG 0{index + 1} · {item.category.toUpperCase()}</span>
              <strong>{item.title.replace(/^Übung \d+ · /, "")}</strong>
              {completed && (
                <span className="exercise-completion">✓ ABGESCHLOSSEN</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="exercise-prompt">
        <p className="eyebrow">DEINE AUFGABE · KATEGORIE {exercise.category.toUpperCase()}</p>
        <h3>{exercise.title.replace(/^Übung \d+ · /, "")}</h3>
        <p>{exercise.description}</p>
      </div>

      <form className="configurator-layout" onSubmit={checkBuild}>
        <div className="configurator-fields">
          {Object.keys(fieldLabels).map((field) => (
            <label className="configurator-field" key={field}>
              <span>{fieldLabels[field]}</span>
              <select
                value={selection[field]}
                onChange={(event) => changeSelection(field, event.target.value)}
              >
                {optionOrders[activeExerciseId][field].map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name} · {getSpecification(field, option)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button className="check-configuration-button" type="submit">
            Konfiguration prüfen <span>→</span>
          </button>
        </div>

        <aside
          className={`compatibility-result ${result ? (result.issues.length ? "incompatible" : "compatible") : "unchecked"}`}
          aria-live="polite"
        >
          {!result ? (
            <>
              <div className="compatibility-status">
                <span>?</span>
                <div>
                  <p>NOCH NICHT GEPRÜFT</p>
                  <strong>Stelle deine Konfiguration zusammen.</strong>
                </div>
              </div>
              <p className="compatible-text">
                Prüfe Sockel, RAM-Generation, Anschlüsse, Gehäuseplatz,
                Netzteilreserve und die passende Kategorie.
              </p>
            </>
          ) : result.issues.length === 0 ? (
            <>
              <div className="compatibility-status">
                <span>✓</span>
                <div>
                  <p>KOMPATIBEL</p>
                  <strong>Dein PC passt zur Aufgabe.</strong>
                </div>
              </div>
              {result.recommendations.length === 0 && (
                <p className="compatible-text">
                  Die Komponenten sind kompatibel. Für diese Aufgabe gibt es
                  keine weiteren Optimierungsvorschläge.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="compatibility-status">
                <span>!</span>
                <div>
                  <p>NOCH NICHT GANZ</p>
                  <strong>{result.issues.length} Kompatibilitätsproblem{result.issues.length === 1 ? "" : "e"}</strong>
                </div>
              </div>
              <div className="compatibility-issues">
                {result.issues.map((issue) => (
                  <div className="compatibility-issue" key={issue.title}>
                    <strong>{issue.title}</strong>
                    <p>{issue.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          {result?.recommendations.length > 0 && (
            <div className="compatibility-recommendations">
              <strong>
                {result.issues.length
                  ? "So kannst du die Konfiguration optimieren"
                  : "Optimierungsvorschläge"}
              </strong>
              {result.recommendations.map((recommendation) => (
                <div
                  className="compatibility-recommendation"
                  key={recommendation.title}
                >
                  <strong>{recommendation.title}</strong>
                  <p>{recommendation.text}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </form>
    </section>
  );
}
