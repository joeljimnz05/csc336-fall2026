function Planet(props) {
  let color = props.planet.faction === "Rebels" ? "orangered" : "steelblue";

  return (
    <g onClick={() => props.onSelect(props.planet)} style={{ cursor: "pointer" }}>
      <circle cx={props.planet.x} cy={props.planet.y} r="24" fill={color}
        stroke={props.isSelected ? "yellow" : "white"} strokeWidth="3" />
      <text x={props.planet.x} y={props.planet.y + 6} textAnchor="middle" fill="white">{props.planet.strength}</text>
      <text x={props.planet.x} y={props.planet.y + 43} textAnchor="middle" fill="white">{props.planet.name}</text>
    </g>
  );
}

export default Planet;

//Planet is a component that draws a planet on the map.
//It take in props from the parent component (GalaxyMap.jsx),
// and uses them to determine how to draw the planet.