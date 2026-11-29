
import type { Token, TokenLiteral } from './token.js'

export type Program = {
  kind: 'Program'
  statements: Statement[]
}

export type Statement =
  | VariableDeclaration
  | ExpressionStatement
  | IfStatement
  | WhileStatement
  | FunctionDeclaration
  | ReturnStatement

export type VariableDeclaration = {
  kind: 'VariableDeclaration'
  declarationKind: 'Let' | 'Const'
  name: Token
  typeAnnotation: Token | null
  initializer: Expression | null
}

export type ExpressionStatement = {
  kind: 'ExpressionStatement'
  expression: Expression
}

export type IfStatement = {
  kind: 'IfStatement'
  condition: Expression
  thenBranch: Statement[]
  elseBranch: Statement[] | null
}

export type WhileStatement = {
  kind: 'WhileStatement'
  condition: Expression
  body: Statement[]
}

export type Parameter = {
  name: Token
  typeAnnotation: Token | null
}

export type FunctionDeclaration = {
  kind: 'FunctionDeclaration'
  name: Token
  parameters: Parameter[]
  returnTypeAnnotation: Token | null
  body: Statement[]
}

export type ReturnStatement = {
  kind: 'ReturnStatement'
  keyword: Token
  value: Expression | null
}

export type Expression =
  | LiteralExpression
  | IdentifierExpression
  | GroupingExpression
  | UnaryExpression
  | BinaryExpression
  | CallExpression
  | ArrayExpression
  | IndexExpression
  | ArrayAssignmentExpression
  | MemberExpression

export type LiteralExpression = {
  kind: 'LiteralExpression'
  value: TokenLiteral
}

export type IdentifierExpression = {
  kind: 'IdentifierExpression'
  name: Token
}

export type GroupingExpression = {
  kind: 'GroupingExpression'
  expression: Expression
}

export type UnaryExpression = {
  kind: 'UnaryExpression'
  operator: Token
  right: Expression
}

export type BinaryExpression = {
  kind: 'BinaryExpression'
  left: Expression
  operator: Token
  right: Expression
}

export type CallExpression = {
  kind: 'CallExpression'
  callee: Token
  arguments: Expression[]
}

export type ArrayExpression = {
  kind: 'ArrayExpression'
  elements: Expression[]
}

export type IndexExpression = {
  kind: 'IndexExpression'
  object: Expression
  index: Expression
}
export type ArrayAssignmentExpression = {
  kind: 'ArrayAssignmentExpression'
  object: Expression
  index: Expression
  value: Expression
}

export type MemberExpression = {
  kind: 'MemberExpression'
  object: Expression
  property: Token
}
