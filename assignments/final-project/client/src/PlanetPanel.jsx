function PlanetPanel(props) {
  if (!props.planet) {
    return <p>Click a planet.</p>;
  }

  let targets = props.planets.filter((p) =>
    props.planet.neighbors.includes(p.name) && p.faction !== props.planet.faction);

  return (
    <div>
      <h2>{props.planet.name}</h2>
      <p>{props.planet.faction}, strength {props.planet.strength}</p>
      <p>Connected to: {props.planet.neighbors.join(", ")}</p>
      {props.planet.faction === props.turn && targets.map((target) => (
        <button key={target._id} onClick={() => props.onAttack(props.planet, target)}>
          Attack {target.name} ({target.strength})
        </button>
      ))}
    </div>
  );
}

export default PlanetPanel;