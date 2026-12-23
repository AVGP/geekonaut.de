---
title: Tiny browser game - no canvas
date: 2026-12-23
tags:
  - web
  - javascript
  - css
  - html
  - games
  - weird stuff
---

The web is an amazing platform and of course you can build all sorts of applications and even games on it!
But how simple can we make it?

## Chrome Dino - famously fun!

The [Chrome Dino](https://chromedino.com/) game is probably well-known among people who've been offline and trying to open a page in Chrome.
It's a nice touch and a welcome distraction.

Like many games, it uses the `<canvas>` element to render the graphics and a minimal HTML document around it.
But what, if we want to use as little JavaScript as possible and still get a game?

That's what we'll set out to do!

## Good artists copy, great artists steal

The idea is to build a basic game that is pretty similar to the chrome dino game - we'll keep the mechanics but redo how we're building the game.
We'll use two emojis for our player (🏃‍➡️) and our obstacle (🌵) and a simple horizontal line as our ground.

The obstacle will move from the right to the left, the player will jump when you tap or click.
Make it over the cactus? Score! Didn't jump in time? Game over.

![The finished game - jump over a cactus or it's game over](/assets/images/post-images/tinygame-done.gif)

Simple.

## A normal browser game setup

Normally, you'd build a game like this:

1. Have a `<canvas>` display your game world
2. Add event listeners to capture inputs, like key presses, clicks, mouse movements, touch gestures - whatever you use
3. Have a JavaScript loop to process inputs, update the game world (score, positions, etc.) and draw it on the canvas

You can do that in vanilla JS or use a helper (called an "engine"), like [Phaser](https://phaser.io/phaser4).

## Let's not be normal. We'll render it in HTML.

But this isn't an article on game development, this is about doing things _weirdly_.

So to honor that intent, we'll avoid using fancy graphics and a `canvas`. We'll use HTML for our game world, CSS to move things and JavaScript for the game loop. That's it.

Let's start building!

## HTML - our stage

```html
<!doctype html>
<html>
  <head>
    <style>
      /* styling and arranging things */
    </style>
  </head>
  <body>
    <span id="score">0</span>
    <hr>
    <div id="player">🏃‍➡️</div>
    <div id="cactus">🌵</div>
    <script>
      // our game logic
    </script>
  </body>
</html>
```

Alright, that's a good start. Score display, player, obstacle and a horizont to give it a bit of depth.

## Styling and positioning

Next up is what goes into the `<style>`!

We're using typography (btw, [great article on Emoji, typography, and the web](https://css-tricks.com/it-all-started-with-emoji-color-typography-on-the-web/)) only in this game, so we'll make sure it's reasonably large.

```style
* {
  margin: 0;
  padding: 0;
  font-family: monospace, sans-serif;
  font-size: 1.6em;
}
div {
  position: fixed;
  top: 5em;
}
hr {
  position: relative;
  top: 4.5em;
}
```

We're making sure there are no surprising spacing issues by setting `margin` and `padding`.
Then we set the font to a nice and nerdy `monospace` or fall back to `sans-serif` which both look nicer than the default `serif` choice.
We also increase the font-size to 160% of the default size. 

As a random side note: The definition of the unit `em` is surprisingly...short... in the specification:

> Equal to the computed value of the font-size property of the element on which it is used.
>
> - [W3C CSS Values and Units Module Level 4](https://www.w3.org/TR/css-values-4/#font-relative-lengths)

That's food for a later article, I think, but effectively the `1.6em` makes the text 60% larger than the default. Good size for our game.

Last but not least we place our player, obstacle and the horizont somewhere to create the actual game world. Done!

## The game loop

Off we go to the content of the `<script>` element. This is where our whole logic lives - capturing inputs, moving things around, scoring, detecting a game over. All of this lives there.

Let's start with getting a handle on the game state and the DOM elements where output needs to go:

```js
const player = document.getElementById('player');
const cactus = document.getElementById('cactus');
const scoreBoard = document.getElementById('score');

var score = 0;
var cactusPos = 100;
var playerPos = 0;
```

This sets up things we'll need later. The first three are constants, because the three HTML elements themselves y won't change, we'll only update their properties (like their text or their style properties). The other three things are keeping track of the changing state of the game, like the position of the cactus or the score.

Time to get a move on! Let's move the cactus from right to left. To do so, we move it's `style.left` to a percentage from 99 to 0, then reset it to 99 and rinse, repeat:

```js
function render() {
  if(cactusPos < 1) {
    cactusPos = 100;
  }
  cactusPos--;
  cactus.style.left = cactusPos + '%';
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
```

Here, we're setting up a function called `render` that checks if the `cactusPos` is smaller than zero and resets it to 100 if it is.
It then reduces `cactusPos` by one and uses the value as a percentage of the page width by setting the HTML element's style accordingly.

Last but not least, it calls `requestAnimationFrame` with itself as the argument. We then do the same to get the ball rolling.

What does this `requestAnimationFrame` do?
Well, it basically tells the browser "whenever you're ready to run some code that changes what's on screen, please run this function I give you".

But here's what we see when we try it out:
![Too fast!](/assets/images/post-images/tiny-game-raf.gif)

Thats, uh, fast. And it's not always the same speed, either!
[As the MDN article explains](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) it generally matches the refresh rate of the screen, so our function runs anything between 60 and 140 times per second in a normal situation. We can make that work by calculating the change in position relative to the frame rate, but I'm lazy, so we just accept small performance losses and just use `setInterval` to run ~33 times per second:

```js
function render() {
  if(cactusPos < 1) {
    cactusPos = 100;
  }
  cactusPos--;
  cactus.style.left = cactusPos + '%';
}

setInterval(render, 30); // calls our render function every 30ish millseconds. Best effort.
```

Please note that this is **not best practice** to do rendering work in the browser, but hey, none of what we're doing here is anyway.

Ok, so we have moving cactus, but no jumping. Let's get jumping!

First things first, we'll introduce a new variable `velocity` that will allow us to start the jump fast and then move slower at the end of a jump.
We'll then capture clicks (which also captures tap events on mobile):

```js
document.addEventListener('click', function jump() {
  if(playerPos > 0) return;
  velocity = 1.25;
});
```

We check if we're currently in the air in which case we won't jump, otherwise we set the velocity to `1.25`, a value I found by trying out a bunch of different numbers until it felt right to me.

We also need to add some stuff to the `render` function to actually make our player move on screen:

```js
if(playerPos + velocity >= 0) {
  playerPos += velocity;
  velocity -= 0.25;
}
player.style.top = (5 - playerPos) + 'em';
```

So if we have a velocity and aren't on the ground, we move a bit. We then set the player position either to `5em` or whatever `5-playerPos` is. That means the player will be farther away from the ground during a jump.

And with that, we got our game allllmost ready. We still need to score points when we jumped a cactus successfully and the game should end when we "hit" a cactus. Hitting a cactus is basically a cactus reaching the left side of the screen without the player being in the air. So we can extend the logic that moves the cactus a bit to do both of these things: scoring and ending the game.

```js
if(cactusPos < 1) {
  // here's the new part
  if(playerPos < 1) { // if we're not jumping when the cactus hits the left side, we've failed
    alert('Game Over! Your score: ' + score);
    score = 0;
  } else { // if we haven't failed, we scored, whee!
    score++;
  }
  scoreBoard.textContent = score; // update the scoreboard
  cactusPos = 100;
}
```

Game done!

## Finishing touches

Last but not least we can do a few small adjustments.
Like starting the cactus at 100% left so it's not overlapping the player at the beginning:

```html
<div id="cactus" style="left:100%">🌵</div>
```

We can also only start the game on the first click, rather than immediately when you open the page. To do so, we keep track of our `setInterval` ID, which is what the `setInterval` function returns:

```js
// where we declare the other variables we add this:
var gameLoop = 0; // we don't have a game loop yet

// ...

// we remove the setInterval where it was and put this into our jump function:
document.addEventListener('click', function jump() {
  if(gameLoop === 0) { // if the game didn't start yet...
    gameLoop = setInterval(render, 30); // let's start and keep the ID for later...
  }
  if(playerPos === 0) {
    velocity = 1.25;
  }
});
```

If the game ends, closing the `alert` immediately resumes the game. We can change that by using `clearInterval` with the ID in `gameLoop`:

```js
if(playerPos < 1) {
  clearInterval(gameLoop); // stop the loop
  alert('Game Over! Your score: ' + score);
  // reset...
  score = 0;
  gameLoop = 0;
}
```

And with that, our game is ready!

Here's the [full source code](https://gist.github.com/AVGP/20615bf8fdceb8fef278fbe5eaa2ce48) or just play it below or use <a id="gamelink">this link</a>.
<script>
  const html = `data:text/html;base64,PCFkb2N0eXBlIGh0bWw+DQo8aHRtbD4NCiAgPGhlYWQ+DQogICAgPHN0eWxlPg0KICAgICAgKiB7DQogICAgICAgIGZvbnQtZmFtaWx5OiBtb25vc3BhY2UsIHNhbnMtc2VyaWY7DQogICAgICAgIGZvbnQtc2l6ZTogMS42ZW07DQogICAgICAgIG1hcmdpbjogMDsNCiAgICAgICAgcGFkZGluZzogMDsNCiAgICAgIH0NCiAgICAgIGRpdiB7DQogICAgICAgIHBvc2l0aW9uOiBmaXhlZDsNCiAgICAgICAgdG9wOiA1ZW07DQogICAgICB9DQogICAgICBociB7DQogICAgICAgIHBvc2l0aW9uOiByZWxhdGl2ZTsNCiAgICAgICAgdG9wOiA0LjVlbTsNCiAgICAgIH0NCiAgICA8L3N0eWxlPg0KICA8L2hlYWQ+DQogIDxib2R5Pg0KICAgIDxzcGFuIGlkPSJzY29yZSI+MDwvc3Bhbj4NCiAgICA8aHI+DQogICAgPGRpdiBpZD0icGxheWVyIj7wn4+D4oCN4p6h77iPPC9kaXY+DQogICAgPGRpdiBpZD0iY2FjdHVzIiBzdHlsZT0ibGVmdDoxMDAlIj7wn4y1PC9kaXY+DQogICAgPHNjcmlwdD4NCiAgICAgIGNvbnN0IHBsYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5ZXInKTsNCiAgICAgIGNvbnN0IGNhY3R1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWN0dXMnKTsNCiAgICAgIGNvbnN0IHNjb3JlQm9hcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUnKTsNCg0KICAgICAgdmFyIHNjb3JlID0gMDsNCiAgICAgIHZhciBjYWN0dXNQb3MgPSAxMDA7DQogICAgICB2YXIgcGxheWVyUG9zID0gMDsNCiAgICAgIHZhciB2ZWxvY2l0eSA9IDA7DQogICAgICB2YXIgZ2FtZUxvb3AgPSAwOw0KDQogICAgICBmdW5jdGlvbiByZW5kZXIoKSB7DQogICAgICAgIGlmKGNhY3R1c1BvcyA8IDEpIHsgLy8gaWYgdGhlIGNhY3R1cyBoaXRzIHRoZSBsZWZ0IGVkZ2Ugb2YgdGhlIHNjcmVlbg0KICAgICAgICAgIGlmKHBsYXllclBvcyA8IDEpIHsgLy8gd2UgZGlkbid0IGp1bXAsIG9vcHMNCiAgICAgICAgICAgIGNsZWFySW50ZXJ2YWwoZ2FtZUxvb3ApOyAvLyBzdG9wIHRoZSBsb29wDQogICAgICAgICAgICBhbGVydCgnR2FtZSBPdmVyISBZb3VyIHNjb3JlOiAnICsgc2NvcmUpOyAvLyBzaG93IHVzIHRoZSBzY29yZQ0KICAgICAgICAgICAgLy8gcmVzZXQuLi4NCiAgICAgICAgICAgIHNjb3JlID0gMDsNCiAgICAgICAgICAgIGdhbWVMb29wID0gMDsNCiAgICAgICAgICB9IGVsc2UgeyAvLyB3ZSBqdW1wZWQgb3ZlciB0aGUgY2FjdHVzDQogICAgICAgICAgICBzY29yZSsrOyAvLyBpbmNyZW1lbnQgdGhlIHNjb3JlDQogICAgICAgICAgfQ0KICAgICAgICAgIHNjb3JlQm9hcmQudGV4dENvbnRlbnQgPSBzY29yZTsgLy8gc2hvdyB0aGUgc2NvcmUgb24gdGhlIHBhZ2UNCiAgICAgICAgICBjYWN0dXNQb3MgPSAxMDA7IC8vIG1vdmUgdGhlIGNhY3R1cyBiYWNrIHRvIHRoZSByaWdodCBzaWRlIG9mIHRoZSBzY3JlZW4NCiAgICAgICAgfQ0KICAgICAgICBjYWN0dXNQb3MtLTsNCiAgICAgICAgY2FjdHVzLnN0eWxlLmxlZnQgPSBjYWN0dXNQb3MgKyAnJSc7DQoNCiAgICAgICAgaWYocGxheWVyUG9zICsgdmVsb2NpdHkgPj0gMCkgeyAvLyBpZiB3ZSBhcmUgYWJvdmUgdGhlIGdyb3VuZA0KICAgICAgICAgIHBsYXllclBvcyArPSB2ZWxvY2l0eTsgLy8gbW92ZS4uLg0KICAgICAgICAgIHZlbG9jaXR5IC09IDAuMjU7ICAgICAgLy8gYW5kIHJlZHVjZSB2ZWxvY2l0eQ0KICAgICAgICB9DQogICAgICAgIHBsYXllci5zdHlsZS50b3AgPSAoNSAtIHBsYXllclBvcykgKyAnZW0nOw0KICAgICAgfQ0KDQogICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGZ1bmN0aW9uIGp1bXAoKSB7DQogICAgICAgIGlmKGdhbWVMb29wID09PSAwKSB7IC8vIGdhbWUgaGFzbid0IHN0YXJ0ZWQgeWV0DQogICAgICAgICAgZ2FtZUxvb3AgPSBzZXRJbnRlcnZhbChyZW5kZXIsIDMwKTsNCiAgICAgICAgfQ0KICAgICAgICBpZihwbGF5ZXJQb3MgPT09IDApIHsgLy8gaWYgd2UgYXJlIG9uIHRoZSBncm91bmQNCiAgICAgICAgICB2ZWxvY2l0eSA9IDEuMjU7IC8vIGdpdmUgdXMgc29tZSB2ZWxvY2l0eSBmb3IgdGhlIGp1bXANCiAgICAgICAgfQ0KICAgICAgfSk7DQogICAgPC9zY3JpcHQ+DQogIDwvYm9keT4NCjwvaHRtbD4NCg==`;
  fetch(html).then(r => r.blob()).then(blob => document.getElementById("gamelink").href = URL.createObjectURL(blob));
</script>

<iframe src="data:text/html;base64,PCFkb2N0eXBlIGh0bWw+DQo8aHRtbD4NCiAgPGhlYWQ+DQogICAgPHN0eWxlPg0KICAgICAgKiB7DQogICAgICAgIGZvbnQtZmFtaWx5OiBtb25vc3BhY2UsIHNhbnMtc2VyaWY7DQogICAgICAgIGZvbnQtc2l6ZTogMS42ZW07DQogICAgICAgIG1hcmdpbjogMDsNCiAgICAgICAgcGFkZGluZzogMDsNCiAgICAgIH0NCiAgICAgIGRpdiB7DQogICAgICAgIHBvc2l0aW9uOiBmaXhlZDsNCiAgICAgICAgdG9wOiA1ZW07DQogICAgICB9DQogICAgICBociB7DQogICAgICAgIHBvc2l0aW9uOiByZWxhdGl2ZTsNCiAgICAgICAgdG9wOiA0LjVlbTsNCiAgICAgIH0NCiAgICA8L3N0eWxlPg0KICA8L2hlYWQ+DQogIDxib2R5Pg0KICAgIDxzcGFuIGlkPSJzY29yZSI+MDwvc3Bhbj4NCiAgICA8aHI+DQogICAgPGRpdiBpZD0icGxheWVyIj7wn4+D4oCN4p6h77iPPC9kaXY+DQogICAgPGRpdiBpZD0iY2FjdHVzIiBzdHlsZT0ibGVmdDoxMDAlIj7wn4y1PC9kaXY+DQogICAgPHNjcmlwdD4NCiAgICAgIGNvbnN0IHBsYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5ZXInKTsNCiAgICAgIGNvbnN0IGNhY3R1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYWN0dXMnKTsNCiAgICAgIGNvbnN0IHNjb3JlQm9hcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUnKTsNCg0KICAgICAgdmFyIHNjb3JlID0gMDsNCiAgICAgIHZhciBjYWN0dXNQb3MgPSAxMDA7DQogICAgICB2YXIgcGxheWVyUG9zID0gMDsNCiAgICAgIHZhciB2ZWxvY2l0eSA9IDA7DQogICAgICB2YXIgZ2FtZUxvb3AgPSAwOw0KDQogICAgICBmdW5jdGlvbiByZW5kZXIoKSB7DQogICAgICAgIGlmKGNhY3R1c1BvcyA8IDEpIHsgLy8gaWYgdGhlIGNhY3R1cyBoaXRzIHRoZSBsZWZ0IGVkZ2Ugb2YgdGhlIHNjcmVlbg0KICAgICAgICAgIGlmKHBsYXllclBvcyA8IDEpIHsgLy8gd2UgZGlkbid0IGp1bXAsIG9vcHMNCiAgICAgICAgICAgIGNsZWFySW50ZXJ2YWwoZ2FtZUxvb3ApOyAvLyBzdG9wIHRoZSBsb29wDQogICAgICAgICAgICBhbGVydCgnR2FtZSBPdmVyISBZb3VyIHNjb3JlOiAnICsgc2NvcmUpOyAvLyBzaG93IHVzIHRoZSBzY29yZQ0KICAgICAgICAgICAgLy8gcmVzZXQuLi4NCiAgICAgICAgICAgIHNjb3JlID0gMDsNCiAgICAgICAgICAgIGdhbWVMb29wID0gMDsNCiAgICAgICAgICB9IGVsc2UgeyAvLyB3ZSBqdW1wZWQgb3ZlciB0aGUgY2FjdHVzDQogICAgICAgICAgICBzY29yZSsrOyAvLyBpbmNyZW1lbnQgdGhlIHNjb3JlDQogICAgICAgICAgfQ0KICAgICAgICAgIHNjb3JlQm9hcmQudGV4dENvbnRlbnQgPSBzY29yZTsgLy8gc2hvdyB0aGUgc2NvcmUgb24gdGhlIHBhZ2UNCiAgICAgICAgICBjYWN0dXNQb3MgPSAxMDA7IC8vIG1vdmUgdGhlIGNhY3R1cyBiYWNrIHRvIHRoZSByaWdodCBzaWRlIG9mIHRoZSBzY3JlZW4NCiAgICAgICAgfQ0KICAgICAgICBjYWN0dXNQb3MtLTsNCiAgICAgICAgY2FjdHVzLnN0eWxlLmxlZnQgPSBjYWN0dXNQb3MgKyAnJSc7DQoNCiAgICAgICAgaWYocGxheWVyUG9zICsgdmVsb2NpdHkgPj0gMCkgeyAvLyBpZiB3ZSBhcmUgYWJvdmUgdGhlIGdyb3VuZA0KICAgICAgICAgIHBsYXllclBvcyArPSB2ZWxvY2l0eTsgLy8gbW92ZS4uLg0KICAgICAgICAgIHZlbG9jaXR5IC09IDAuMjU7ICAgICAgLy8gYW5kIHJlZHVjZSB2ZWxvY2l0eQ0KICAgICAgICB9DQogICAgICAgIHBsYXllci5zdHlsZS50b3AgPSAoNSAtIHBsYXllclBvcykgKyAnZW0nOw0KICAgICAgfQ0KDQogICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGZ1bmN0aW9uIGp1bXAoKSB7DQogICAgICAgIGlmKGdhbWVMb29wID09PSAwKSB7IC8vIGdhbWUgaGFzbid0IHN0YXJ0ZWQgeWV0DQogICAgICAgICAgZ2FtZUxvb3AgPSBzZXRJbnRlcnZhbChyZW5kZXIsIDMwKTsNCiAgICAgICAgfQ0KICAgICAgICBpZihwbGF5ZXJQb3MgPT09IDApIHsgLy8gaWYgd2UgYXJlIG9uIHRoZSBncm91bmQNCiAgICAgICAgICB2ZWxvY2l0eSA9IDEuMjU7IC8vIGdpdmUgdXMgc29tZSB2ZWxvY2l0eSBmb3IgdGhlIGp1bXANCiAgICAgICAgfQ0KICAgICAgfSk7DQogICAgPC9zY3JpcHQ+DQogIDwvYm9keT4NCjwvaHRtbD4NCg==" width="100%" height="420"></iframe>

Thanks for playing :-)