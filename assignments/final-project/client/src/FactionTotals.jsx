function FactionTotals(props) {
  return (
    <div>
      <h2>Galaxy Control</h2>
      {props.totals.map((total) => (
        <div key={total._id}>
          <p>{total._id}: {total.planets} planets, {total.strength} strength</p>
          <div style={{ height: "16px", width: (total.planets / 8 * 100) + "%",
            background: total._id === "Rebels" ? "orangered" : "steelblue" }}></div>
        </div>
      ))}
    </div>
  );
}

export default FactionTotals;