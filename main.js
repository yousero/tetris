const canvas = document.querySelector('#canvas')
const ctx = canvas.getContext('2d')

const HEIGHT = 720
const WIDTH = 720

const COLORS = {
  'yellow': '#f1f100',
  'purple': '#9900f1',
  'green': '#00f100',
  'cyan': '#00f1f1',
  'blue': '#0000f1',
  'orange': '#f18900',
  'red': '#f10000'
}

const COLORS_ARR = Object.values(COLORS)

const BG_COLOR = '#212121'
const FIELD_COLOR = '#d2d2d2'
const GRID_COLOR = '#333333'

canvas.height = HEIGHT
canvas.width = WIDTH

const BLOCK_SIZE = 30
const GRID_WIDTH = 10
const GRID_HEIGHT = 20
const FIELD_X = 180
const FIELD_Y = 90
const FALL_SPEED = 500
const FAST_FALL_SPEED = 50

const SHAPES = [
  {
    shape: [
      [0,0,0,0],
      [1,1,1,1],
      [0,0,0,0],
      [0,0,0,0]
    ],
    color: 3
  },
  {
    shape: [
      [1,0,0],
      [1,1,1],
      [0,0,0]
    ],
    color: 4
  },
  {
    shape: [
      [0,0,1],
      [1,1,1],
      [0,0,0]
    ],
    color: 6
  },
  {
    shape: [
      [1,1],
      [1,1]
    ],
    color: 0
  },
  {
    shape: [
      [0,1,1],
      [1,1,0],
      [0,0,0]
    ],
    color: 2
  },
  {
    shape: [
      [0,1,0],
      [1,1,1],
      [0,0,0]
    ],
    color: 1
  },
  {
    shape: [
      [1,1,0],
      [0,1,1],
      [0,0,0]
    ],
    color: 5
  }
]

let score = 0
let level = 1
let linesCleared = 0
let gameOver = false
let gameInterval = null
let isPaused = false

const gameBoard = Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(-1))

let currentPiece = null
let currentX = 0
let currentY = 0

function init() {
  drawBackground()
  createNewPiece()
  drawGameBoard()
  drawCurrentPiece()
  updateScoreDisplay()
  
  if (!gameInterval) {
    gameInterval = setInterval(gameLoop, FALL_SPEED)
  }
}

function drawBackground() {
  ctx.fillStyle = BG_COLOR
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  
  ctx.fillStyle = FIELD_COLOR
  ctx.fillRect(FIELD_X - 2, FIELD_Y - 2, GRID_WIDTH * BLOCK_SIZE + 4, GRID_HEIGHT * BLOCK_SIZE + 4)
  
  ctx.strokeStyle = GRID_COLOR
  ctx.lineWidth = 1
  
  for (let i = 0; i <= GRID_WIDTH; i++) {
    ctx.beginPath()
    ctx.moveTo(FIELD_X + i * BLOCK_SIZE, FIELD_Y)
    ctx.lineTo(FIELD_X + i * BLOCK_SIZE, FIELD_Y + GRID_HEIGHT * BLOCK_SIZE)
    ctx.stroke()
  }
  
  for (let j = 0; j <= GRID_HEIGHT; j++) {
    ctx.beginPath()
    ctx.moveTo(FIELD_X, FIELD_Y + j * BLOCK_SIZE)
    ctx.lineTo(FIELD_X + GRID_WIDTH * BLOCK_SIZE, FIELD_Y + j * BLOCK_SIZE)
    ctx.stroke()
  }
  
  for (let i = 0; i < GRID_WIDTH; i++) {
    for (let j = 0; j < GRID_HEIGHT; j++) {
      ctx.fillStyle = BG_COLOR
      ctx.fillRect(FIELD_X + i * BLOCK_SIZE, FIELD_Y + j * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1)
    }
  }

  drawInfoPanel()
}

function drawInfoPanel() {
  const infoX = FIELD_X + GRID_WIDTH * BLOCK_SIZE + 30

  ctx.fillStyle = '#FFFFFF'
  ctx.font = '24px Arial'
  ctx.fillText('SCORE:', infoX, 150)
  ctx.font = '36px Arial'
  ctx.fillText(score.toString(), infoX, 190)

  ctx.font = '24px Arial'
  ctx.fillText('LEVEL:', infoX, 250)
  ctx.font = '36px Arial'
  ctx.fillText(level.toString(), infoX, 290)

  ctx.font = '24px Arial'
  ctx.fillText('LINES:', infoX, 350)
  ctx.font = '36px Arial'
  ctx.fillText(linesCleared.toString(), infoX, 390)

  ctx.font = '18px Arial'
  ctx.fillText('CONTROLS:', infoX, 450)
  ctx.font = '14px Arial'
  ctx.fillText('← → : Move', infoX, 480)
  ctx.fillText('↑ : Rotate', infoX, 505)
  ctx.fillText('↓ : Speed up', infoX, 530)
  ctx.fillText('P : Pause', infoX, 555)
  ctx.fillText('R : Restart', infoX, 580)
}

function updateScoreDisplay() {
  drawBackground()
  drawGameBoard()
  drawCurrentPiece()
}

function createNewPiece() {
  const shapeIndex = Math.floor(Math.random() * SHAPES.length)
  currentPiece = JSON.parse(JSON.stringify(SHAPES[shapeIndex]))
  currentX = Math.floor(GRID_WIDTH / 2) - Math.floor(currentPiece.shape[0].length / 2)
  currentY = 0

  if (checkCollision(currentX, currentY, currentPiece.shape)) {
    gameOver = true
    clearInterval(gameInterval)
    gameInterval = null
    drawGameOver()
    return false
  }
  
  return true
}

function drawGameBoard() {
  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      if (gameBoard[y][x] !== -1) {
        drawBlock(x, y, gameBoard[y][x])
      }
    }
  }
}

function drawCurrentPiece() {
  if (!currentPiece) return
  
  for (let y = 0; y < currentPiece.shape.length; y++) {
    for (let x = 0; x < currentPiece.shape[y].length; x++) {
      if (currentPiece.shape[y][x]) {
        drawBlock(currentX + x, currentY + y, currentPiece.color)
      }
    }
  }
}

function drawBlock(x, y, colorIndex) {
  const pixelX = FIELD_X + x * BLOCK_SIZE
  const pixelY = FIELD_Y + y * BLOCK_SIZE

  ctx.fillStyle = FIELD_COLOR
  ctx.fillRect(pixelX, pixelY, BLOCK_SIZE, BLOCK_SIZE)

  ctx.fillStyle = COLORS_ARR[colorIndex]
  ctx.fillRect(pixelX + 1, pixelY + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(pixelX + 1, pixelY + 1, BLOCK_SIZE - 2, 3)
  ctx.fillRect(pixelX + 1, pixelY + 1, 3, BLOCK_SIZE - 2)
  
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
  ctx.fillRect(pixelX + BLOCK_SIZE - 4, pixelY + 1, 3, BLOCK_SIZE - 2)
  ctx.fillRect(pixelX + 1, pixelY + BLOCK_SIZE - 4, BLOCK_SIZE - 2, 3)
}

function checkCollision(x, y, shape) {
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const newX = x + col
        const newY = y + row

        if (newX < 0 || newX >= GRID_WIDTH || newY >= GRID_HEIGHT) {
          return true
        }

        if (newY >= 0 && gameBoard[newY][newX] !== -1) {
          return true
        }
      }
    }
  }
  return false
}

function rotatePiece() {
  if (!currentPiece) return
  
  const originalShape = currentPiece.shape
  const rows = originalShape.length
  const cols = originalShape[0].length

  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0))
  
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      rotated[x][rows - 1 - y] = originalShape[y][x]
    }
  }

  if (!checkCollision(currentX, currentY, rotated)) {
    currentPiece.shape = rotated
  }
}

function mergePiece() {
  for (let y = 0; y < currentPiece.shape.length; y++) {
    for (let x = 0; x < currentPiece.shape[y].length; x++) {
      if (currentPiece.shape[y][x]) {
        const boardY = currentY + y
        const boardX = currentX + x
        
        if (boardY >= 0) {
          gameBoard[boardY][boardX] = currentPiece.color
        }
      }
    }
  }
}

function clearLines() {
  let linesToClear = 0
  
  for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
    let isLineFull = true
    
    for (let x = 0; x < GRID_WIDTH; x++) {
      if (gameBoard[y][x] === -1) {
        isLineFull = false
        break
      }
    }
    
    if (isLineFull) {
      for (let yy = y; yy > 0; yy--) {
        for (let x = 0; x < GRID_WIDTH; x++) {
          gameBoard[yy][x] = gameBoard[yy - 1][x]
        }
      }

      for (let x = 0; x < GRID_WIDTH; x++) {
        gameBoard[0][x] = -1
      }
      
      linesToClear++
      y++
    }
  }
  
  if (linesToClear > 0) {
    linesCleared += linesToClear
    score += linesToClear * 100 * level

    level = Math.floor(linesCleared / 10) + 1

    clearInterval(gameInterval)
    const newSpeed = Math.max(50, FALL_SPEED - (level - 1) * 50)
    gameInterval = setInterval(gameLoop, newSpeed)
  }
}

function movePiece(dx, dy) {
  if (!currentPiece || gameOver || isPaused) return
  
  if (!checkCollision(currentX + dx, currentY + dy, currentPiece.shape)) {
    currentX += dx
    currentY += dy
    return true
  }

  if (dy > 0) {
    mergePiece()
    clearLines()
    createNewPiece()
  }
  
  return false
}

function dropPiece() {
  while (movePiece(0, 1)) {
  }
}

function gameLoop() {
  if (gameOver || isPaused) return
  
  movePiece(0, 1)
  
  drawBackground()
  drawGameBoard()
  drawCurrentPiece()
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)'
  ctx.fillRect(FIELD_X, FIELD_Y + 200, GRID_WIDTH * BLOCK_SIZE, 100)
  
  ctx.fillStyle = '#FF0000'
  ctx.font = 'bold 48px Arial'
  ctx.textAlign = 'center'
  ctx.fillText('GAME OVER', FIELD_X + GRID_WIDTH * BLOCK_SIZE / 2, FIELD_Y + 250)
  
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '24px Arial'
  ctx.fillText('Press R to restart', FIELD_X + GRID_WIDTH * BLOCK_SIZE / 2, FIELD_Y + 290)
  ctx.textAlign = 'left'
}

function restartGame() {
  score = 0
  level = 1
  linesCleared = 0
  gameOver = false
  isPaused = false

  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      gameBoard[y][x] = -1
    }
  }
  
  clearInterval(gameInterval)
  init()
}

document.addEventListener('keydown', (event) => {
  if (gameOver && event.key === 'r') {
    restartGame()
    return
  }
  
  if (event.key === 'p') {
    isPaused = !isPaused
    if (!isPaused && !gameInterval) {
      gameInterval = setInterval(gameLoop, FALL_SPEED)
    }
    return
  }
  
  if (isPaused || gameOver) return
  
  switch (event.key) {
    case 'ArrowLeft':
      movePiece(-1, 0)
      break
    case 'ArrowRight':
      movePiece(1, 0)
      break
    case 'ArrowDown':
      movePiece(0, 1)
      break
    case 'ArrowUp':
      rotatePiece()
      break
    case ' ':
      dropPiece()
      break
  }
  
  drawBackground()
  drawGameBoard()
  drawCurrentPiece()
})

window.addEventListener('load', () => {
  init()
})
