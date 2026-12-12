# Week 8 Recitation: Living Sketches

**Mini project: "Biking in Shanghai"**
GitHub link: *(paste your repo link here)*

## Concept

For this mini project I wanted a small moment from everyday life in Shanghai: a student cycling along the road while a few birds chase the cursor overhead. The scene has two hand-drawn characters, a **cyclist** and a **bird**, each animated from a sequence of six drawings. The sky, skyline, road and trees are drawn with code, which the brief allows.

*[Add a screenshot of the finished sketch here.]*

## Process

**1. Drawing the frames.** I drew each object on its own A4 sheet, keeping its size and position the same, and changed it slightly every time.
- Cyclist: the spokes rotate by 10 degrees per frame and the pedals by 60 degrees per frame. The wheel has six spokes, so after six frames the pattern repeats and the loop is seamless.
- Bird: the wing moves from fully up, through the middle, to fully down and back up.

*[Add photos of your sheets or scans here.]*

**2. Loading the images.** The six frames of each object are loaded in a `for` loop inside `preload()` and pushed into an array, so `cyclist0.jpg ... cyclist5.jpg` end up at indexes 0 to 5.

```js
for (let i = 0; i < NUM_FRAMES; i++) {
  scannedCyclist.push(loadImage("images/cyclist" + i + ".jpg"));
  scannedBird.push(loadImage("images/bird" + i + ".jpg"));
}
```

**3. Cleaning the scans.** A scan has a paper-coloured background, so I wrote `eraseBackground()`. It looks at every pixel and makes light pixels transparent, while the dark pen lines stay solid. A second helper, `crop()`, cuts each sheet down to just the drawing.

**4. Animating.** Each object keeps a `phase` number that grows over time. `floor(phase) % frames.length` turns it into a frame index that loops. I use the same idea for both objects, but the speed is different:
- The cyclist's `phase` grows with its speed, so pedalling gets faster when I hold the mouse button or SPACE.
- Each bird's `phase` grows faster the farther it is from its target, so it flaps hard when chasing and slows down when it catches up.

**5. Making it interactive.**
- The lead bird eases toward `mouseX` / `mouseY`, and flips left or right using `scale(-1, 1)`.
- The other two birds follow the bird in front of them with a delay.
- When any bird gets close to the cyclist, a "ding ding!" bell message appears.
- A small `sin()` wave gives the cyclist and birds a gentle bobbing motion.

**Challenge option:** I used an array of bird objects (each with its own `x`, `y`, `ease`, `size` and `phase`) and a `for` loop to update and draw multiple instances of the same animation.

## What I would improve

- Add a real recorded bike-bell sound for the proximity interaction.
- Draw a second cyclist and a car, so there is more to react to.
- Redraw the frames with more variation so the "boiling" line quality stands out.

## Reflection

**What are the benefits of using arrays in this exercise?**
An array lets me keep all frames of an animation in one variable and pick one by its index. Without arrays I would need `cyclist0`, `cyclist1`, ... as separate variables and a long `if` chain to choose between them. With an array, a single expression such as `frames[floor(phase) % frames.length]` shows the right image and loops automatically. Adding a seventh frame only means adding a file, not changing the logic. Loops can also load, clean and crop every frame with the same few lines. Arrays also made the multiple birds easy: one array of objects stores each bird's position and settings, and one `for` loop updates them all.

**What are the key differences between using external media and drawing with p5.js basic shapes?**
Shapes in p5.js are exact, mathematical and easy to change with variables: I can change a circle's size or colour with one number. External images carry the texture and imperfections of the hand: wobbly lines, uneven pressure and a personal style that would be hard to describe with code. The trade-off is control. A drawn image is fixed, so I can move, scale, rotate and tint it, but I cannot easily change its shape unless I draw another frame. Images also need to be loaded before the sketch starts, they need cleanup (removing the background, cropping), and they depend on files being in the right folder. Shapes are lighter and fully self-contained.

**Is it possible to create generative art by utilizing pre-recorded audio files or pre-defined image files? Explain.**
Yes. Generative art is about a system with rules and some randomness or input producing results that are not fully planned in advance. The raw material can be pre-made. If I keep my frames but let code decide which frame shows, where it appears, how big it is, how fast it moves, and how many copies appear, every run can look different. For example, randomly placed and timed birds, or a sound sample played at a random pitch or triggered by how close two objects are, would give results I did not draw or record in that exact combination. The files act like a vocabulary, and the code is the grammar that makes new sentences from them.
