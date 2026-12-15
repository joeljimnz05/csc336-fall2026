function BattleLog(props) {
  return (
    <div>
      <h2>Battle Log</h2>
      {props.battles.length === 0 && <p>No battles yet.</p>}
      {props.battles.map((battle) => <p key={battle._id}>{battle.message}</p>)}
    </div>
  );
}

export default BattleLog;