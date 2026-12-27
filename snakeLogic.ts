export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type SpeedMode = 'chill' | 'normal' | 'fast';
export type WallMode = 'wrap' | 'solid';
export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface GridPoint {
  x: number;
  y: number;
}

export interface FoodItem extends GridPoint {
  isBonus: boolean; // Golden Snitch every 5th eaten item
}

export interface SnakeState {
  cols: number;
  rows: number;
  snake: GridPoint[];
  direction: Direction;
  queuedDirection: Direction;
  food: FoodItem;
  score: number;
  itemsEaten: number;
  phase: GamePhase;
  wallMode: WallMode;
  speedMode: SpeedMode;
  bonusEaten: number;
}

export const GRID_COLS = 18;
export const GRID_ROWS = 14;

export const SPEED_INTERVAL_MS: Record<SpeedMode, number> = {
  chill: 195,
  normal: 130,
  fast: 86,
};

export function isOppositeDirection(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function pickRandomFreeCell(
  cols: number,
  rows: number,
  occupied: GridPoint[],
  rng: () => number = Math.random
): GridPoint {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!occupiedSet.has(`${x},${y}`)) {
        free.push({ x, y });
      }
    }
  }
  if (free.length === 0) {
    return { x: 0, y: 0 };
  }
  const index = Math.min(free.length - 1, Math.floor(rng() * free.length));
  return free[index];
}

export function createInitialSnakeState(
  opts?: {
    cols?: number;
    rows?: number;
    wallMode?: WallMode;
    speedMode?: SpeedMode;
    phase?: GamePhase;
    rng?: () => number;
  }
): SnakeState {
  const cols = opts?.cols ?? GRID_COLS;
  const rows = opts?.rows ?? GRID_ROWS;
  const midX = Math.floor(cols / 2);
  const midY = Math.floor(rows / 2);
  const snake: GridPoint[] = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY },
  ];
  const foodCell = pickRandomFreeCell(cols, rows, snake, opts?.rng);
  return {
    cols,
    rows,
    snake,
    direction: 'RIGHT',
    queuedDirection: 'RIGHT',
    food: { ...foodCell, isBonus: false },
    score: 0,
    itemsEaten: 0,
    bonusEaten: 0,
    phase: opts?.phase ?? 'playing',
    wallMode: opts?.wallMode ?? 'wrap',
    speedMode: opts?.speedMode ?? 'normal',
  };
}

export function queueSnakeDirection(state: SnakeState, nextDir: Direction): SnakeState {
  if (isOppositeDirection(state.direction, nextDir)) {
    return state;
  }
  return {
    ...state,
    queuedDirection: nextDir,
  };
}

export function stepSnakeGame(state: SnakeState, rng: () => number = Math.random): {
  state: SnakeState;
  event: 'move' | 'eat_regular' | 'eat_bonus' | 'crash' | 'none';
} {
  if (state.phase !== 'playing') {
    return { state, event: 'none' };
  }

  const direction = state.queuedDirection;
  const head = state.snake[0];
  let nx = head.x;
  let ny = head.y;

  if (direction === 'UP') ny -= 1;
  else if (direction === 'DOWN') ny += 1;
  else if (direction === 'LEFT') nx -= 1;
  else if (direction === 'RIGHT') nx += 1;

  if (state.wallMode === 'wrap') {
    if (nx < 0) nx = state.cols - 1;
    else if (nx >= state.cols) nx = 0;
    if (ny < 0) ny = state.rows - 1;
    else if (ny >= state.rows) ny = 0;
  } else {
    if (nx < 0 || nx >= state.cols || ny < 0 || ny >= state.rows) {
      return {
        state: { ...state, direction, phase: 'gameover' },
        event: 'crash',
      };
    }
  }

  const willEat = nx === state.food.x && ny === state.food.y;
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((seg) => seg.x === nx && seg.y === ny)) {
    return {
      state: { ...state, direction, phase: 'gameover' },
      event: 'crash',
    };
  }

  const nextHead: GridPoint = { x: nx, y: ny };
  const nextSnake = willEat
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  if (!willEat) {
    return {
      state: {
        ...state,
        snake: nextSnake,
        direction,
      },
      event: 'move',
    };
  }

  const wasBonus = state.food.isBonus;
  const nextItemsEaten = state.itemsEaten + 1;
  const points = wasBonus ? 30 : 10;
  // Every 5th spawned food item (after eating 4, 9, 14...) is a Golden Snitch
  const nextIsBonus = (nextItemsEaten + 1) % 5 === 0;
  const nextFoodCell = pickRandomFreeCell(state.cols, state.rows, nextSnake, rng);

  return {
    state: {
      ...state,
      snake: nextSnake,
      direction,
      score: state.score + points,
      itemsEaten: nextItemsEaten,
      bonusEaten: state.bonusEaten + (wasBonus ? 1 : 0),
      food: { ...nextFoodCell, isBonus: nextIsBonus },
    },
    event: wasBonus ? 'eat_bonus' : 'eat_regular',
  };
}
