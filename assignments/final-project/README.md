# Galactic Conquest

Render link: https://jimenez-final-project.onrender.com/

## What it does
Galactic Conquest is a turn-based strategy game set in the Star Wars galaxy. The map shows 8 connected planets, colored blue for the Rebels and red for the Empire, with each planet's strength shown inside it.

On your turn, click one of your planets and either attack a connected enemy planet or reinforce a connected ally with half of that planet's strength. In an attack, each side adds a dice roll (1-6) to its strength, and ties go to the defender. If the attacker wins, it captures the planet, and the difference between the two totals becomes that planet's new strength. If the attacker loses, the defender loses 1 strength. Every planet then gains 1 strength at the end of each turn. The first side to control all 8 planets wins.

## Going Deeper: More MongoDB
- **Linked collections:** Every attack is saved in a `battles` collection that stores the `_id` of the attacking and defending planets from the `planets` collection. A third collection, `game`, stores whose turn it is.
- **Aggregation pipeline:** The Galaxy Control bars come from a pipeline that uses `$match`, `$group`, and `$sort` to count each side's planets and add up their strength.
- **Filtering:** Clicking a planet shows its 10 most recent battles, using `$or` to find the ones where it was either the attacker or the defender.
- **Update operators:** Attacks, reinforcements, and turns use `$set` and `$inc`, and `updateMany` strengthens every planet at the end of a turn.

Files to look at:
- `server/server.js`: all of the routes and MongoDB code
- `client/src/FactionTotals.jsx`: shows the aggregation results
- `client/src/BattleLog.jsx`: shows the filtered battles
