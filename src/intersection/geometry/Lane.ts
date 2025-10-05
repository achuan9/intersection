/**
 * 车道类
 *
 * 继承BaseGeometry，实现车道特有的计算逻辑
 */

import type { LaneParams, Point } from './types'
import { BaseGeometry } from './BaseGeometry.js'

export class Lane extends BaseGeometry {
  public readonly id: string
  public readonly index: number
  public readonly laneWidth: number
  public readonly laneLength: number
  public readonly startPoint: Point
  public readonly endPoint: Point
  public readonly laneAngle: number

  constructor(params: LaneParams) {
    super()
    this.id = params.id
    this.index = params.index
    this.laneWidth = params.laneWidth
    this.laneLength = params.laneLength
    this.startPoint = params.startPoint
    this.endPoint = params.endPoint
    this.laneAngle = params.angle
  }

  /**
   * 获取边界点计算所需的参数
   */
  protected getBoundaryPoints(): Point[] {
    return this.calculateBoundary({
      startPoint: this.startPoint,
      angle: this.laneAngle,
      width: this.laneWidth,
      length: this.laneLength,
    })
  }

  /**
   * 更新车道属性并重新计算边界
   */
  updateProperties(updates: Partial<LaneParams>): void {
    // 注意：由于属性是readonly，这里需要重新创建实例
    // 在实际使用中，可能需要重新设计属性为可变的
    if (updates.laneWidth !== undefined) {
      ;(this as any).laneWidth = updates.laneWidth
    }
    if (updates.laneLength !== undefined) {
      ;(this as any).laneLength = updates.laneLength
    }
    if (updates.startPoint !== undefined) {
      ;(this as any).startPoint = updates.startPoint
    }
    if (updates.endPoint !== undefined) {
      ;(this as any).endPoint = updates.endPoint
    }
    if (updates.angle !== undefined) {
      ;(this as any).laneAngle = updates.angle
    }

    this.recalculateBoundary()
  }

  /**
   * 获取车道方向向量
   */
  getDirectionVector(): { x: number; y: number } {
    const dx = this.endPoint.x - this.startPoint.x
    const dy = this.endPoint.y - this.startPoint.y
    const length = Math.sqrt(dx * dx + dy * dy)

    if (length === 0) {
      return { x: 0, y: 0 }
    }

    return {
      x: dx / length,
      y: dy / length,
    }
  }

  /**
   * 获取车道垂直向量（法向量）
   */
  getPerpendicularVector(): { x: number; y: number } {
    const dir = this.getDirectionVector()
    return this.perpendicularVector({ dirX: dir.x, dirY: dir.y })
  }

  /**
   * 检查点是否在车道内
   */
  isPointInLane(point: Point): boolean {
    return this.contains(point)
  }

  /**
   * 获取车道中心线
   */
  getCenterLine(): { start: Point; end: Point } {
    return {
      start: this.startPoint,
      end: this.endPoint,
    }
  }

  /**
   * 获取车道左边界线
   */
  getLeftBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[0], // topLeft
      end: points[3], // bottomLeft
    }
  }

  /**
   * 获取车道右边界线
   */
  getRightBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[1], // topRight
      end: points[2], // bottomRight
    }
  }
}
