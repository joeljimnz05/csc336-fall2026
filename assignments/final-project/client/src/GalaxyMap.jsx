import Planet from "./Planet.jsx";

function GalaxyMap(props) {
  return (
    <svg viewBox="0 0 900 500" style={{ background: "black", width: "100%" }}>
      {props.planets.map((planet) =>
        planet.neighbors.map((name) => {
          let neighbor = props.planets.find((p) => p.name === name);
          return <line key={planet.name + name} x1={planet.x} y1={planet.y}
            x2={neighbor.x} y2={neighbor.y} stroke="gray" />;
        })
      )}
      {props.planets.map((planet) => (
        <Planet key={planet._id} planet={planet}
          isSelected={planet.name === props.selectedName} onSelect={props.onSelect} />
      ))}
    </svg>
  );
}

export default GalaxyMap;