
import type {
  Expression,
  Program,
  Statement,
} from './ast.js'

import type { Token } from './token.js'

export type SemanticError = {
  message: string
  line: number
  column: number
}

export type SemanticWarning = {
  message: string
  line: number
  column: number
}

export type SemanticResult = {
  errors: SemanticError[]
  warnings: SemanticWarning[]
}

type ValueType =
  | 'number'
  | 'string'
  | 'boolean'
  | 'null'
  | 'void'
  | 'unknown'
  | 'number[]'
  | 'string[]'
  | 'boolean[]'
  | 'null[]'
  | 'unknown[]'
  | 'number[][]'
  | 'string[][]'
  | 'boolean[][]'
  | 'null[][]'
  | 'unknown[][]'

type VariableInfo = {
  token: Token
  type: ValueType
  used: boolean
  isParameter: boolean
}

type FunctionInfo = {
  token: Token
  parameterCount: number
  parameterTypes: ValueType[]
  returnType: ValueType
}

export class SemanticAnalyzer {
  private scopes: Map<string, VariableInfo>[] = []
  private errors: SemanticError[] = []
  private warnings: SemanticWarning[] = []
  private functions = new Map<string, FunctionInfo>()
  private functionDepth = 0
  private functionReturnTypes: ValueType[][] = []

  analyze(program: Program): SemanticResult {
    this.scopes = []
    this.errors = []
    this.warnings = []
    this.functions = new Map()
    this.functionDepth = 0
    this.functionReturnTypes = []

    this.beginScope()

    for (const statement of program.statements) {
      this.analyzeStatement(statement)
    }

    this.endScope()

    return {
      errors: this.errors,
      warnings: this.warnings,
    }
  }

  private beginScope(): void {
    this.scopes.push(new Map())
  }

  private endScope(): void {
    const scope = this.scopes.pop()

    if (!scope) return

    for (const [name, variable] of scope) {
      if (!variable.used) {
        this.warnings.push({
          message: `Variable '${name}' is declared but never used.`,
          line: variable.token.line,
          column: variable.token.column,
        })
      }
    }
  }

  private declareVariable(
    name: string,
    token: Token,
    type: ValueType,
    isParameter = false,
  ): VariableInfo | undefined {
    const currentScope = this.scopes[this.scopes.length - 1]

    if (!currentScope) return undefined

    if (currentScope.has(name)) {
      this.addError(
        `Variable '${name}' is already declared.`,
        token,
      )
      return undefined
    }

    const variable: VariableInfo = {
      token,
      type,
      used: false,
      isParameter,
    }

    currentScope.set(name, variable)

    return variable
  }

  private resolveVariable(name: string): VariableInfo | undefined {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const variable = this.scopes[i]?.get(name)

      if (variable) {
        return variable
      }
    }

    return undefined
  }


  private getKnownExpressionType(expression: Expression): ValueType {
    switch (expression.kind) {
      case 'LiteralExpression':
        return this.getLiteralType(expression.value)

      case 'ArrayAssignmentExpression':
        return this.getKnownExpressionType(expression.value)

      case 'IdentifierExpression':
        return this.resolveVariable(expression.name.lexeme)?.type ?? 'unknown'

      case 'GroupingExpression':
        return this.getKnownExpressionType(expression.expression)

      case 'UnaryExpression':
        return expression.operator.kind === 'Minus'
          ? 'number'
          : 'boolean'

      case 'CallExpression':
        return this.functions.get(expression.callee.lexeme)?.returnType ?? 'unknown'

      case 'ArrayExpression':
        return 'unknown'

      case 'IndexExpression':
        return 'unknown'

      case 'MemberExpression':
        return expression.property.lexeme === 'length'
          ? 'number'
          : 'unknown'

      case 'BinaryExpression': {
        const operator = expression.operator.kind

        if (
          operator === 'AndAnd' ||
          operator === 'OrOr' ||
          operator === 'Greater' ||
          operator === 'GreaterEqual' ||
          operator === 'Less' ||
          operator === 'LessEqual' ||
          operator === 'EqualEqual' ||
          operator === 'BangEqual'
        ) {
          return 'boolean'
        }

        if (operator === 'Plus') {
          const leftType = this.getKnownExpressionType(expression.left)
          const rightType = this.getKnownExpressionType(expression.right)

          if (leftType === 'string' || rightType === 'string') {
            return 'string'
          }

          if (leftType === 'number' && rightType === 'number') {
            return 'number'
          }

          return 'unknown'
        }

        if (
          operator === 'Minus' ||
          operator === 'Star' ||
          operator === 'Slash' ||
          operator === 'Percent'
        ) {
          return 'number'
        }

        return 'unknown'
      }
    }
  }
  private getVariableType(typeAnnotation: Token | null): ValueType {
    if (typeAnnotation === null) {
      return 'unknown'
    }

    switch (typeAnnotation.lexeme) {
      case 'number':
        return 'number'

      case 'string':
        return 'string'

      case 'boolean':
        return 'boolean'

      case 'number[]':
        return 'number[]'

      case 'string[]':
        return 'string[]'

      case 'boolean[]':
        return 'boolean[]'

      case 'null[]':
        return 'null[]'

      case 'number[][]':
        return 'number[][]'

      case 'string[][]':
        return 'string[][]'

      case 'boolean[][]':
        return 'boolean[][]'

      case 'null[][]':
        return 'null[][]'

      default:
        this.addError(
          `Unknown variable type '${typeAnnotation.lexeme}'. Expected number, string, boolean, or an array type.`,
          typeAnnotation,
        )
        return 'unknown'
    }
  }

  private getParameterType(typeAnnotation: Token | null): ValueType {
    if (typeAnnotation === null) {
      return 'unknown'
    }

    switch (typeAnnotation.lexeme) {
      case 'number':
        return 'number'

      case 'string':
        return 'string'

      case 'boolean':
        return 'boolean'

      case 'number[]':
        return 'number[]'

      case 'string[]':
        return 'string[]'

      case 'boolean[]':
        return 'boolean[]'

      case 'null[]':
        return 'null[]'

      case 'number[][]':
        return 'number[][]'

      case 'string[][]':
        return 'string[][]'

      case 'boolean[][]':
        return 'boolean[][]'

      case 'null[][]':
        return 'null[][]'

      default:
        this.addError(
          `Unknown parameter type '${typeAnnotation.lexeme}'. Expected number, string, or boolean.`,
          typeAnnotation,
        )
        return 'unknown'
    }
  }
  private getReturnType(typeAnnotation: Token | null): ValueType {
    if (typeAnnotation === null) {
      return 'unknown'
    }

    switch (typeAnnotation.lexeme) {
      case 'number':
        return 'number'

      case 'string':
        return 'string'

      case 'boolean':
        return 'boolean'

      case 'number[]':
        return 'number[]'

      case 'string[]':
        return 'string[]'

      case 'boolean[]':
        return 'boolean[]'

      case 'null[]':
        return 'null[]'

      case 'number[][]':
        return 'number[][]'

      case 'string[][]':
        return 'string[][]'

      case 'boolean[][]':
        return 'boolean[][]'

      case 'null[][]':
        return 'null[][]'

      default:
        this.addError(
          `Unknown return type '${typeAnnotation.lexeme}'. Expected number, string, boolean, or an array type`,
          typeAnnotation,
        )
        return 'unknown'
    }
  }

  private constrainExpressionType(
    expression: Expression,
    expectedType: ValueType,
  ): void {
    if (expectedType === 'unknown') return

    if (expression.kind === 'IdentifierExpression') {
      const variable = this.resolveVariable(
        expression.name.lexeme,
      )

      if (
        variable &&
        variable.isParameter &&
        variable.type === 'unknown'
      ) {
        variable.type = expectedType
      }

      return
    }

    if (expression.kind === 'GroupingExpression') {
      this.constrainExpressionType(
        expression.expression,
        expectedType,
      )
    }
  }

  private analyzeStatement(statement: Statement): void {
    if (statement.kind === 'VariableDeclaration') {
      this.analyzeVariableDeclaration(statement)
      return
    }

    if (statement.kind === 'ExpressionStatement') {
      this.inferExpressionType(statement.expression)
      return
    }

    if (statement.kind === 'ReturnStatement') {
      if (this.functionDepth === 0) {
        this.addError(
          'Cannot return from outside a function.',
          statement.keyword,
        )
      }

      let returnType: ValueType = 'void'

      if (statement.value !== null) {
        returnType = this.inferExpressionType(statement.value)
      }

      const currentReturnTypes =
        this.functionReturnTypes[
        this.functionReturnTypes.length - 1
        ]

      if (this.functionDepth > 0 && currentReturnTypes) {
        currentReturnTypes.push(returnType)
      }

      return
    }

    if (statement.kind === 'IfStatement') {
      this.constrainExpressionType(
        statement.condition,
        'boolean',
      )

      const conditionType = this.inferExpressionType(
        statement.condition,
      )

      if (
        conditionType !== 'boolean' &&
        conditionType !== 'unknown'
      ) {
        this.addError(
          'If condition must be a boolean.',
          this.getExpressionToken(statement.condition),
        )
      }

      this.beginScope()

      for (const child of statement.thenBranch) {
        this.analyzeStatement(child)
      }

      this.endScope()

      if (statement.elseBranch !== null) {
        this.beginScope()

        for (const child of statement.elseBranch) {
          this.analyzeStatement(child)
        }

        this.endScope()
      }

      return
    }

    if (statement.kind === 'WhileStatement') {
      this.constrainExpressionType(
        statement.condition,
        'boolean',
      )

      const conditionType = this.inferExpressionType(
        statement.condition,
      )

      if (
        conditionType !== 'boolean' &&
        conditionType !== 'unknown'
      ) {
        this.addError(
          'While condition must be a boolean.',
          this.getExpressionToken(statement.condition),
        )
      }

      this.beginScope()

      for (const child of statement.body) {
        this.analyzeStatement(child)
      }

      this.endScope()
      return
    }

    if (statement.kind === 'FunctionDeclaration') {
      const functionName = statement.name.lexeme

      if (this.functions.has(functionName)) {
        this.addError(
          `Function '${functionName}' is already declared.`,
          statement.name,
        )
        return
      }

      const declaredReturnType = this.getReturnType(
        statement.returnTypeAnnotation,
      )

      const functionInfo: FunctionInfo = {
        token: statement.name,
        parameterCount: statement.parameters.length,
        parameterTypes: statement.parameters.map(() => 'unknown'),
        returnType: declaredReturnType,
      }

      this.functions.set(functionName, functionInfo)

      this.beginScope()

      const parameterVariables: VariableInfo[] = []

      for (const parameter of statement.parameters) {
        const parameterType = this.getParameterType(
          parameter.typeAnnotation,
        )

        const variable = this.declareVariable(
          parameter.name.lexeme,
          parameter.name,
          parameterType,
          true,
        )

        if (variable) parameterVariables.push(variable)
      }

      this.functionDepth += 1
      this.functionReturnTypes.push([])

      for (const child of statement.body) {
        this.analyzeStatement(child)
      }

      const returnTypes =
        this.functionReturnTypes.pop() ?? []

      this.functionDepth -= 1

      functionInfo.parameterTypes = parameterVariables.map(
        parameter => parameter.type,
      )

      const inferredReturnType = this.inferFunctionReturnType(
        returnTypes,
        statement.name,
      )

      if (
        declaredReturnType !== 'unknown' &&
        inferredReturnType !== 'unknown' &&
        inferredReturnType !== 'unknown[]' &&
        declaredReturnType !== inferredReturnType
      ) {
        this.addError(
          `Function '${functionName}' declares return type '${declaredReturnType}' but returns '${inferredReturnType}'.`,
          statement.name,
        )
      }

      functionInfo.returnType =
        declaredReturnType !== 'unknown'
          ? declaredReturnType
          : inferredReturnType

      this.endScope()
      return
    }
  }

  private inferFunctionReturnType(
    returnTypes: ValueType[],
    functionToken: Token,
  ): ValueType {
    if (returnTypes.length === 0) {
      return 'void'
    }

    const concreteTypes = returnTypes.filter(
      type => type !== 'unknown',
    )

    const distinctTypes = [...new Set(concreteTypes)]

    if (distinctTypes.length > 1) {
      this.addError(
        `Function '${functionToken.lexeme}' has inconsistent return types: ${distinctTypes.join(' and ')}.`,
        functionToken,
      )

      return 'unknown'
    }

    if (returnTypes.includes('unknown')) {
      return 'unknown'
    }

    return distinctTypes[0] ?? 'void'
  }

  private analyzeVariableDeclaration(
    declaration: Extract<Statement, { kind: 'VariableDeclaration' }>,
  ): void {
    const inferredType =
      declaration.initializer === null
        ? 'unknown'
        : this.inferExpressionType(declaration.initializer)

    const declaredType = this.getVariableType(
      declaration.typeAnnotation,
    )

    let finalType = inferredType

    if (declaration.typeAnnotation !== null) {
      finalType = declaredType

      if (
        declaredType !== 'unknown' &&
        inferredType !== 'unknown' &&
        inferredType !== declaredType &&
        !(
          declaredType.endsWith('[]') &&
          inferredType === 'unknown[]'
        )
      ) {
        this.addError(
          `Variable '${declaration.name.lexeme}' is declared as '${declaredType}' but its initializer has type '${inferredType}'.`,
          declaration.name,
        )
      }
    }

    this.declareVariable(
      declaration.name.lexeme,
      declaration.name,
      finalType,
    )
  }

  private inferExpressionType(expression: Expression): ValueType {
    switch (expression.kind) {
      case 'LiteralExpression':
        return this.getLiteralType(expression.value)

      case 'IdentifierExpression': {
        const variable = this.resolveVariable(
          expression.name.lexeme,
        )

        if (!variable) {
          this.addError(
            `Variable '${expression.name.lexeme}' is not declared.`,
            expression.name,
          )
          return 'unknown'
        }

        variable.used = true
        return variable.type
      }

      case 'ArrayExpression': {
        if (expression.elements.length === 0) {
          return 'unknown[]'
        }

        const elementTypes = expression.elements.map(
          element => this.inferExpressionType(element),
        )

        const firstType = elementTypes[0] ?? 'unknown'
        let hasMismatch = false
        let hasUnknown = false

        for (let i = 0; i < elementTypes.length; i++) {
          const currentType = elementTypes[i]

          if (!currentType || currentType === 'unknown') {
            hasUnknown = true
            continue
          }

          if (firstType !== 'unknown' && currentType !== firstType) {
            hasMismatch = true

            this.addError(
              `Array elements must have matching types, but got '${firstType}' and '${currentType}'.`,
              this.getExpressionToken(expression.elements[i]!),
            )
          }
        }

        if (hasMismatch || hasUnknown || firstType === 'unknown') {
          return 'unknown[]'
        }

        switch (firstType) {
          case 'number':
            return 'number[]'
          case 'string':
            return 'string[]'
          case 'boolean':
            return 'boolean[]'
          case 'null':
            return 'null[]'
          case 'number[]':
            return 'number[][]'
          case 'string[]':
            return 'string[][]'
          case 'boolean[]':
            return 'boolean[][]'
          case 'null[]':
            return 'null[][]'
          case 'unknown[]':
            return 'unknown[][]'
          default:
            return 'unknown[]'
        }
      }

      case 'IndexExpression': {
        const objectType = this.inferExpressionType(expression.object)
        const indexType = this.inferExpressionType(expression.index)

        if (indexType !== 'number' && indexType !== 'unknown') {
          this.addError(
            'Array index must be a number.',
            this.getExpressionToken(expression.index),
          )
        }

        switch (objectType) {
          case 'number[]':
            return 'number'

          case 'string[]':
            return 'string'

          case 'boolean[]':
            return 'boolean'

          case 'null[]':
            return 'null'

          case 'unknown[]':
            return 'unknown'

          case 'number[][]':
            return 'number[]'

          case 'string[][]':
            return 'string[]'

          case 'boolean[][]':
            return 'boolean[]'

          case 'null[][]':
            return 'null[]'

          case 'unknown[][]':
            return 'unknown[]'

          default:
            if (objectType !== 'unknown') {
              this.addError(
                `Cannot index a value of type '${objectType}'.`,
                this.getExpressionToken(expression.object),
              )
            }

            return 'unknown'
        }
      }

      case 'MemberExpression': {
        const objectType = this.inferExpressionType(expression.object)

        if (expression.property.lexeme === 'length') {
          if (objectType.endsWith('[]')) {
            return 'number'
          }

          if (objectType !== 'unknown') {
            this.addError(
              `Cannot access property 'length' on a value of type '${objectType}'.`,
              expression.property,
            )
          }

          return 'unknown'
        }

        this.addError(
          `Unknown property '${expression.property.lexeme}'.`,
          expression.property,
        )

        return 'unknown'
      }
      case 'ArrayAssignmentExpression': {
        const objectType = this.inferExpressionType(expression.object)
        const indexType = this.inferExpressionType(expression.index)
        const valueType = this.inferExpressionType(expression.value)

        if (indexType !== 'number' && indexType !== 'unknown') {
          this.addError(
            'Array index must be a number.',
            this.getExpressionToken(expression.index),
          )
        }

        if (objectType.endsWith('[]')) {
          const expectedType = objectType.slice(0, -2)

          if (
            expectedType !== 'unknown' &&
            valueType !== 'unknown' &&
            expectedType !== valueType
          ) {
            this.addError(
              `Cannot assign a value of type '${valueType}' to an array element of type '${expectedType}'.`,
              this.getExpressionToken(expression.value),
            )
          }
        } else if (objectType !== 'unknown') {
          this.addError(
            `Cannot assign an element to a value of type '${objectType}'.`,
            this.getExpressionToken(expression.object),
          )
        }

        return valueType
      }


      case 'GroupingExpression':
        return this.inferExpressionType(expression.expression)

      case 'UnaryExpression': {
        const expectedType =
          expression.operator.kind === 'Minus'
            ? 'number'
            : 'boolean'

        this.constrainExpressionType(
          expression.right,
          expectedType,
        )

        const rightType = this.inferExpressionType(expression.right)

        if (expression.operator.kind === 'Minus') {
          if (rightType !== 'number' && rightType !== 'unknown') {
            this.addError(
              "Unary '-' requires a number.",
              expression.operator,
            )
          }

          return 'number'
        }

        if (expression.operator.kind === 'Bang') {
          if (rightType !== 'boolean' && rightType !== 'unknown') {
            this.addError(
              "Unary '!' requires a boolean.",
              expression.operator,
            )
          }

          return 'boolean'
        }

        return 'unknown'
      }

      case 'CallExpression': {
        const argumentTypes = expression.arguments.map(
          argument => this.inferExpressionType(argument),
        )

        const functionInfo = this.functions.get(
          expression.callee.lexeme,
        )

        if (!functionInfo) {
          this.addError(
            `Function '${expression.callee.lexeme}' is not declared.`,
            expression.callee,
          )
          return 'unknown'
        }

        if (
          expression.arguments.length !==
          functionInfo.parameterCount
        ) {
          this.addError(
            `Function '${expression.callee.lexeme}' expects ${functionInfo.parameterCount} argument(s), but got ${expression.arguments.length}.`,
            expression.callee,
          )
        }

        const count = Math.min(
          argumentTypes.length,
          functionInfo.parameterTypes.length,
        )

        for (let i = 0; i < count; i++) {
          const expectedType = functionInfo.parameterTypes[i]
          const actualType = argumentTypes[i]

          if (
            expectedType &&
            actualType &&
            expectedType !== 'unknown' &&
            actualType !== 'unknown' &&
            expectedType !== actualType
          ) {
            this.addError(
              `Argument ${i + 1} of function '${expression.callee.lexeme}' must be ${expectedType}, but got ${actualType}.`,
              this.getExpressionToken(expression.arguments[i]!),
            )
          }
        }

        return functionInfo.returnType
      }

      case 'BinaryExpression': {
        const operator = expression.operator

        if (
          operator.kind === 'AndAnd' ||
          operator.kind === 'OrOr'
        ) {
          this.constrainExpressionType(expression.left, 'boolean')
          this.constrainExpressionType(expression.right, 'boolean')
        } else if (
          operator.kind === 'Minus' ||
          operator.kind === 'Star' ||
          operator.kind === 'Slash' ||
          operator.kind === 'Percent' ||
          operator.kind === 'Greater' ||
          operator.kind === 'GreaterEqual' ||
          operator.kind === 'Less' ||
          operator.kind === 'LessEqual'
        ) {
          this.constrainExpressionType(expression.left, 'number')
          this.constrainExpressionType(expression.right, 'number')
        } else if (operator.kind === 'Plus') {
          const initialLeft = this.getKnownExpressionType(expression.left)
          const initialRight = this.getKnownExpressionType(expression.right)

          if (initialLeft === 'string' || initialRight === 'string') {
            this.constrainExpressionType(expression.left, 'string')
            this.constrainExpressionType(expression.right, 'string')
          } else {
            this.constrainExpressionType(expression.left, 'number')
            this.constrainExpressionType(expression.right, 'number')
          }
        } else if (
          operator.kind === 'EqualEqual' ||
          operator.kind === 'BangEqual'
        ) {
          const initialLeft = this.getKnownExpressionType(expression.left)
          const initialRight = this.getKnownExpressionType(expression.right)

          if (initialLeft !== 'unknown') {
            this.constrainExpressionType(expression.right, initialLeft)
          } else if (initialRight !== 'unknown') {
            this.constrainExpressionType(expression.left, initialRight)
          }
        }

        const leftType = this.inferExpressionType(expression.left)
        const rightType = this.inferExpressionType(expression.right)

        if (
          operator.kind === 'AndAnd' ||
          operator.kind === 'OrOr'
        ) {
          if (leftType !== 'boolean' && leftType !== 'unknown') {
            this.addError(
              `Left operand of '${operator.lexeme}' must be boolean.`,
              operator,
            )
          }

          if (rightType !== 'boolean' && rightType !== 'unknown') {
            this.addError(
              `Right operand of '${operator.lexeme}' must be boolean.`,
              operator,
            )
          }

          return 'boolean'
        }

        if (
          operator.kind === 'Plus' ||
          operator.kind === 'Minus' ||
          operator.kind === 'Star' ||
          operator.kind === 'Slash' ||
          operator.kind === 'Percent'
        ) {
          if (
            operator.kind === 'Plus' &&
            leftType === 'string' &&
            rightType === 'string'
          ) {
            return 'string'
          }

          if (
            (leftType !== 'number' && leftType !== 'unknown') ||
            (rightType !== 'number' && rightType !== 'unknown')
          ) {
            this.addError(
              `Operator '${operator.lexeme}' requires two numbers.`,
              operator,
            )
          }

          return 'number'
        }

        if (
          operator.kind === 'Greater' ||
          operator.kind === 'GreaterEqual' ||
          operator.kind === 'Less' ||
          operator.kind === 'LessEqual'
        ) {
          if (
            (leftType !== 'number' && leftType !== 'unknown') ||
            (rightType !== 'number' && rightType !== 'unknown')
          ) {
            this.addError(
              `Operator '${operator.lexeme}' requires two numbers.`,
              operator,
            )
          }

          return 'boolean'
        }

        if (
          operator.kind === 'EqualEqual' ||
          operator.kind === 'BangEqual'
        ) {
          if (
            leftType !== 'unknown' &&
            rightType !== 'unknown' &&
            leftType !== rightType
          ) {
            this.addError(
              'Equality operands must have matching types.',
              operator,
            )
          }

          return 'boolean'
        }

        return 'unknown'
      }
    }

    return 'unknown'
  }


  private getExpressionToken(expression: Expression): Token {
    switch (expression.kind) {
      case 'LiteralExpression':
        return {
          kind: 'EOF',
          lexeme: '',
          literal: null,
          line: 1,
          column: 1,
        }

      case 'IdentifierExpression':
        return expression.name

      case 'GroupingExpression':
        return this.getExpressionToken(expression.expression)

      case 'ArrayAssignmentExpression':
        return this.getExpressionToken(expression.object)

      case 'UnaryExpression':
        return expression.operator

      case 'BinaryExpression':
        return expression.operator

      case 'CallExpression':
        return expression.callee

      case 'ArrayExpression':
        if (expression.elements.length > 0) {
          return this.getExpressionToken(expression.elements[0]!)
        }

        return {
          kind: 'EOF',
          lexeme: '',
          literal: null,
          line: 1,
          column: 1,
        }

      case 'IndexExpression':
        return this.getExpressionToken(expression.object)

      case 'MemberExpression':
        return expression.property
    }
  }


  private getLiteralType(
    value: string | number | boolean | null,
  ): ValueType {
    if (typeof value === 'number') return 'number'
    if (typeof value === 'string') return 'string'
    if (typeof value === 'boolean') return 'boolean'
    return 'null'
  }

  private addError(message: string, token: Token): void {
    this.errors.push({
      message,
      line: token.line,
      column: token.column,
    })
  }
}

export function analyze(program: Program): SemanticResult {
  const analyzer = new SemanticAnalyzer()
  return analyzer.analyze(program)
}
