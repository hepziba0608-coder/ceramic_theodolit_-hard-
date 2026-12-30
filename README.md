# Ceramic Theodolit

A kiln-fired 2D laser-alignment puzzle platformer built with HTML5 Canvas and ES6 JavaScript.

## Features
- **Kiln-Themed Menu** — Animated hearth embers with Play, Settings, and Exit options
- **3 Kiln Levels** — Gradually increasing difficulty (`Level 1: Kiln Hearth`, `Level 2: Mirror Vault`, `Level 3: Ember Prism`)
- **Ceramic Theodolite & Laser Reflections** — Aimable optical theodolite casting multi-bounce glowing laser beams off reflective ceramic surfaces
- **Dynamic Chamber Hazards** — Moving ceramic platforms, glowing thermal cracks, moving ember obstacles, and drifting kiln fog
- **Countdown Timers & Audio** — Timed fog-based puzzles and synthesized Web Audio music & sound effects
- **HUD, Completion & Game Over** — Level progress, pause overlay, animated completion screen, and retry/menu flow

## Controls
- **Move:** `A` / `D` or `ArrowLeft` / `ArrowRight`
- **Jump:** `W` / `ArrowUp` / `Space`
- **Aim Theodolite:** `Q` / `E` or Mouse Cursor
- **Toggle Laser:** `F`
- **Pause / Resume:** `P` or `Esc`
- **Restart Level (when paused):** `R`
- **Mute / Unmute Audio:** `M`

## Project Structure
- `index.html` — Entry point
- `styles/style.css` — Layout and canvas styling
- `src/config.js` — Game configuration and kiln color palette
- `src/main.js` — Application bootstrap
- `src/game.js` — Core `Game` loop and state machine
- `src/menu.js` — Kiln-themed main menu
- `src/environment.js` — `KilnChamber` platforms, reflectors, targets, and hazards
- `src/puzzles.js` — Level definitions for all 3 kiln chambers
- `src/player.js` — `Player` movement, jumping, and platform collision
- `src/theodolite.js` — `CeramicTheodolite` rotation and aiming
- `src/laser.js` — `LaserBeam` raycasting and multi-bounce reflections
- `src/fog.js` — `DriftingFog` distance-based visibility
- `src/audio.js` — `AudioManager` Web Audio music and SFX
- `src/hud.js` — `GameHUD` and pause overlay
- `src/effects.js` — `VisualEffects` lighting and burst particles
- `src/completion.js` — Animated `CompletionScreen`
- `src/gameover.js` — `GameOverScreen`

## Running
Serve the project root with any static HTTP server (e.g., `npx serve .` or VS Code Live Server) and open `index.html`.
