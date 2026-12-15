import { useState, useEffect } from "react";
import GalaxyMap from "./GalaxyMap.jsx";
import PlanetPanel from "./PlanetPanel.jsx";
import FactionTotals from "./FactionTotals.jsx";
import BattleLog from "./BattleLog.jsx";

function App() {
  const [planets, setPlanets] = useState([]);
  const [selectedName, setSelectedName] = useState("");
  const [message, setMessage] = useState("");
  const [totals, setTotals] = useState([]);
  const [battles, setBattles] = useState([]);

  async function loadPlanets() {
    let response = await fetch("/api/planets");
    let data = await response.json();
    setPlanets(data);
  }

  async function loadTotals() {
    let response = await fetch("/api/totals");
    setTotals(await response.json());
  }

  async function loadBattles(planetId) {
    let response = await fetch("/api/battles?planet=" + planetId);
    setBattles(await response.json());
  }

  /*useEffect with [] runs loadPlanets once when the page firts opens,
  if we were to skip useEffect and just call loadPlanets() directly,
  it would run loadPlanets every time the page re-renders and constantly
  redraw the app. */
  useEffect(() => {
    loadPlanets();
    loadTotals();
    loadBattles("");
  }, []);

  let selected = planets.find((p) => p.name === selectedName);

  function handleSelect(planet) {
    setSelectedName(planet.name);
    loadBattles(planet._id);
  }

  async function handleAttack(from, to) {
    let response = await fetch("/api/attack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: from._id, to: to._id })
    });
    let data = await response.json();
    setMessage(data.message);
    loadPlanets();
    loadTotals();
    loadBattles(from._id);
  }

  return (
    <div>
      <h1>Galactic Conquest</h1>
      <GalaxyMap planets={planets} selectedName={selectedName} onSelect={handleSelect} />
      <p>{message}</p>
      <PlanetPanel planet={selected} planets={planets} onAttack={handleAttack} />
      <FactionTotals totals={totals} />
      <BattleLog battles={battles} />
    </div>
  );
}

export default App;