let pathWidth = 50; 
let startX = 50;
let startY;
let startRadius = 25;
let numPoints = 5; // 依照需求，固定為 5 個點
let topPoints = [];
let bottomPoints = [];
let gameState = "START_SCREEN"; // 狀態：START_SCREEN, PLAYING, GAME_OVER, WIN

function setup() {
  createCanvas(900, 500);
  startY = height / 2;
  generateTrack();
}

function generateTrack() {
  topPoints = [];
  bottomPoints = [];
  noiseSeed(millis()); 
  
  for (let i = 0; i < numPoints; i++) {
    let x = map(i, 0, numPoints - 1, 0, width);
    let baseY = height / 2;
    // 使用較大的 noise 步進值讓 5 個點看起來有明顯的折線感
    let offset = (noise(i * 0.8) - 0.5) * 300;
    let gap = random(30, 60); // 每一段產生 30 到 60 間的隨機距離
    
    // 確保起點與終點稍微平直，方便玩家滑入
    if (i === 0 || i === numPoints - 1) offset = 0;
    
    topPoints.push({ x: x, y: baseY + offset - gap / 2 });
    bottomPoints.push({ x: x, y: baseY + offset + gap / 2 });
  }
}

function draw() {
  background(40);
  
  drawTrack();
  
  if (gameState === "START_SCREEN") {
    showStartButton();
  } else if (gameState === "PLAYING") {
    updateGame();
  } else if (gameState === "GAME_OVER") {
    showEndScreen("觸電失敗！", color(255, 50, 50));
  } else if (gameState === "WIN") {
    showEndScreen("成功過關！", color(50, 255, 50));
  }
}

function drawTrack() {
  // 繪製軌道中間的空格空間（半透明灰色）
  fill(255, 255, 255, 40);
  noStroke();
  beginShape();
  for (let p of topPoints) vertex(p.x, p.y);
  for (let i = bottomPoints.length - 1; i >= 0; i--) vertex(bottomPoints[i].x, bottomPoints[i].y);
  endShape(CLOSE);

  // 使用 vertex 指令繪製上下線條
  stroke(255);
  strokeWeight(4);
  noFill();
  beginShape();
  for (let p of topPoints) vertex(p.x, p.y);
  endShape();
  beginShape();
  for (let p of bottomPoints) vertex(p.x, p.y);
  endShape();
}

function showStartButton() {
  fill(0, 255, 0, 150);
  noStroke();
  ellipse(startX, startY, startRadius * 2);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text("點擊開始", startX, startY);

  if (mouseIsPressed && dist(mouseX, mouseY, startX, startY) < startRadius) {
    gameState = "PLAYING";
  }
}

function updateGame() {
  // 繪製玩家位置（小藍點）
  fill(0, 150, 255);
  noStroke();
  ellipse(mouseX, mouseY, 10);

  // 碰撞偵測邏輯
  // 1. 找出滑鼠位於哪一個線段區間 (5個點共有 4 個區間)
  let segmentWidth = width / (numPoints - 1);
  let index = floor(mouseX / segmentWidth);
  
  if (index >= 0 && index < numPoints - 1) {
    let p1 = topPoints[index];
    let p2 = topPoints[index + 1];
    
    // 2. 使用線性插值 (lerp) 計算滑鼠當前 X 座標對應的 Y 邊界
    // 因為 vertex 是直線，lerp 的結果會非常精準
    let t = (mouseX - p1.x) / (p2.x - p1.x);
    let currentTopY = lerp(topPoints[index].y, topPoints[index + 1].y, t);
    let currentBottomY = lerp(bottomPoints[index].y, bottomPoints[index + 1].y, t);

    // 3. 判斷是否碰到線條或超出範圍 (<= 或 >= 即判定碰觸)
    if (mouseY <= currentTopY || mouseY >= currentBottomY) {
      gameState = "GAME_OVER";
    }
  }

  // 勝利判定
  if (mouseX > width - 10) {
    gameState = "WIN";
  }
}

function showEndScreen(msg, col) {
  fill(0, 0, 0, 180);
  rect(0, 0, width, height);
  fill(col);
  textSize(60);
  textAlign(CENTER, CENTER);
  text(msg, width / 2, height / 2);
  fill(255);
  textSize(20);
  text("點擊畫面重新開始", width / 2, height / 2 + 70);
}

function mousePressed() {
  if (gameState === "GAME_OVER" || gameState === "WIN") {
    generateTrack();
    gameState = "START_SCREEN";
  }
}
