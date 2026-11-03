let creatures = [];

class Creature {
    constructor(x, y, r) {
        this.x = x;
        this.y = y;
        this.radius = r;
    }

    update() {
        this.x += 1

        fill(255, 0, 0);
        stroke(255,255,255);
        strokeWeight(5);

        ellipse(this.x, this.y, this.radius);
    }
}


async function Setup() { /* async - perform this func in its entirety first */
    console.log("p5 called this function");

    for (let i = 0; i < 10; i++) {
        let creature = new Creature(100, 50, 60);
        creatures.push(creature)
    }

    createCanvas(600, 400);
}

function Draw() {
    background(0, 0, 0);

    for (let creature of creatures) {}
        creature.update()
}

Draw()
