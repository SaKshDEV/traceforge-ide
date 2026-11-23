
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

    return analyze(parseResult.program)
}

test('accepts a number variable annotation', () => {
    const result = compile('let age: number = 21;')

    assert.equal(result.errors.length, 0)
})

test('accepts a string variable annotation', () => {
    const result = compile('let name: string = "Saksham";')

    assert.equal(result.errors.length, 0)
})

test('accepts a boolean variable annotation', () => {
    const result = compile('let active: boolean = true;')

    assert.equal(result.errors.length, 0)
})

test('accepts a number array annotation', () => {
    const result = compile('let numbers: number[] = [10, 20, 30];')

    assert.equal(result.errors.length, 0)
})

test('accepts a string array annotation', () => {
    const result = compile('let names: string[] = ["Ram", "Shyam"];')

    assert.equal(result.errors.length, 0)
})

test('accepts a boolean array annotation', () => {
    const result = compile('let flags: boolean[] = [true, false];')

    assert.equal(result.errors.length, 0)
})

test('rejects a number variable with a string initializer', () => {
    const result = compile('let age: number = "hello";')

    assert.ok(result.errors.length > 0)
})

test('rejects a number array with string elements', () => {
    const result = compile('let numbers: number[] = ["hello", "world"];')

    assert.ok(result.errors.length > 0)
})

test('rejects a string array with number elements', () => {
    const result = compile('let names: string[] = [10, 20];')

    assert.ok(result.errors.length > 0)
})

test('accepts an empty typed number array', () => {
    const result = compile('let values: number[] = [];')

    assert.equal(result.errors.length, 0)
})

test('rejects an unknown variable type', () => {
    const result = compile('let value: banana = 10;')

    assert.ok(result.errors.length > 0)
})
