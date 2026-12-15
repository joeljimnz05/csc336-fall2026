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
  const [turn, setTurn] = useState("");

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

  async function loadTurn() {
    let response = await fetch("/api/game");
    let data = await response.json();
    setTurn(data.turn);
  }

  /*useEffect with [] runs loadPlanets once when the page firts opens,
  if we were to skip useEffect and just call loadPlanets() directly,
  it would run loadPlanets every time the page re-renders and constantly
  redraw the app. */
  useEffect(() => {
    loadPlanets();
    loadTotals();
    loadBattles("");
    loadTurn();
  }, []);

  let selected = planets.find((p) => p.name === selectedName);

  function handleSelect(planet) {
    setSelectedName(planet.name);
    setMessage("");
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
    loadTurn();
  }

  async function handleReinforce(from, to) {
    let response = await fetch("/api/reinforce", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: from._id, to: to._id })
    });
    let data = await response.json();
    setMessage(data.message);
    loadPlanets();
    loadTotals();
    loadTurn();
  }

  async function handleReset() {
    let response = await fetch("/api/reset", { method: "POST" });
    let data = await response.json();
    setMessage(data.message);
    setSelectedName("");
    loadPlanets();
    loadTotals();
    loadBattles("");
    loadTurn();
  }

  return (
    <div>
      <h1>Galactic Conquest</h1>
      <h2>{totals.length === 1 ? totals[0]._id + " wins the galaxy!" : "Turn: " + turn}</h2>
      <button onClick={handleReset}>Reset Game</button>
      <GalaxyMap planets={planets} selectedName={selectedName} onSelect={handleSelect} />
      <p>{message}</p>
      <PlanetPanel planet={selected} planets={planets} turn={turn}
        onAttack={handleAttack} onReinforce={handleReinforce} />
      <FactionTotals totals={totals} />
      <BattleLog battles={battles} />
    </div>
  );
}

export default App;