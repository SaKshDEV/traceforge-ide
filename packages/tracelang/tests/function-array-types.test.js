import test from 'node:test'
import assert from 'node:assert/strict'

import {
    tokenize,
    parseTokens,
    analyze,
} from '../dist/index.js'

function compile(source) {
    const lexResult = tokenize(source)

    assert.equal(
        lexResult.errors.length,
        0,
        'Lexer should not produce errors',
    )

    const parseResult = parseTokens(lexResult.tokens)

    assert.equal(
        parseResult.errors.length,
        0,
        'Parser should not produce errors',
    )

    const result = analyze(parseResult.program)

    console.log('SEMANTIC ERRORS:', result.errors)

    return result
}

test('accepts number[] function parameter', () => {
    const result = compile(`
    fn sum(values: number[]): number {
      return values[0];
    }
    let answer: number = sum([10, 20, 30]);
  `)

    assert.equal(result.errors.length, 0)
})

test('accepts string[] function parameter', () => {
    const result = compile(`
    fn firstName(names: string[]): string {
      return names[0];
    }
    let name: string = firstName(["Ram", "Shyam"]);
  `)

    assert.equal(result.errors.length, 0)
})

test('accepts boolean[] function parameter', () => {
    const result = compile(`
    fn firstFlag(flags: boolean[]): boolean {
      return flags[0];
    }
    let flag: boolean = firstFlag([true, false]);
  `)

    assert.equal(result.errors.length, 0)
})

test('rejects mismatched array argument', () => {
    const result = compile(`
    fn sum(values: number[]): number {
      return values[0];
    }
    sum(["hello", "world"]);
  `)

    assert.ok(result.errors.length > 0)
})

test('accepts string[] return type', () => {
    const result = compile(`
    fn getNames(): string[] {
      return ["Ram", "Shyam"];
    }
    let names: string[] = getNames();
  `)

    assert.equal(result.errors.length, 0)
})

test('accepts number[] return type', () => {
    const result = compile(`
    fn getNumbers(): number[] {
      return [10, 20, 30];
    }
    let numbers: number[] = getNumbers();
  `)

    assert.equal(result.errors.length, 0)
})

test('rejects mismatched array return type', () => {
    const result = compile(`
    fn getNames(): string[] {
      return [10, 20];
    }
  `)

    assert.ok(result.errors.length > 0)
})

test('accepts empty array with declared array return type', () => {
    const result = compile(`
    fn getNumbers(): number[] {
      return [];
    }
    let numbers: number[] = getNumbers();
  `)

    assert.equal(result.errors.length, 0)
})
