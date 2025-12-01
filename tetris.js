// キャンバスの設定
const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');

// ブロックのサイズ
const BLOCK_SIZE = 30;
const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

// スケール
ctx.scale(BLOCK_SIZE, BLOCK_SIZE);
nextCtx.scale(BLOCK_SIZE, BLOCK_SIZE);

// ゲーム状態
let board = createBoard(BOARD_WIDTH, BOARD_HEIGHT);
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let score = 0;
let lines = 0;
let level = 1;
let isPaused = false;
let isGameOver = false;
let animationId = null;

// テトリミノの形状
const SHAPES = {
    'I': [[1, 1, 1, 1]],
    'O': [[1, 1], [1, 1]],
    'T': [[0, 1, 0], [1, 1, 1]],
    'S': [[0, 1, 1], [1, 1, 0]],
    'Z': [[1, 1, 0], [0, 1, 1]],
    'J': [[1, 0, 0], [1, 1, 1]],
    'L': [[0, 0, 1], [1, 1, 1]]
};

// 色の設定
const COLORS = {
    'I': '#00f0f0',
    'O': '#f0f000',
    'T': '#a000f0',
    'S': '#00f000',
    'Z': '#f00000',
    'J': '#0000f0',
    'L': '#f0a000'
};

// 現在のピースと次のピース
let currentPiece = null;
let nextPiece = null;

// ボードを作成
function createBoard(width, height) {
    return Array.from({ length: height }, () => Array(width).fill(0));
}

// ピースオブジェクトを作成
function createPiece(type) {
    return {
        shape: SHAPES[type],
        type: type,
        pos: { x: Math.floor(BOARD_WIDTH / 2) - Math.floor(SHAPES[type][0].length / 2), y: 0 }
    };
}

// ランダムなピースを生成
function randomPiece() {
    const types = Object.keys(SHAPES);
    return createPiece(types[Math.floor(Math.random() * types.length)]);
}

// ピースを描画
function drawPiece(piece, context, offsetX = 0, offsetY = 0) {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                context.fillStyle = COLORS[piece.type];
                context.fillRect(x + piece.pos.x + offsetX, y + piece.pos.y + offsetY, 1, 1);
                context.strokeStyle = '#000';
                context.lineWidth = 0.05;
                context.strokeRect(x + piece.pos.x + offsetX, y + piece.pos.y + offsetY, 1, 1);
            }
        });
    });
}

// ボードを描画
function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    board.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                ctx.fillStyle = value;
                ctx.fillRect(x, y, 1, 1);
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 0.05;
                ctx.strokeRect(x, y, 1, 1);
            }
        });
    });
}

// 次のピースを描画
function drawNext() {
    nextCtx.fillStyle = '#000';
    nextCtx.fillRect(0, 0, 4, 4);

    if (nextPiece) {
        const offsetX = (4 - nextPiece.shape[0].length) / 2;
        const offsetY = (4 - nextPiece.shape.length) / 2;

        nextPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    nextCtx.fillStyle = COLORS[nextPiece.type];
                    nextCtx.fillRect(x + offsetX, y + offsetY, 1, 1);
                    nextCtx.strokeStyle = '#000';
                    nextCtx.lineWidth = 0.05;
                    nextCtx.strokeRect(x + offsetX, y + offsetY, 1, 1);
                }
            });
        });
    }
}

// 衝突判定
function collide(board, piece) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x] &&
                (board[y + piece.pos.y] === undefined ||
                 board[y + piece.pos.y][x + piece.pos.x] === undefined ||
                 board[y + piece.pos.y][x + piece.pos.x])) {
                return true;
            }
        }
    }
    return false;
}

// ピースをボードに固定
function merge(board, piece) {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                board[y + piece.pos.y][x + piece.pos.x] = COLORS[piece.type];
            }
        });
    });
}

// ピースを移動
function movePiece(dir) {
    currentPiece.pos.x += dir;
    if (collide(board, currentPiece)) {
        currentPiece.pos.x -= dir;
    }
}

// ピースを回転
function rotatePiece() {
    const rotated = currentPiece.shape[0].map((_, i) =>
        currentPiece.shape.map(row => row[i]).reverse()
    );

    const previousShape = currentPiece.shape;
    currentPiece.shape = rotated;

    if (collide(board, currentPiece)) {
        currentPiece.shape = previousShape;
    }
}

// ピースを落下
function dropPiece() {
    currentPiece.pos.y++;
    if (collide(board, currentPiece)) {
        currentPiece.pos.y--;
        merge(board, currentPiece);
        clearLines();
        spawnPiece();

        if (collide(board, currentPiece)) {
            gameOver();
        }
    }
    dropCounter = 0;
}

// ピースを一気に落とす
function hardDrop() {
    while (!collide(board, currentPiece)) {
        currentPiece.pos.y++;
        score += 2;
    }
    currentPiece.pos.y--;
    merge(board, currentPiece);
    clearLines();
    spawnPiece();

    if (collide(board, currentPiece)) {
        gameOver();
    }
}

// ラインを消去
function clearLines() {
    let linesCleared = 0;

    outer: for (let y = board.length - 1; y >= 0; y--) {
        for (let x = 0; x < board[y].length; x++) {
            if (!board[y][x]) {
                continue outer;
            }
        }

        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        y++;
        linesCleared++;
    }

    if (linesCleared > 0) {
        lines += linesCleared;
        score += [0, 100, 300, 500, 800][linesCleared] * level;
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        updateScore();
    }
}

// 新しいピースを生成
function spawnPiece() {
    if (!nextPiece) {
        nextPiece = randomPiece();
    }

    currentPiece = nextPiece;
    currentPiece.pos = {
        x: Math.floor(BOARD_WIDTH / 2) - Math.floor(currentPiece.shape[0].length / 2),
        y: 0
    };
    nextPiece = randomPiece();
    drawNext();
}

// スコアを更新
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('lines').textContent = lines;
}

// ゲームループ
function update(time = 0) {
    if (isPaused || isGameOver) return;

    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;

    if (dropCounter > dropInterval) {
        dropPiece();
    }

    draw();
    animationId = requestAnimationFrame(update);
}

// 描画
function draw() {
    drawBoard();
    if (currentPiece) {
        drawPiece(currentPiece, ctx);
    }
}

// ゲームオーバー
function gameOver() {
    isGameOver = true;
    cancelAnimationFrame(animationId);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.font = '1px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', BOARD_WIDTH / 2, BOARD_HEIGHT / 2);
}

// ゲームをリセット
function resetGame() {
    board = createBoard(BOARD_WIDTH, BOARD_HEIGHT);
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    dropCounter = 0;
    isPaused = false;
    isGameOver = false;
    currentPiece = null;
    nextPiece = null;
    updateScore();
}

// ゲームを開始
function startGame() {
    if (isGameOver) {
        resetGame();
    }
    spawnPiece();
    update();
}

// キーボード操作
document.addEventListener('keydown', event => {
    if (isGameOver || !currentPiece) return;

    if (event.key === 'ArrowLeft') {
        movePiece(-1);
        draw();
    } else if (event.key === 'ArrowRight') {
        movePiece(1);
        draw();
    } else if (event.key === 'ArrowDown') {
        dropPiece();
    } else if (event.key === 'ArrowUp') {
        rotatePiece();
        draw();
    } else if (event.key === ' ') {
        event.preventDefault();
        hardDrop();
    }
});

// ボタンイベント
document.getElementById('start-btn').addEventListener('click', () => {
    if (!currentPiece || isGameOver) {
        startGame();
    }
});

document.getElementById('pause-btn').addEventListener('click', () => {
    if (currentPiece && !isGameOver) {
        isPaused = !isPaused;
        if (!isPaused) {
            update();
        } else {
            cancelAnimationFrame(animationId);
        }
    }
});

document.getElementById('restart-btn').addEventListener('click', () => {
    resetGame();
    startGame();
});

// 初期描画
drawBoard();
drawNext();
