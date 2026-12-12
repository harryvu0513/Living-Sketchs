// Living Sketches: "Biking in Shanghai"
// Hand-drawn frames (cyclist + birds) are stored in arrays and animated in p5.js.

const NUM_FRAMES = 6;
let scannedCyclist = [];   // raw scanned sheets
let scannedBird = [];
let cyclistFrames = [];    // cleaned + cropped frames
let birdFrames = [];

// cyclist state
let cyc = { x: 100, y: 360, phase: 0, speed: 2 };
let bellTimer = 0;

// birds: an array of objects, each with its own properties
let birds = [];

function preload() {
  for (let i = 0; i < NUM_FRAMES; i++) {
    scannedCyclist.push(loadImage("images/cyclist" + i + ".jpg"));
    scannedBird.push(loadImage("images/bird" + i + ".jpg"));
  }
}

function setup() {
  let canvas = createCanvas(800, 500);
  canvas.parent("canvas-container");

  // remove the paper background, then crop each sheet down to the drawing
  eraseBackground(scannedCyclist, 60, 190);
  eraseBackground(scannedBird, 60, 190);
  cyclistFrames = crop(scannedCyclist, 60, 10, 400, 325);
  birdFrames = crop(scannedBird, 130, 30, 310, 280);

  // three birds: the leader follows the mouse, the others follow with a delay
  for (let i = 0; i < 3; i++) {
    birds.push({
      x: 200 + i * 60,
      y: 120 + i * 30,
      ease: 0.06 - i * 0.015,   // lower = lags behind more
      size: 0.55 - i * 0.1,
      phase: i * 2,             // offset so they don't flap in sync
      flapSpeed: 0.2,
      dir: 1
    });
  }
}

function draw() {
  drawScene();
  updateCyclist();
  drawCyclist();
  for (let b of birds) {
    updateBird(b, birds.indexOf(b));
    drawBird(b);
  }
  drawBell();
}

// ---------- coded background (allowed by the brief) ----------
function drawScene() {
  // sky gradient
  for (let y = 0; y < height; y++) {
    let c = lerpColor(color(255, 226, 196), color(190, 225, 245), y / 300);
    stroke(c);
    line(0, y, width, y);
  }
  noStroke();
  // sun
  fill(255, 190, 120, 200);
  circle(650, 110, 70);
  // skyline, simple blocks + a sphere tower
  fill(120, 135, 160);
  let heights = [90, 130, 70, 160, 110, 75, 140, 95];
  for (let i = 0; i < heights.length; i++) {
    rect(40 + i * 45, 340 - heights[i], 38, heights[i]);
  }
  fill(105, 120, 150);
  rect(500, 150, 6, 190);
  circle(503, 250, 30);
  circle(503, 190, 20);
  // river-side road
  fill(90, 92, 100);
  rect(0, 340, width, 160);
  fill(240, 230, 170);
  for (let x = (-frameCount * cyc.speed * 0.6) % 80; x < width; x += 80) {
    rect(x, 430, 40, 5);
  }
  // plane trees
  for (let x = 90; x < width; x += 220) {
    fill(110, 80, 60);
    rect(x, 280, 10, 70);
    fill(110, 160, 90);
    circle(x + 5, 270, 70);
  }
}

// ---------- cyclist ----------
function updateCyclist() {
  let pedaling = mouseIsPressed || keyIsDown(32); // SPACE
  let target = pedaling ? 6 : 2;
  cyc.speed = lerp(cyc.speed, target, 0.08);
  cyc.x += cyc.speed;
  if (cyc.x > width + 40) cyc.x = -300;
  // phase drives which frame we show; floor() gives a whole-number index
  cyc.phase += cyc.speed * 0.07;
}

function drawCyclist() {
  let idx = floor(cyc.phase) % cyclistFrames.length;
  // gentle bob using sin()
  let bob = sin(cyc.phase * 2) * 1.5;
  image(cyclistFrames[idx], cyc.x, cyc.y - 215 + bob, 400 * 0.65, 325 * 0.65);
}

// ---------- birds ----------
function updateBird(b, i) {
  // the leader chases the mouse, the others chase the bird in front
  let tx = i === 0 ? mouseX : birds[i - 1].x - 60;
  let ty = i === 0 ? mouseY : birds[i - 1].y + 20;
  let dx = tx - b.x;
  let dy = ty - b.y;
  b.x += dx * b.ease;
  b.y += dy * b.ease;
  if (abs(dx) > 8) b.dir = dx > 0 ? 1 : -1;

  // flap faster when travelling, glide-flap when close to the target
  let d = dist(b.x, b.y, tx, ty);
  b.flapSpeed = map(constrain(d, 0, 300), 0, 300, 0.1, 0.45);
  b.phase += b.flapSpeed;
}

function drawBird(b) {
  let idx = floor(b.phase) % birdFrames.length;
  let w = 310 * b.size;
  let h = 280 * b.size;
  push();
  translate(b.x, b.y + sin(b.phase * 0.5) * 3);
  scale(b.dir, 1); // flip when flying left
  image(birdFrames[idx], -w / 2, -h / 2, w, h);
  pop();
}

// ---------- interaction: bell when a bird is close to the cyclist ----------
function drawBell() {
  let cx = cyc.x + 400 * 0.65 * 0.6;
  let cy = cyc.y - 100;
  let near = false;
  for (let b of birds) {
    if (dist(b.x, b.y, cx, cy) < 110) near = true;
  }
  if (near) bellTimer = 20;
  if (bellTimer > 0) {
    bellTimer--;
    fill(40);
    noStroke();
    textSize(22);
    textStyle(BOLD);
    text("ding ding!", cx - 30, cy - 90 - (20 - bellTimer));
  }
}

// ---------- helpers for scanned images ----------
// Turns paper-colored pixels transparent. Dark ink stays opaque.
// low/high: brightness values between which the edge fades out.
function eraseBackground(images, low, high) {
  for (let img of images) {
    img.loadPixels();
    for (let i = 0; i < img.pixels.length; i += 4) {
      let bright = (img.pixels[i] + img.pixels[i + 1] + img.pixels[i + 2]) / 3;
      let a = constrain(map(bright, low, high, 255, 0), 0, 255);
      img.pixels[i] = 25;
      img.pixels[i + 1] = 25;
      img.pixels[i + 2] = 30;
      img.pixels[i + 3] = a;
    }
    img.updatePixels();
  }
}

// Returns a new array with every image cropped to x, y, w, h.
function crop(images, x, y, w, h) {
  return images.map((img) => img.get(x, y, w, h));
}
