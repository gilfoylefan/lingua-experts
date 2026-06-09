const BOARD_SPACES = 100;
const PATH = [];
// Generate a winding path for 100 spots within 1100x600 canvas
for (let i = 0; i < BOARD_SPACES; i++) {
    const row = Math.floor(i / 20); // 5 rows (100 / 20)
    const col = i % 20;
    const x = 50 + (col * 50); // 50px spacing horizontally
    const y = 100 + (row * 100); // 100px spacing vertically, start at y=100
    PATH.push([x, y]);
}

let gameState = {
    team_positions: [0, 0],
    team_scores: [0, 0],
    team_names: ["Team Blue", "Team Red"],
    current_team: 0,
    state: "roll",
    challenge: null,
    challenge_category: "",
    challenge_text: "",
    answer_text: "",
    input_text: "",
    feedback: "",
    winner: null,
    pulseScale: 1, // For victory message animation
    tokenAnimation: { // For smooth token movement
        team: -1,
        startPos: 0,
        endPos: 0,
        progress: 1 // 0 to 1
    }
};

function setup() {
    let canvas = createCanvas(1100, 600);
    canvas.parent('sketch-holder');
    textFont('Comic Sans MS');
    updateUI(); // Ensure UI updates on load
}

function draw() {
    // Gradient background
    let c1 = color(100, 200, 100); // Light green
    let c2 = color(50, 150, 50); // Dark green
    for (let y = 0; y < height; y++) {
        let inter = map(y, 0, height, 0, 1);
        let c = lerpColor(c1, c2, inter);
        stroke(c);
        line(0, y, width, y);
    }

    // Draw path
    for (let i = 0; i < PATH.length; i++) {
        // Gradient fill for spaces
        let spaceColor = i % 20 == 19 ? color(255, 100, 100) : (i % 25 == 24 ? color(100, 255, 100) : color(255, 255, 150));
        fill(spaceColor);
        stroke(0);
        strokeWeight(2);
        ellipse(PATH[i][0], PATH[i][1], 30, 30);
        noStroke();

        // Labels with background
        if (i % 25 == 24) { // Bonus
            fill(255, 255, 200); // Parchment background
            rect(PATH[i][0] - 25, PATH[i][1] - 35, 50, 20, 5);
            textSize(12);
            fill(0, 150, 0); // Green text
            text("Bonus", PATH[i][0] - 15, PATH[i][1] - 20);
        } else if (i % 20 == 19) { // Penalty
            fill(255, 255, 200);
            rect(PATH[i][0] - 25, PATH[i][1] - 35, 50, 20, 5);
            textSize(12);
            fill(200, 0, 0); // Red text
            text("Penalty", PATH[i][0] - 15, PATH[i][1] - 20);
        }
    }

    // Draw team tokens
    for (let i = 0; i < gameState.team_positions.length; i++) {
        let posX, posY;
        if (gameState.tokenAnimation.team == i && gameState.tokenAnimation.progress < 1) {
            // Animate movement
            let start = PATH[gameState.tokenAnimation.startPos];
            let end = PATH[gameState.tokenAnimation.endPos];
            gameState.tokenAnimation.progress += 0.05; // Animation speed
            posX = lerp(start[0], end[0], gameState.tokenAnimation.progress);
            posY = lerp(start[1], end[1], gameState.tokenAnimation.progress);
        } else {
            posX = PATH[gameState.team_positions[i]][0];
            posY = PATH[gameState.team_positions[i]][1];
        }

        // Token design
        fill(i == 0 ? [50, 50, 200] : [200, 50, 50]); // Blue or Red
        stroke(255);
        strokeWeight(2);
        ellipse(posX, posY, 25, 25); // Slightly larger
        noStroke();
        fill(255);
        textSize(12);
        text(gameState.team_names[i].split(' ')[1], posX - 10, posY + 5); // "Blue" or "Red"
        if (i == gameState.current_team) {
            // Highlight current team
            noFill();
            stroke(255, 255, 0);
            strokeWeight(3);
            ellipse(posX, posY, 35, 35);
            noStroke();
        }
    }

    // Draw scores at the top
    for (let i = 0; i < gameState.team_scores.length; i++) {
        fill(255, 255, 200); // Parchment background
        rect(40 + i * 300, 10, 250, 40, 5);
        fill(i == 0 ? [50, 50, 200] : [200, 50, 50]); // Team color
        textSize(20);
        text(`${gameState.team_names[i]}: ${gameState.team_scores[i]} pts`, 50 + i * 300, 35);
    }

    // Draw victory message
    if (gameState.winner) {
        gameState.pulseScale = 1 + 0.1 * sin(frameCount * 0.1);
        textAlign(CENTER, CENTER);
        // Parchment background
        fill(255, 255, 200);
        rect(width / 2 - 300, height / 2 - 50, 600, 100, 10);
        textSize(40);
        fill(255, 0, 0);
        stroke(255, 255, 0);
        strokeWeight(4);
        text(`CONGRATULATIONS!!!\n${gameState.winner.toUpperCase()} WINS!`, width / 2, height / 2);
        noStroke();
    }
}

function mousePressed() {
    if (gameState.state == 'roll' && !gameState.winner && mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
        let dice = Math.floor(Math.random() * 6) + 1;
        let startPos = gameState.team_positions[gameState.current_team];
        gameState.team_positions[gameState.current_team] = Math.min(
            gameState.team_positions[gameState.current_team] + dice, BOARD_SPACES - 1);
        let pos = gameState.team_positions[gameState.current_team];

        // Setup token animation
        gameState.tokenAnimation = {
            team: gameState.current_team,
            startPos: startPos,
            endPos: pos,
            progress: 0
        };

        if (pos == BOARD_SPACES - 1) {
            gameState.challenge_category = Object.keys(challenges)[Math.floor(Math.random() * Object.keys(challenges).length)];
            gameState.challenge = challenges[gameState.challenge_category][Math.floor(Math.random() * challenges[gameState.challenge_category].length)];
            gameState.challenge_text = gameState.challenge.task;
            gameState.answer_text = gameState.challenge.answer;
            gameState.state = 'challenge';
        } else if (pos % 25 == 24) { // Bonus space
            gameState.challenge_category = Object.keys(challenges)[Math.floor(Math.random() * Object.keys(challenges).length)];
            gameState.challenge = challenges[gameState.challenge_category][Math.floor(Math.random() * challenges[gameState.challenge_category].length)];
            gameState.challenge_text = gameState.challenge.task;
            gameState.answer_text = gameState.challenge.answer;
            gameState.state = 'challenge';
        } else if (pos % 20 == 19) { // Penalty space
            gameState.team_scores[gameState.current_team] = Math.max(0, gameState.team_scores[gameState.current_team] - 1);
            gameState.feedback = "Penalty: Lost 1 point!";
            gameState.state = 'feedback';
        } else { // Challenge space
            gameState.challenge_category = Object.keys(challenges)[Math.floor(Math.random() * Object.keys(challenges).length)];
            gameState.challenge = challenges[gameState.challenge_category][Math.floor(Math.random() * challenges[gameState.challenge_category].length)];
            gameState.challenge_text = gameState.challenge.task;
            gameState.answer_text = gameState.challenge.answer;
            gameState.state = 'challenge';
        }
        updateUI();
    }
}

function updateUI() {
    document.getElementById('turn').innerText = `Turn: ${gameState.team_names[gameState.current_team]}`;
    if (gameState.state == 'roll') {
        document.getElementById('instruction').innerText = 'Click the canvas to roll dice!';
        document.getElementById('input-area').style.display = 'none';
        document.getElementById('feedback').style.display = 'none';
        document.getElementById('verify-area').style.display = 'none';
    } else if (gameState.state == 'challenge') {
        document.getElementById('instruction').innerHTML = `Category: ${gameState.challenge_category}<br>${gameState.challenge_text}`;
        document.getElementById('input-area').style.display = 'block';
        document.getElementById('feedback').style.display = 'none';
        document.getElementById('verify-area').style.display = 'none';
        document.getElementById('answer-input').value = '';
    } else if (gameState.state == 'feedback') {
        document.getElementById('instruction').innerText = '';
        document.getElementById('input-area').style.display = 'none';
        document.getElementById('feedback').innerText = gameState.feedback;
        document.getElementById('feedback').style.display = 'block';
        document.getElementById('verify-area').style.display = gameState.winner ? 'none' : 'block';
        if (gameState.winner) {
            document.getElementById('instruction').innerText = '';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateUI();

    document.getElementById('submit-answer').addEventListener('click', () => {
        if (gameState.state == 'challenge') {
            gameState.input_text = document.getElementById('answer-input').value;
            gameState.feedback = `Answer: ${gameState.input_text}\nCorrect: ${gameState.answer_text}`;
            gameState.state = 'feedback';
            updateUI();
        }
    });

    document.getElementById('correct-btn').addEventListener('click', () => {
        if (gameState.state == 'feedback' && !gameState.winner) {
            let pos = gameState.team_positions[gameState.current_team];
            if (gameState.challenge) {
                gameState.team_scores[gameState.current_team] += (pos % 25 == 24) ? 1 : 2;
            }
            if (pos == BOARD_SPACES - 1) {
                gameState.winner = gameState.team_names[gameState.current_team];
            }
            gameState.current_team = (gameState.current_team + 1) % 2;
            gameState.state = 'roll';
            gameState.input_text = '';
            gameState.feedback = '';
            gameState.challenge = null;
            updateUI();
        }
    });

    document.getElementById('incorrect-btn').addEventListener('click', () => {
        if (gameState.state == 'feedback' && !gameState.winner) {
            gameState.current_team = (gameState.current_team + 1) % 2;
            gameState.state = 'roll';
            gameState.input_text = '';
            gameState.feedback = '';
            gameState.challenge = null;
            updateUI();
        }
    });
});