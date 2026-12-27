import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSnakeState,
  isOppositeDirection,
  queueSnakeDirection,
  stepSnakeGame,
} from './snakeLogic';

test('isOppositeDirection accurately identifies reverse turns', () => {
  assert.equal(isOppositeDirection('LEFT', 'RIGHT'), true);
  assert.equal(isOppositeDirection('UP', 'DOWN'), true);
  assert.equal(isOppositeDirection('UP', 'LEFT'), false);
});

test('queueSnakeDirection blocks direct 180-degree reversal', () => {
  const state = createInitialSnakeState({ phase: 'playing' });
  const reversed = queueSnakeDirection(state, 'LEFT');
  assert.equal(reversed.queuedDirection, 'RIGHT');
  const turned = queueSnakeDirection(state, 'UP');
  assert.equal(turned.queuedDirection, 'UP');
});

test('wrap wall mode wraps snake to opposite edge instead of crashing', () => {
  const state = createInitialSnakeState({ cols: 6, rows: 6, wallMode: 'wrap', phase: 'playing' });
  state.snake = [{ x: 5, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 2 }];
  state.direction = 'RIGHT';
  state.queuedDirection = 'RIGHT';
  state.food = { x: 0, y: 0, isBonus: false };

  const res = stepSnakeGame(state);
  assert.equal(res.event, 'move');
  assert.equal(res.state.phase, 'playing');
  assert.equal(res.state.snake[0].x, 0);
  assert.equal(res.state.snake[0].y, 2);
});

test('solid wall mode triggers gameover at wall impact', () => {
  const state = createInitialSnakeState({ cols: 6, rows: 6, wallMode: 'solid', phase: 'playing' });
  state.snake = [{ x: 5, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 2 }];
  state.direction = 'RIGHT';
  state.queuedDirection = 'RIGHT';
  const res = stepSnakeGame(state);
  assert.equal(res.event, 'crash');
  assert.equal(res.state.phase, 'gameover');
});

test('eating 4 regular Chocolate Frogs awards +10 each and spawns Golden Snitch as 5th item (+30)', () => {
  let state = createInitialSnakeState({ cols: 10, rows: 10, wallMode: 'wrap', phase: 'playing' });
  for (let i = 1; i <= 4; i += 1) {
    const head = state.snake[0];
    state.food = { x: (head.x + 1) % state.cols, y: head.y, isBonus: state.food.isBonus };
    const step = stepSnakeGame(state, () => 0);
    assert.equal(step.event, 'eat_regular');
    state = step.state;
    assert.equal(state.score, i * 10);
  }
  assert.equal(state.food.isBonus, true, '5th food item must be Golden Snitch bonus');

  const head = state.snake[0];
  state.food = { x: (head.x + 1) % state.cols, y: head.y, isBonus: true };
  const bonusStep = stepSnakeGame(state, () => 0);
  assert.equal(bonusStep.event, 'eat_bonus');
  assert.equal(bonusStep.state.score, 70);
  assert.equal(bonusStep.state.bonusEaten, 1);
  assert.equal(bonusStep.state.food.isBonus, false);
});

test('self collision ends the game', () => {
  const state = createInitialSnakeState({ cols: 8, rows: 8, wallMode: 'wrap', phase: 'playing' });
  state.snake = [
    { x: 3, y: 3 },
    { x: 4, y: 3 },
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 },
    { x: 2, y: 3 },
  ];
  state.direction = 'UP';
  state.queuedDirection = 'RIGHT';
  state.food = { x: 0, y: 0, isBonus: false };
  const res = stepSnakeGame(state);
  assert.equal(res.event, 'crash');
  assert.equal(res.state.phase, 'gameover');
});
