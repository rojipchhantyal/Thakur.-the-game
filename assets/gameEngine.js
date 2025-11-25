//board
let board;
let boardWidth = 360;
let boardHeight = 586;
let context;

//thakur
let thakurWidth = 44;
let thakurHeight = 44;
let thakurX = boardWidth/8;
let thakurY = boardHeight/2;
let thakurImg;

let thakur = {
    x : thakurX,
    y : thakurY,
    width : thakurWidth,
    height : thakurHeight
}

//brokenhearts
let brokenheartArray = [];
let brokenheartWidth = 74;
let brokenheartHeight = 412;
let brokenheartX = boardWidth;
let brokenheartY = 0;

let topBrokenheartImg;
let bottomBrokenheartImg;

//physics
let velocityX = -2;
let velocityY = 0;
let gravity = 0.4;

let gameOver = false;
let score = 0;
let maxScore = 25;

let levelComplete = false;   // NEW FLAG

//taking the audios
let backgroundSound = document.getElementById("backgroundSound");
let clickSound = document.getElementById("clickSound");
let happySound = document.getElementById("happySound");
let sadSound = document.getElementById("sadSound");

window.onload = function() {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    thakurImg = new Image();
    thakurImg.src = "./assets/images/faceNoBg.png";
    thakurImg.onload = function() {
        context.drawImage(thakurImg, thakur.x, thakur.y, thakur.width, thakur.height);
    }

    topBrokenheartImg = new Image();
    topBrokenheartImg.src = "./assets/images/brokentop.jpg";

    bottomBrokenheartImg = new Image();
    bottomBrokenheartImg.src = "./assets/images/brokenbottom.jpg";

    // Play background music continuously
    backgroundSound.loop = true;
    backgroundSound.volume = 0.3;
    backgroundSound.play();

    requestAnimationFrame(update);
    setInterval(placeBrokenhearts, 1500);
    document.addEventListener("keydown", moveThakur);
}

function update() {
    requestAnimationFrame(update);

    if (gameOver || levelComplete) return;

    context.clearRect(0, 0, board.width, board.height);

    //thakur
    velocityY += gravity;
    thakur.y = Math.max(thakur.y + velocityY, 0);
    context.drawImage(thakurImg, thakur.x, thakur.y, thakur.width, thakur.height);

    if (thakur.y > board.height) {
        gameOver = true;
        showGameOverPopup();
        return;
    }

    //brokenhearts
    for (let i = 0; i < brokenheartArray.length; i++) {
        let brokenheart = brokenheartArray[i];
        brokenheart.x += velocityX;
        context.drawImage(brokenheart.img, brokenheart.x, brokenheart.y, brokenheart.width, brokenheart.height);

        if (!brokenheart.passed && thakur.x > brokenheart.x + brokenheart.width) {
            score += 0.5;
            brokenheart.passed = true;
        }

        if (detectCollision(thakur, brokenheart)) {
            gameOver = true;
            showGameOverPopup();
            return;
        }
    }

    while (brokenheartArray.length > 0 && brokenheartArray[0].x < -brokenheartWidth) {
        brokenheartArray.shift();
    }

    //Remaining score
    let remaining = Math.max(0, maxScore - Math.floor(score));
    context.fillStyle = "red";
    context.font="45px sans-serif";
    context.fillText(remaining, 5, 45);

    //Level complete!
    if (remaining === 0) {
        levelComplete = true;
        showLevelCompletePopup();
        return;
    }
}

function placeBrokenhearts() {
    if (gameOver || levelComplete) return;

    let randomBrokenheartY = brokenheartY - brokenheartHeight/4 - Math.random()*(brokenheartHeight/2);
    let openingSpace = board.height/3.5;

    let topBrokenheart = {
        img : topBrokenheartImg,
        x : brokenheartX,
        y : randomBrokenheartY,
        width : brokenheartWidth,
        height : brokenheartHeight,
        passed : false
    }
    brokenheartArray.push(topBrokenheart);

    let bottomBrokenheart = {
        img : bottomBrokenheartImg,
        x : brokenheartX,
        y : randomBrokenheartY + brokenheartHeight + openingSpace,
        width : brokenheartWidth,
        height : brokenheartHeight,
        passed : false
    }
    brokenheartArray.push(bottomBrokenheart);
}

function moveThakur(e) {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyX") {
        if (!gameOver && !levelComplete) {
            velocityY = -6;

            // Play click/jump sound
            clickSound.currentTime = 0;
            backgroundSound.volume = 0.1;
            clickSound.play();
        }
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// Crash popup
function showGameOverPopup() {
    document.getElementById("finalScore").innerText = maxScore - Math.floor(score);
    let popup = document.getElementById("gameOverPopup");
    popup.style.display = "flex"; 
    popup.style.flexDirection = "column";
    popup.style.justifyContent = "center";
    popup.style.alignItems = "center";

    // Pause background music
    backgroundSound.pause();

    // Play sad sound
    sadSound.currentTime = 0;
    sadSound.play();
}

//Success popup
function showLevelCompletePopup() {
    let popup = document.getElementById("levelCompletePopup");
    popup.style.display = "flex"; 
    popup.style.flexDirection = "column";
    popup.style.justifyContent = "center";
    popup.style.alignItems = "center";

    // Pause background music
    backgroundSound.pause();

    // Play happy sound
    happySound.currentTime = 0;
    happySound.play();
}

// Restart button
document.getElementById("restartBtn").addEventListener("click", function() {
    resetGame();
});

// Next level button
document.getElementById("nextLevelBtn").addEventListener("click", function() {
    resetGame();
});

function resetGame() {
    thakur.y = thakurY;
    brokenheartArray = [];
    score = 0;
    velocityY = 0;
    gameOver = false;
    levelComplete = false;

    document.getElementById("gameOverPopup").style.display = "none";
    document.getElementById("levelCompletePopup").style.display = "none";

    // Stop sad/happy sounds if playing
    sadSound.pause();
    sadSound.currentTime = 0;

    happySound.pause();
    happySound.currentTime = 0;

    // Resume background music
    backgroundSound.play();
}
