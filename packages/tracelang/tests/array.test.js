
import test from 'node:test'
import assert from 'node:assert/strict'

import { tokenize, parseTokens, analyze } from '../dist/index.js'

function compile(source) {
  const lexResult = tokenize(source)

  if (lexResult.errors.length > 0) {
    return { errors: lexResult.errors }
  }

  const parseResult = parseTokens(lexResult.tokens)

  if (parseResult.errors.length > 0) {
    return { errors: parseResult.errors }
  }

  return analyze(parseResult.program)
}

test('accepts an array containing numbers', () => {
  const result = compile(`
    let numbers = [10, 20, 30];
    numbers[0];
  `)

  assert.equal(result.errors.length, 0)
})

test('accepts an array containing strings', () => {
  const result = compile(`
    let names = ["Ram", "Shyam"];
    names[0];
  `)

  assert.equal(result.errors.length, 0)
})

test('accepts an array containing booleans', () => {
  const result = compile(`
    let flags = [true, false];
    flags[0];
  `)

  assert.equal(result.errors.length, 0)
})

test('rejects an array with mixed element types', () => {
  const result = compile(`
    let values = [10, "hello"];
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Array elements must have matching types'),
    ),
  )
})

test('rejects a string as an array index', () => {
  const result = compile(`
    let numbers = [10, 20];
    numbers["hello"];
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Array index must be a number'),
    ),
  )
})

test('rejects indexing a non-array value', () => {
  const result = compile(`
    let value = 10;
    value[0];
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Cannot index a value'),
    ),
  )
})

test('accepts an empty array', () => {
  const result = compile(`
    let values = [];
  `)

  assert.equal(result.errors.length, 0)
})
test('infers the correct type when indexing a number array', () => {
  const result = compile(`
    let numbers = [10, 20, 30];
    let value: string = numbers[0];
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('initializer has type'),
    ),
  )
})
test('accepts a nested array containing numbers', () => {
  const result = compile(`
    let matrix = [[1, 2], [3, 4]];
    matrix[0][1];
  `)

  assert.equal(result.errors.length, 0)
})
test('infers nested number arrays correctly', () => {
  const result = compile(`
    let matrix = [[1, 2], [3, 4]];
    let value: number = matrix[0][1];
  `)

  assert.equal(result.errors.length, 0)
})

test('accepts nested arrays with matching element types', () => {
  const result = compile(`
    let matrix = [[1, 2], [3, 4]];
    matrix[1][0];
  `)

  assert.equal(result.errors.length, 0)
})

test('rejects mismatched nested array element types', () => {
  const result = compile(`
    let matrix = [[1, 2], ["hello", "world"]];
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('matching types'),
    ),
  )
})
test('accepts nested number array type annotations', () => {
  const result = compile(`
    let matrix: number[][] = [[1, 2], [3, 4]];
    let value: number = matrix[0][1];
  `)


  assert.equal(result.errors.length, 0)
})

test('accepts nested array parameter types', () => {
  const result = compile(`
  fn getFirst(matrix: number[][]): number {
    return matrix[0][0];
  }

  let value: number = getFirst([[1, 2], [3, 4]]);
`)


  assert.equal(result.errors.length, 0)
})

test('accepts nested array return types', () => {
  const result = compile(`
  fn getMatrix(): number[][] {
    return [[1, 2], [3, 4]];
  }

  let matrix: number[][] = getMatrix();
`)


  assert.equal(result.errors.length, 0)
})
test('accepts assigning a number to an array element', () => {
  const result = compile(`
    let numbers: number[] = [10, 20, 30];
    numbers[0] = 100;
  `)

  assert.equal(result.errors.length, 0)
})
test('rejects assigning a string to a number array element', () => {
  const result = compile(`
    let numbers: number[] = [10, 20, 30];
    numbers[0] = "hello";
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Cannot assign a value of type'),
    ),
  )
})
test('accepts assigning a value to a nested array element', () => {
  const result = compile(`
    let matrix: number[][] = [[1, 2], [3, 4]];
    matrix[0][1] = 99;
  `)

  assert.equal(result.errors.length, 0)
})
test('rejects assigning a string to a nested number array element', () => {
  const result = compile(`
    let matrix: number[][] = [[1, 2], [3, 4]];
    matrix[0][1] = "hello";
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Cannot assign a value of type'),
    ),
  )
})
test('rejects assigning an element to a non-array value', () => {
  const result = compile(`
    let score = 100;
    score[0] = 200;
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Cannot assign an element'),
    ),
  )
})
test('accepts accessing array length', () => {
  const result = compile(`
    let numbers = [10, 20, 30];
    let size: number = numbers.length;
  `)

  assert.equal(result.errors.length, 0)
})

test('rejects accessing length on a number', () => {
  const result = compile(`
    let value = 10;
    value.length;
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Cannot access property'),
    ),
  )
})

test('rejects accessing unknown array properties', () => {
  const result = compile(`
    let numbers = [10, 20, 30];
    numbers.size;
  `)

  assert.ok(
    result.errors.some(error =>
      error.message.includes('Unknown property'),
    ),
  )
})