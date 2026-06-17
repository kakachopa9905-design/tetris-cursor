// --- 상수 ---
const COLS = 10;
const ROWS = 20;
const DROP_INTERVAL = 800;

// --- DOM 요소 ---
const boardElement = document.getElementById("board");
const scoreElement = document.getElementById("score");
const startButton = document.getElementById("start-btn");
const restartButton = document.getElementById("restart-btn");

// --- 블록 데이터 ---
const PIECES = {
  I: {
    shape: [[1, 1, 1, 1]],
    color: "piece-I",
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "piece-O",
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    color: "piece-T",
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    color: "piece-S",
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    color: "piece-Z",
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    color: "piece-J",
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    color: "piece-L",
  },
};

const PIECE_TYPES = ["I", "O", "T", "S", "Z", "J", "L"];

// --- 게임 상태 ---
let board = createEmptyBoard();
let score = 0;
let currentPiece = null;
let autoFallTimerId = null;
let isPlaying = false;

// --- 보드 데이터 ---
function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function isInsideBoard(row, col) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}

// --- 블록 생성 ---
function createPiece(type) {
  const pieceDefinition = PIECES[type];

  if (!pieceDefinition) {
    throw new Error(`알 수 없는 블록 타입: ${type}`);
  }

  const shapeWidth = pieceDefinition.shape[0].length;

  return {
    type,
    shape: pieceDefinition.shape.map((row) => [...row]),
    color: pieceDefinition.color,
    row: 0,
    col: Math.floor((COLS - shapeWidth) / 2),
  };
}

function createRandomPiece() {
  const randomType = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
  return createPiece(randomType);
}

function getPieceBoardCells(piece, offsetCol = 0, offsetRow = 0) {
  const cells = [];

  piece.shape.forEach((shapeRow, shapeY) => {
    shapeRow.forEach((isFilled, shapeX) => {
      if (!isFilled) {
        return;
      }

      cells.push({
        row: piece.row + shapeY + offsetRow,
        col: piece.col + shapeX + offsetCol,
      });
    });
  });

  return cells;
}

function rotateShape(shape) {
  const rowCount = shape.length;
  const colCount = shape[0].length;
  const rotated = Array.from({ length: colCount }, () => Array(rowCount).fill(0));

  for (let row = 0; row < rowCount; row++) {
    for (let col = 0; col < colCount; col++) {
      rotated[col][rowCount - 1 - row] = shape[row][col];
    }
  }

  return rotated;
}

// --- 충돌 판정 ---
function canMove(piece, dx, dy, matrix) {
  for (const { row, col } of getPieceBoardCells(piece, dx, dy)) {
    if (col < 0 || col >= COLS) {
      return false;
    }

    if (row >= ROWS) {
      return false;
    }

    if (row >= 0 && matrix[row][col]) {
      return false;
    }
  }

  return true;
}

// --- 블록 고정·스폰 ---
function lockPiece(piece) {
  for (const { row, col } of getPieceBoardCells(piece)) {
    if (isInsideBoard(row, col)) {
      board[row][col] = piece.color;
    }
  }
}

function lockPieceAndSpawn() {
  lockPiece(currentPiece);
  currentPiece = createRandomPiece();

  if (!canMove(currentPiece, 0, 0, board)) {
    stopGame();
  }
}

// --- 이동·회전·낙하 ---
function hasActivePiece() {
  return isPlaying && currentPiece !== null;
}

function tryMove(dx, dy) {
  if (!hasActivePiece()) {
    return false;
  }

  if (!canMove(currentPiece, dx, dy, board)) {
    return false;
  }

  currentPiece.col += dx;
  currentPiece.row += dy;
  return true;
}

function rotatePiece() {
  if (!hasActivePiece()) {
    return false;
  }

  const originalShape = currentPiece.shape;
  currentPiece.shape = rotateShape(originalShape);

  if (!canMove(currentPiece, 0, 0, board)) {
    currentPiece.shape = originalShape;
    return false;
  }

  return true;
}

function moveDown() {
  if (!hasActivePiece()) {
    return false;
  }

  if (tryMove(0, 1)) {
    return true;
  }

  lockPieceAndSpawn();
  return false;
}

function hardDrop() {
  if (!hasActivePiece()) {
    return;
  }

  while (canMove(currentPiece, 0, 1, board)) {
    currentPiece.row += 1;
  }

  lockPieceAndSpawn();
}

// --- 자동 낙하 타이머 ---
function handleFallTick() {
  moveDown();
  renderBoard();
}

function startAutoFall() {
  stopAutoFall();
  isPlaying = true;
  autoFallTimerId = setInterval(handleFallTick, DROP_INTERVAL);
}

function stopAutoFall() {
  if (autoFallTimerId) {
    clearInterval(autoFallTimerId);
    autoFallTimerId = null;
  }
}

function stopGame() {
  isPlaying = false;
  stopAutoFall();
}

// --- 렌더링 ---
function createBoardCellElement(row, col) {
  const cell = document.createElement("div");
  cell.className = "cell";

  const lockedColor = board[row][col];
  if (lockedColor) {
    cell.classList.add(lockedColor);
  }

  cell.dataset.row = row;
  cell.dataset.col = col;
  return cell;
}

function renderLockedCells() {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      boardElement.appendChild(createBoardCellElement(row, col));
    }
  }
}

function drawPiece(piece) {
  for (const { row, col } of getPieceBoardCells(piece)) {
    if (!isInsideBoard(row, col)) {
      continue;
    }

    const cellIndex = row * COLS + col;
    const cell = boardElement.children[cellIndex];

    if (cell) {
      cell.classList.add(piece.color);
    }
  }
}

function renderBoard() {
  boardElement.innerHTML = "";
  renderLockedCells();

  if (currentPiece) {
    drawPiece(currentPiece);
  }
}

function renderScore() {
  scoreElement.textContent = score;
}

// --- 키보드 입력 ---
function handleKeyDown(event) {
  if (!hasActivePiece()) {
    return;
  }

  let shouldRender = false;

  switch (event.code) {
    case "ArrowLeft":
      shouldRender = tryMove(-1, 0);
      break;
    case "ArrowRight":
      shouldRender = tryMove(1, 0);
      break;
    case "ArrowDown":
      event.preventDefault();
      shouldRender = moveDown();
      break;
    case "ArrowUp":
      event.preventDefault();
      shouldRender = rotatePiece();
      break;
    case "Space":
      event.preventDefault();
      hardDrop();
      shouldRender = true;
      break;
    default:
      return;
  }

  if (shouldRender) {
    renderBoard();
  }
}

function bindKeyboard() {
  document.removeEventListener("keydown", handleKeyDown);
  document.addEventListener("keydown", handleKeyDown);
}

// --- 게임 초기화 ---
function initGame() {
  stopGame();
  board = createEmptyBoard();
  score = 0;
  currentPiece = createRandomPiece();
  renderBoard();
  renderScore();
  startAutoFall();
}

function bindControlButtons() {
  startButton.addEventListener("click", initGame);
  restartButton.addEventListener("click", initGame);
}

// --- 앱 시작 ---
bindKeyboard();
bindControlButtons();
initGame();
