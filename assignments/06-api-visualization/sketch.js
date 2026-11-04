const baseURL = "https://swapi.dev/api/people/";
const pixPerCM = 1.3;
const ground = 390;

// hardcoded fight info

const duels = [
  {
    title: "Duel of the Fates",
    location: "Naboo",
    fighters: [
      { id: 32, saber: "green" },              // Qui-Gon
      { id: 10, saber: "blue" },               // Obi-Wan
      { id: 44, saber: "red", double: true }   // Darth Maul
    ]
  },
  {
    title: "Duel on Mustafar",
    location: "Mustafar",
    fighters: [
      { id: 10, saber: "blue" },               // Obi-Wan
      { id: 11, saber: "blue" }                // Anakin
    ]
  },
  {
    title: "Duel on Cloud City",
    location: "Bespin",
    fighters: [
      { id: 1, saber: "blue" },                // Luke
      { id: 4, saber: "red" }                  // Vader
    ]
  },
  {
    title: "Final Duel",
    location: "The Emperor's Throne Room",
    fighters: [
      { id: 1, saber: "green" },               // Luke
      { id: 4, saber: "red" }                  // Vader
    ]
  }
];

let currentDuel = duels[0];
let fighters = [];



// Fetching data from SWAPI

// fetch every fighter in a duel, one request per character
async function loadDuel(duel) {
  const loaded = [];

  for (const f of duel.fighters) {
    const res = await fetch(baseURL + f.id + "/");
    const data = await res.json();

    loaded.push({
      name: data.name,
      height: Number(data.height) || 170,
      mass: Number(data.mass) || 75,
      skin: data.skin_color,
      hair: data.hair_color,
      eyes: data.eye_color,
      saber: f.saber,
      double: f.double || false
    });
  }

  fighters = loaded;   // swap in all the new fighters at once
}


// colors

// color tables, API color names -> RGB
const skinColors = {
  fair: [241, 204, 176], light: [225, 190, 160], white: [235, 235, 235],
  red: [190, 40, 30], green: [90, 150, 80], dark: [110, 75, 50]
};
const hairColors = {
  brown: [91, 58, 34], auburn: [150, 80, 40], blond: [200, 160, 80],
  black: [30, 30, 30], white: [230, 230, 230], grey: [150, 150, 150]
};
const eyeColors = {
  blue: [60, 110, 200], yellow: [242, 201, 76], brown: [90, 60, 30],
  black: [20, 20, 20], red: [200, 30, 30]
};

// saber color names (from the duels array) -> RGB
const saberColors = {
  green: [63, 209, 74],
  blue: [63, 140, 255],
  red: [255, 59, 48]
};

// look up an API color name in a table
function apiColor(text, table, fallback) {
  const first = text.split(/[,-]/)[0].trim();   // i.e. "blue-gray" -> "blue"
  return table[first] || fallback;
}

// Draw fighters and sabers

function drawFighter(f, x, facing) {
  const h = f.height * pixPerCM;
  const w = map(f.mass, 15, 140, 18, 55, true);   // heavier = wider
  const headsize = h * 0.15;

  const robe = f.saber === "red" ? [58, 58, 63] : [122, 90, 60];  // dark robe for red sabers
  const skin = apiColor(f.skin, skinColors, [200, 170, 140]);

  const headY = ground - h + headsize / 2;        // center of the head
  const shoulderY = ground - h * 0.85;            // where the robe starts

  noStroke();

  fill(...robe);
  quad(x - w / 2, shoulderY,
       x + w / 2, shoulderY,
       x + w / 2 + 8, ground,
       x - w / 2 - 8, ground);

  fill(40);
  rect(x - w / 2, shoulderY + h * 0.28, w, 6);

  fill(...skin);
  circle(x, headY, headsize);

  if (f.hair !== "none" && f.hair !== "n/a") {
    fill(...apiColor(f.hair, hairColors, [90, 60, 40]));
    arc(x, headY, headsize, headsize, PI, TWO_PI);
  }

  fill(...apiColor(f.eyes, eyeColors, [40, 40, 40]));
  circle(x - headsize * 0.15 + facing * 3, headY + 2, 3);
  circle(x + headsize * 0.15 + facing * 3, headY + 2, 3);

  // arm reaching toward the opponent
  const handX = x + facing * (w / 2 + 22);
  const handY = shoulderY + h * 0.3;
  stroke(...robe);
  strokeWeight(9);
  strokeCap(ROUND);
  line(x + facing * w / 2, shoulderY + 10, handX, handY);

  noStroke();
  fill(...skin);
  circle(handX, handY, 9);

  fill(255);
  textSize(13);
  text(f.name, x, ground + 22);
  textSize(11);
  text(`${f.height} cm · ${f.mass} kg`, x, ground + 38);

  // will use this to attach the lightsaber
  return { x: handX, y: handY };
}

// draw a swinging saber at the fighter's hand
function drawSaber(f, hand, facing, i) {
  const c = saberColors[f.saber];
  const len = f.height * pixPerCM * 0.45;             // taller fighter = longer blade
  const swing = sin(frameCount * 0.08 + i * 2) * 0.7; // back-and-forth

  push();                          
  translate(hand.x, hand.y);       // origin is now the hand
  rotate(facing * (0.5 + swing));  // tilt toward the opponent, plus the swing
  strokeCap(ROUND);

  // hilt
  stroke(150);
  strokeWeight(5);
  line(0, 7, 0, -7);

  // blade
  stroke(c[0], c[1], c[2], 90);
  strokeWeight(12);
  line(0, -7, 0, -len);
  stroke(255);
  strokeWeight(4);
  line(0, -7, 0, -len);

  // second blade pointing the other way for maul
  if (f.double) {
    stroke(c[0], c[1], c[2], 90);
    strokeWeight(12);
    line(0, 7, 0, len);
    stroke(255);
    strokeWeight(4);
    line(0, 7, 0, len);
  }

  pop();  // back to normal coordinates
}

// Duel dropdown

function setupDropdown() {
  const select = document.getElementById("duelSelect");

  // one option per duel in the duels array
  duels.forEach((d, i) => {
    const option = document.createElement("option");
    option.value = i;          
    option.textContent = d.title;
    select.appendChild(option);
  });

  // new duel picked -> fetch its fighters -> draw() picks up the change
  select.addEventListener("change", async () => {
    const duel = duels[select.value];
    await loadDuel(duel);
    currentDuel = duel;            
  });
}
// p5 setup and draw loop

// p5: setup async, and draw waits until it's done
async function setup() {
  createCanvas(800, 450);
  setupDropdown();
  await loadDuel(currentDuel);
  console.log(fighters);
}

function draw() {
  background(20);
  fill(255);
  textAlign(CENTER);
  textSize(20);
  text(currentDuel.title, width / 2, 40);

  stroke(80);
  line(0, ground, width, ground);

  fighters.forEach((f, i) => {
    const baseX = width * (i + 1) / (fighters.length + 1);  
    const facing = baseX <= width / 2 ? 1 : -1;             

    const x = baseX + sin(frameCount * 0.03 + i) * 12;      // sway side to side

    const hand = drawFighter(f, x, facing);   // draws body, returns hand position
    drawSaber(f, hand, facing, i);            // saber drawn on top
  });
}