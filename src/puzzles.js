export const PUZZLES = [
  {
    name: 'Level 1: Kiln Hearth',
    timeLimit: null,
    platforms: [
      { x: 40, y: 480, width: 170, height: 24, type: 'stoneware' },
      { x: 265, y: 430, width: 130, height: 22, type: 'glazed' },
      { x: 455, y: 380, width: 140, height: 22, type: 'stoneware' },
      { x: 645, y: 450, width: 115, height: 24, type: 'glazed' },
      { x: 160, y: 310, width: 150, height: 20, type: 'glazed' },
      { x: 390, y: 260, width: 160, height: 20, type: 'stoneware' },
    ],
    gaps: [
      { x: 210, width: 55 },
      { x: 395, width: 60 },
      { x: 595, width: 50 },
    ],
    reflectiveSurfaces: [
      { x1: 220, y1: 160, x2: 290, y2: 110 },
      { x1: 580, y1: 130, x2: 650, y2: 190 },
    ],
    targets: [
      { x: 470, y: 120, radius: 16, activated: false },
      { x: 700, y: 230, radius: 16, activated: false },
    ],
    thermalCracks: [
      { x: 315, y: 422, width: 34, height: 10 },
    ],
    movingPlatforms: [
      { x: 260, y: 200, width: 115, height: 18, type: 'glazed', startX: 260, startY: 200, rangeX: 90, rangeY: 0, speed: 1.1 },
    ],
    movingObstacles: [],
  },
  {
    name: 'Level 2: Mirror Vault',
    timeLimit: 45,
    platforms: [
      { x: 40, y: 480, width: 160, height: 24, type: 'stoneware' },
      { x: 255, y: 410, width: 140, height: 22, type: 'glazed' },
      { x: 460, y: 340, width: 150, height: 22, type: 'stoneware' },
      { x: 640, y: 440, width: 120, height: 24, type: 'glazed' },
    ],
    gaps: [
      { x: 200, width: 55 },
      { x: 395, width: 65 },
    ],
    reflectiveSurfaces: [
      { x1: 140, y1: 120, x2: 210, y2: 170 },
      { x1: 420, y1: 100, x2: 500, y2: 100 },
      { x1: 660, y1: 160, x2: 720, y2: 230 },
    ],
    targets: [
      { x: 300, y: 220, radius: 16, activated: false },
      { x: 600, y: 250, radius: 16, activated: false },
    ],
    thermalCracks: [
      { x: 300, y: 402, width: 36, height: 10 },
      { x: 515, y: 332, width: 36, height: 10 },
    ],
    movingPlatforms: [
      { x: 180, y: 290, width: 115, height: 18, type: 'glazed', startX: 180, startY: 290, rangeX: 0, rangeY: 60, speed: 1.6 },
    ],
    movingObstacles: [
      { x: 480, y: 250, width: 28, height: 28, startX: 480, startY: 250, rangeX: 80, rangeY: 0, speed: 2.0 },
    ],
  },
  {
    name: 'Level 3: Ember Prism',
    timeLimit: 60,
    platforms: [
      { x: 40, y: 480, width: 150, height: 24, type: 'stoneware' },
      { x: 245, y: 440, width: 130, height: 22, type: 'glazed' },
      { x: 435, y: 390, width: 130, height: 22, type: 'stoneware' },
      { x: 620, y: 330, width: 140, height: 22, type: 'glazed' },
    ],
    gaps: [
      { x: 190, width: 55 },
      { x: 375, width: 60 },
      { x: 565, width: 55 },
    ],
    reflectiveSurfaces: [
      { x1: 180, y1: 180, x2: 250, y2: 130 },
      { x1: 490, y1: 110, x2: 560, y2: 160 },
      { x1: 350, y1: 240, x2: 420, y2: 240 },
    ],
    targets: [
      { x: 120, y: 280, radius: 16, activated: false },
      { x: 680, y: 180, radius: 16, activated: false },
      { x: 420, y: 180, radius: 16, activated: false },
    ],
    thermalCracks: [
      { x: 290, y: 432, width: 34, height: 10 },
      { x: 480, y: 382, width: 34, height: 10 },
      { x: 660, y: 322, width: 34, height: 10 },
    ],
    movingPlatforms: [
      { x: 310, y: 320, width: 110, height: 18, type: 'stoneware', startX: 310, startY: 320, rangeX: 110, rangeY: 0, speed: 1.9 },
    ],
    movingObstacles: [
      { x: 560, y: 260, width: 26, height: 26, startX: 560, startY: 260, rangeX: 0, rangeY: 70, speed: 2.6 },
      { x: 220, y: 250, width: 24, height: 24, startX: 220, startY: 250, rangeX: 60, rangeY: 0, speed: 2.2 },
    ],
  },
];
