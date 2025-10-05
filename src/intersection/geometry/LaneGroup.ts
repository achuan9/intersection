/**
 * 车道组类
 *
 * 继承BaseGeometry，实现车道组特有的计算逻辑
 */

import type { LaneGroupParams, Point } from './types'
import { BaseGeometry } from './BaseGeometry.js'
import { Lane } from './Lane.js'

export class LaneGroup extends BaseGeometry {
  public readonly id: string
  public readonly type: 'import' | 'export'
  public readonly lanes: Lane[]
  public readonly laneSeparators: Array<{
    id: string
    points: Point[]
  }>
  public readonly groupWidth: number
  public readonly groupLength: number
  public readonly startPoint: Point
  public readonly endPoint: Point

  constructor(params: LaneGroupParams) {
    super()
    this.id = params.id
    this.type = params.type
    this.lanes = params.lanes
    this.laneSeparators = params.laneSeparators
    this.groupWidth = params.groupWidth
    this.groupLength = params.groupLength
    this.startPoint = params.startPoint
    this.endPoint = params.endPoint
  }

  /**
   * 获取边界点计算所需的参数
   */
  protected getBoundaryPoints(): Point[] {
    // 计算车道组的角度
    const dx = this.endPoint.x - this.startPoint.x
    const dy = this.endPoint.y - this.startPoint.y
    const angle = Math.atan2(dy, dx)

    // 计算车道组长度
    const length = Math.sqrt(dx * dx + dy * dy)

    return this.calculateBoundary({
      startPoint: this.startPoint,
      angle: angle,
      width: this.groupWidth,
      length: length,
    })
  }

  /**
   * 获取车道数量
   */
  getLaneCount(): number {
    return this.lanes.length
  }

  /**
   * 根据索引获取车道
   */
  getLane(index: number): Lane | undefined {
    return this.lanes[index]
  }

  /**
   * 更新车道组属性并重新计算边界
   */
  updateProperties(updates: Partial<LaneGroupParams>): void {
    // 注意：由于属性是readonly，这里需要重新创建实例
    // 在实际使用中，可能需要重新设计属性为可变的
    if (updates.groupWidth !== undefined) {
      ;(this as any).groupWidth = updates.groupWidth
    }
    if (updates.groupLength !== undefined) {
      ;(this as any).groupLength = updates.groupLength
    }
    if (updates.startPoint !== undefined) {
      ;(this as any).startPoint = updates.startPoint
    }
    if (updates.endPoint !== undefined) {
      ;(this as any).endPoint = updates.endPoint
    }
    if (updates.lanes !== undefined) {
      ;(this as any).lanes = updates.lanes
    }
    if (updates.laneSeparators !== undefined) {
      ;(this as any).laneSeparators = updates.laneSeparators
    }

    this.recalculateBoundary()
  }

  /**
   * 获取车道组方向向量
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
   * 获取车道组垂直向量（法向量）
   */
  getPerpendicularVector(): { x: number; y: number } {
    const dir = this.getDirectionVector()
    return this.perpendicularVector({ dirX: dir.x, dirY: dir.y })
  }

  /**
   * 检查点是否在车道组内
   */
  isPointInGroup(point: Point): boolean {
    return this.contains(point)
  }

  /**
   * 获取车道组中心线
   */
  getCenterLine(): { start: Point; end: Point } {
    return {
      start: this.startPoint,
      end: this.endPoint,
    }
  }

  /**
   * 获取车道组左边界线
   */
  getLeftBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[0], // topLeft
      end: points[3], // bottomLeft
    }
  }

  /**
   * 获取车道组右边界线
   */
  getRightBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[1], // topRight
      end: points[2], // bottomRight
    }
  }

  /**
   * 获取所有车道的边界
   */
  getAllLaneBoundaries(): Array<{ lane: Lane; boundary: Point[] }> {
    return this.lanes.map((lane) => ({
      lane,
      boundary: lane.getEndpoints(),
    }))
  }

  /**
   * 获取车道分隔线
   */
  getLaneSeparators(): Array<{ id: string; points: Point[] }> {
    return this.laneSeparators
  }

  /**
   * 添加车道分隔线
   */
  addLaneSeparator(id: string, points: Point[]): void {
    ;(this as any).laneSeparators.push({ id, points })
  }

  /**
   * 移除车道分隔线
   */
  removeLaneSeparator(id: string): void {
    for (let i = 0; i < this.laneSeparators.length; i++) {
      if (this.laneSeparators[i].id === id) {
        ;(this as any).laneSeparators.splice(i, 1)
        break
      }
    }
  }
}
