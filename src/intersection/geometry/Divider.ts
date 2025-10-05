/**
 * 分割线基类
 *
 * 继承BaseGeometry，实现分割线特有的计算逻辑
 */

import type { DividerParams, Point } from './types'
import { BaseGeometry } from './BaseGeometry.js'

export class Divider extends BaseGeometry {
  public readonly id: string
  public readonly startPoint: Point
  public readonly dividerAngle: number
  public readonly dividerWidth: number
  public readonly dividerLength: number

  constructor(params: DividerParams) {
    super()
    this.id = params.id
    this.startPoint = params.startPoint
    this.dividerAngle = params.angle
    this.dividerWidth = params.width
    this.dividerLength = params.length
  }

  /**
   * 获取边界点计算所需的参数
   */
  protected getBoundaryPoints(): Point[] {
    return this.calculateBoundary({
      startPoint: this.startPoint,
      angle: this.dividerAngle,
      width: this.dividerWidth,
      length: this.dividerLength,
    })
  }

  /**
   * 更新分割线属性并重新计算边界
   */
  updateProperties(updates: Partial<DividerParams>): void {
    if (updates.startPoint !== undefined) {
      ;(this as any).startPoint = updates.startPoint
    }
    if (updates.angle !== undefined) {
      ;(this as any).dividerAngle = updates.angle
    }
    if (updates.width !== undefined) {
      ;(this as any).dividerWidth = updates.width
    }
    if (updates.length !== undefined) {
      ;(this as any).dividerLength = updates.length
    }

    this.recalculateBoundary()
  }

  /**
   * 获取分割线方向向量
   */
  getDirectionVector(): { x: number; y: number } {
    return {
      x: Math.cos(this.dividerAngle),
      y: Math.sin(this.dividerAngle),
    }
  }

  /**
   * 获取分割线垂直向量（法向量）
   */
  getPerpendicularVector(): { x: number; y: number } {
    return this.perpendicularVector({
      dirX: Math.cos(this.dividerAngle),
      dirY: Math.sin(this.dividerAngle),
    })
  }

  /**
   * 检查点是否在分割线内
   */
  isPointInDivider(point: Point): boolean {
    return this.contains(point)
  }

  /**
   * 获取分割线中心线
   */
  getCenterLine(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: {
        x: (points[0].x + points[1].x) / 2,
        y: (points[0].y + points[1].y) / 2,
      },
      end: {
        x: (points[2].x + points[3].x) / 2,
        y: (points[2].y + points[3].y) / 2,
      },
    }
  }

  /**
   * 获取分割线左边界线
   */
  getLeftBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[0], // topLeft
      end: points[3], // bottomLeft
    }
  }

  /**
   * 获取分割线右边界线
   */
  getRightBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[1], // topRight
      end: points[2], // bottomRight
    }
  }
}
