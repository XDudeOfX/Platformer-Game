const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// CANVAS MÉRET
canvas.width = 840;
canvas.height = 800;

// ---------------------------
// PLAYER
let player = {
    x:0, y:0, w:30, h:30,
    vx:0, vy:0,
    speed:4, jump:8,
    onGround:false,
    canWallJump:false,
    wallOnLeft:false,
    wallOnRight:false
};

// ---------------------------
// CONTROLS
let keys={};
document.addEventListener("keydown", e=>keys[e.key]=true);
document.addEventListener("keyup", e=>keys[e.key]=false);

// ---------------------------
// MOBILE CONTROLS
const leftBtn = document.getElementById("left");
const rightBtn = document.getElementById("right");
const jumpBtn = document.getElementById("jump");

if(leftBtn){
    leftBtn.addEventListener("touchstart", ()=> keys["ArrowLeft"]=true);
    leftBtn.addEventListener("touchend", ()=> keys["ArrowLeft"]=false);
}

if(rightBtn){
    rightBtn.addEventListener("touchstart", ()=> keys["ArrowRight"]=true);
    rightBtn.addEventListener("touchend", ()=> keys["ArrowRight"]=false);
}

if(jumpBtn){
    jumpBtn.addEventListener("touchstart", ()=> keys["ArrowUp"]=true);
    jumpBtn.addEventListener("touchend", ()=> keys["ArrowUp"]=false);
}

// ---------------------------
// LEVELS
let levels = [
    // LEVEL 1
    [
        [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,4,1],
        [0,0,0,0,0,0,2,1,0,1,5,0,0,0,1,0,1,0,0,0,1],
        [0,0,0,1,1,1,1,1,0,0,0,0,1,0,6,0,0,0,1,1,1],
        [2,0,0,1,0,0,0,6,0,2,2,2,0,0,0,0,0,7,1,1,1],
        [1,0,0,1,0,1,0,0,0,1,1,1,0,0,0,0,0,0,6,0,1],
        [1,1,0,0,0,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,1,0,0,0,2,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1],
        [1,1,1,1,1,1,0,6,0,1,0,1,1,1,0,0,1,0,0,0,1],
        [1,6,6,6,6,6,0,0,0,0,0,6,6,6,0,0,1,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,1],
        [1,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,3,0,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    // LEVEL 2
    [
        [0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2,0,5,1],
        [0,0,0,0,1,8,0,0,0,0,0,0,1,8,0,0,0,1,0,0,1],
        [2,0,0,0,1,8,0,0,3,0,0,0,1,0,0,0,0,1,8,0,1],
        [1,0,0,0,0,0,0,1,1,1,0,0,1,0,0,0,0,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,7,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,1],
        [1,0,1,0,0,0,0,1,1,1,1,1,1,0,0,0,0,1,0,7,1],
        [1,0,0,0,2,2,0,0,0,0,0,0,1,8,0,0,0,1,0,0,1],
        [1,0,0,0,1,1,0,0,0,1,0,0,1,0,0,0,0,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,1,2,0,1,0,0,0,0,1,0,0,1],
        [1,2,0,0,1,1,0,0,0,1,1,0,1,0,0,0,7,1,8,0,1],
        [1,1,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,1],
        [1,1,2,2,2,2,2,2,2,1,1,4,1,1,2,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ]
];

// ---------------------------
// IMAGES
const imgTile = new Image(); imgTile.src = "https://i.postimg.cc/WFj6TPSc/pixel-tile.png";
const imgSpike = new Image(); imgSpike.src = "https://i.postimg.cc/9RVtCj15/pixel-spike.png";
const imgCrystal = new Image(); imgCrystal.src = "https://i.postimg.cc/KkFrxyfw/pixel-crystal.png";
const imgExit = new Image(); imgExit.src = "https://i.postimg.cc/47ZbsTwC/pixel-exit-tile.png";
const imgPlayer = new Image(); imgPlayer.src = "https://i.postimg.cc/y8YCmRYS/pixel-player.png";

// ---------------------------
// GAME STATE
let currentLevel=0;
let crystalCount=0;

// ---------------------------
// TIMER
let startTime = null;
let elapsedTime = 0;
let timerRunning = false;

// ---------------------------
// UI
const crystalUI = document.getElementById("crystals");
const totalUI = document.getElementById("totalCrystals");
const levelUI = document.getElementById("level");
totalUI.textContent = 10;

// TIMER DIV CANVAS FÖLÉ
const timerUI = document.createElement("div");
timerUI.style.color="white";
timerUI.style.textAlign="center";
timerUI.style.fontSize="24px";
timerUI.style.fontWeight="bold";
timerUI.style.marginBottom="5px";
canvas.parentNode.insertBefore(timerUI, canvas);

// ---------------------------
// TIMER FUNCTIONS
function startTimer(){
    if(!timerRunning){
        startTime = Date.now() - elapsedTime;
        timerRunning=true;
    }
}

function stopTimer(){ timerRunning=false; }

function updateTimer(){
    if(timerRunning){
        elapsedTime = Date.now() - startTime;
        let totalSeconds = Math.floor(elapsedTime/1000);
        let minutes = Math.floor(totalSeconds/60);
        let seconds = totalSeconds%60;
        timerUI.textContent = "Time: "+minutes.toString().padStart(2,"0")+":"+seconds.toString().padStart(2,"0");
    }
}

// ---------------------------
// UPDATE FUNCTION
function update(){
    if(keys["a"]||keys["ArrowLeft"]) player.vx=-player.speed;
    else if(keys["d"]||keys["ArrowRight"]) player.vx=player.speed;
    else player.vx=0;

    if((keys["w"]||keys[" "]||keys["ArrowUp"])){
        if(player.onGround){
            player.vy=-player.jump; player.onGround=false;
        } else if(player.canWallJump){
            player.vy=-player.jump;
            if(player.wallOnRight) player.vx=-player.speed*1.5;
            if(player.wallOnLeft) player.vx=player.speed*1.5;
            player.canWallJump=false;
        }
    }

    player.vy +=0.5;
    player.x += player.vx; collisionX();
    player.y += player.vy; collisionY();
}

// ---------------------------
// COLLISION
function collisionX(){
    let lvl = levels[currentLevel];
    for(let y=0;y<lvl.length;y++){
        for(let x=0;x<lvl[y].length;x++){
            let tile=lvl[y][x];
            let tx=x*40, ty=y*40;

            if(tile===1){
                if(player.x<tx+40 && player.x+player.w>tx && player.y<ty+40 && player.y+player.h>ty){
                    if(player.vx>0){player.x=tx-player.w; player.wallOnRight=true; player.canWallJump=true;}
                    if(player.vx<0){player.x=tx+40; player.wallOnLeft=true; player.canWallJump=true;}
                    player.vx=0;
                }
            }

            if([2,6,7,8].includes(tile)){
                let hitSize = 24;
                let offset = (40-hitSize)/2;
                if(player.x < tx+offset+hitSize && player.x+player.w > tx+offset &&
                   player.y < ty+40 && player.y+player.h > ty){
                    resetLevel();
                }
            }
        }
    }
}

function collisionY(){
    player.onGround=false;
    let lvl = levels[currentLevel];
    for(let y=0;y<lvl.length;y++){
        for(let x=0;x<lvl[y].length;x++){
            let tile=lvl[y][x]; let tx=x*40, ty=y*40;

            if(tile===1){
                if(player.x<tx+40 && player.x+player.w>tx && player.y<ty+40 && player.y+player.h>ty){
                    if(player.vy>0){player.y=ty-player.h; player.vy=0; player.onGround=true;}
                    if(player.vy<0){player.y=ty+40; player.vy=0;}
                }
            }

            if([2,6,7,8].includes(tile)){
                let hitSize = 24;
                let offset = (40-hitSize)/2;
                if(player.x < tx+40 && player.x+player.w > tx+0 &&
                   player.y < ty+offset+hitSize && player.y+player.h > ty+offset){
                    resetLevel();
                }
            }

            if(tile===5){
                if(player.x<tx+40 && player.x+player.w>tx && player.y<ty+40 && player.y+player.h>ty){
                    lvl[y][x]=0; crystalCount++;
                    crystalUI.textContent=crystalCount;
                    checkSecretUnlock();
                }
            }

            if(tile===4){
                if(player.x<tx+40 && player.x+player.w>tx && player.y<ty+40 && player.y+player.h>ty){
                    nextLevel();
                }
            }
        }
    }
}

// ---------------------------
// DRAW
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let lvl = levels[currentLevel];
    for(let y=0;y<lvl.length;y++){
        for(let x=0;x<lvl[y].length;x++){
            let tile=lvl[y][x]; let tx=x*40, ty=y*40;

            if(tile===1) ctx.drawImage(imgTile,tx,ty,40,40);
            if([2,6,7,8].includes(tile)){
                ctx.save();
                ctx.translate(tx+20,ty+20);
                if(tile===2) ctx.rotate(0);
                if(tile===6) ctx.rotate(Math.PI);
                if(tile===7) ctx.rotate(-Math.PI/2);
                if(tile===8) ctx.rotate(Math.PI/2);
                ctx.drawImage(imgSpike,-20,-20,40,40);
                ctx.restore();
            }
            if(tile===5) ctx.drawImage(imgCrystal,tx+5,ty+5,30,30);
            if(tile===4) ctx.drawImage(imgExit,tx,ty,40,40);
        }
    }
    ctx.drawImage(imgPlayer,player.x,player.y,player.w,player.h);
}

// ---------------------------
// LEVEL CONTROL
function resetLevel(){
    let lvl = levels[currentLevel];
    for(let y=0; y<lvl.length; y++){
        for(let x=0; x<lvl[y].length; x++){
            if(lvl[y][x] === 3){
                player.x = x * 40 + 5;
                player.y = y * 40 - player.h;
                player.vx = 0;
                player.vy = 0;
                player.onGround = false;
                player.canWallJump = false;
                player.wallOnLeft = false;
                player.wallOnRight = false;
                if(!timerRunning) startTimer();
                return;
            }
        }
    }
    // fallback
    player.x = 100;
    player.y = 100;
}

function nextLevel(){
    currentLevel++;
    if(currentLevel >= levels.length){
        stopTimer();
        alert(
            "Congratulations! You completed the game!\n\n" +
            "Crystals: " + crystalCount + "/10\n" +
            "Time: " + timerUI.textContent.replace("Time: ","")
        );
        currentLevel = 0;
        crystalCount = 0;
        crystalUI.textContent = crystalCount;
    }
    levelUI.textContent = currentLevel + 1;
    resetLevel();
}

// ---------------------------
// SECRET LEVEL
function checkSecretUnlock(){
    if(crystalCount>=10){
        alert("Secret Level Unlocked!");
    }
}

// ---------------------------
// GAME LOOP
function gameLoop(){
    update();
    draw();
    updateTimer();
    requestAnimationFrame(gameLoop);
}

resetLevel();
gameLoop();