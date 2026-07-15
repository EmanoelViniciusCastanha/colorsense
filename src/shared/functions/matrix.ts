import type { Mat3, Vec3 } from '@/shared/types/color'

export const identityMatrix: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

export function multiplyMatVec(matrix: Mat3, vector: Vec3): Vec3 {
  return [
    matrix[0][0] * vector[0] + matrix[0][1] * vector[1] + matrix[0][2] * vector[2],
    matrix[1][0] * vector[0] + matrix[1][1] * vector[1] + matrix[1][2] * vector[2],
    matrix[2][0] * vector[0] + matrix[2][1] * vector[1] + matrix[2][2] * vector[2],
  ]
}

function multiplyRow(row: Vec3, matrix: Mat3): Vec3 {
  return [
    row[0] * matrix[0][0] + row[1] * matrix[1][0] + row[2] * matrix[2][0],
    row[0] * matrix[0][1] + row[1] * matrix[1][1] + row[2] * matrix[2][1],
    row[0] * matrix[0][2] + row[1] * matrix[1][2] + row[2] * matrix[2][2],
  ]
}

export function multiplyMat(first: Mat3, second: Mat3): Mat3 {
  return [
    multiplyRow(first[0], second),
    multiplyRow(first[1], second),
    multiplyRow(first[2], second),
  ]
}

function combine(first: Mat3, second: Mat3, operation: (a: number, b: number) => number): Mat3 {
  const combineRow = (a: Vec3, b: Vec3): Vec3 => [
    operation(a[0], b[0]),
    operation(a[1], b[1]),
    operation(a[2], b[2]),
  ]
  return [
    combineRow(first[0], second[0]),
    combineRow(first[1], second[1]),
    combineRow(first[2], second[2]),
  ]
}

export function addMat(first: Mat3, second: Mat3): Mat3 {
  return combine(first, second, (a, b) => a + b)
}

export function subtractMat(first: Mat3, second: Mat3): Mat3 {
  return combine(first, second, (a, b) => a - b)
}

export function scaleMat(matrix: Mat3, factor: number): Mat3 {
  return combine(matrix, matrix, (a) => a * factor)
}

export function lerpMat(first: Mat3, second: Mat3, amount: number): Mat3 {
  return combine(first, second, (a, b) => a + (b - a) * amount)
}
