/**
 * 道路类
 *
 * 继承BaseGeometry，实现道路特有的计算逻辑
 */

import type { RoadParams, Point } from './types'
import { BaseGeometry } from './BaseGeometry.js'
import { LaneGroup } from './LaneGroup.js'
import { Lane } from './Lane.js'

export class Road extends BaseGeometry {
  public readonly id: string
  public readonly direction: string
  public readonly roadAngle: number
  public readonly importGroup: LaneGroup
  public readonly exportGroup: LaneGroup
  public readonly groupDivider: {
    points: Point[]
  }
  public readonly roadWidth: number
  public readonly roadLength: number
  public readonly startPoint: Point
  public readonly endPoint: Point

  constructor(params: RoadParams) {
    super()
    this.id = params.id
    this.direction = params.direction
    this.roadAngle = params.roadAngle
    this.importGroup = params.importGroup
    this.exportGroup = params.exportGroup
    this.groupDivider = params.groupDivider
    this.roadWidth = params.roadWidth
    this.roadLength = params.roadLength
    this.startPoint = params.startPoint
    this.endPoint = params.endPoint
  }

  /**
   * 获取边界点计算所需的参数
   */
  protected getBoundaryPoints(): Point[] {
    // 计算道路的角度
    const dx = this.endPoint.x - this.startPoint.x
    const dy = this.endPoint.y - this.startPoint.y
    const angle = Math.atan2(dy, dx)

    // 计算道路长度
    const length = Math.sqrt(dx * dx + dy * dy)

    return this.calculateBoundary({
      startPoint: this.startPoint,
      angle: angle,
      width: this.roadWidth,
      length: length,
    })
  }

  /**
   * 获取所有车道
   */
  getAllLanes(): Lane[] {
    return [...this.importGroup.lanes, ...this.exportGroup.lanes]
  }

  /**
   * 获取车道总数
   */
  getTotalLaneCount(): number {
    return this.importGroup.getLaneCount() + this.exportGroup.getLaneCount()
  }

  /**
   * 更新道路属性并重新计算边界
   */
  updateProperties(updates: Partial<RoadParams>): void {
    // 注意：由于属性是readonly，这里需要重新创建实例
    // 在实际使用中，可能需要重新设计属性为可变的
    if (updates.roadWidth !== undefined) {
      ;(this as any).roadWidth = updates.roadWidth
    }
    if (updates.roadLength !== undefined) {
      ;(this as any).roadLength = updates.roadLength
    }
    if (updates.startPoint !== undefined) {
      ;(this as any).startPoint = updates.startPoint
    }
    if (updates.endPoint !== undefined) {
      ;(this as any).endPoint = updates.endPoint
    }
    if (updates.importGroup !== undefined) {
      ;(this as any).importGroup = updates.importGroup
    }
    if (updates.exportGroup !== undefined) {
      ;(this as any).exportGroup = updates.exportGroup
    }
    if (updates.groupDivider !== undefined) {
      ;(this as any).groupDivider = updates.groupDivider
    }

    this.recalculateBoundary()
  }

  /**
   * 获取道路方向向量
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
   * 获取道路垂直向量（法向量）
   */
  getPerpendicularVector(): { x: number; y: number } {
    const dir = this.getDirectionVector()
    return this.perpendicularVector({ dirX: dir.x, dirY: dir.y })
  }

  /**
   * 检查点是否在道路内
   */
  isPointInRoad(point: Point): boolean {
    return this.contains(point)
  }

  /**
   * 获取道路中心线
   */
  getCenterLine(): { start: Point; end: Point } {
    return {
      start: this.startPoint,
      end: this.endPoint,
    }
  }

  /**
   * 获取道路左边界线
   */
  getLeftBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[0], // topLeft
      end: points[3], // bottomLeft
    }
  }

  /**
   * 获取道路右边界线
   */
  getRightBoundary(): { start: Point; end: Point } {
    const points = this.getEndpoints()
    return {
      start: points[1], // topRight
      end: points[2], // bottomRight
    }
  }

  /**
   * 获取车道组分隔线
   */
  getGroupDivider(): { points: Point[] } {
    return this.groupDivider
  }

  /**
   * 获取进口道车道组
   */
  getImportGroup(): LaneGroup {
    return this.importGroup
  }

  /**
   * 获取出口道车道组
   */
  getExportGroup(): LaneGroup {
    return this.exportGroup
  }

  /**
   * 获取所有车道组的边界
   */
  getAllGroupBoundaries(): Array<{ group: LaneGroup; boundary: Point[] }> {
    return [
      { group: this.importGroup, boundary: this.importGroup.getEndpoints() },
      { group: this.exportGroup, boundary: this.exportGroup.getEndpoints() },
    ]
  }

  /**
   * 根据车道组类型获取车道组
   */
  getGroupByType(type: 'import' | 'export'): LaneGroup {
    return type === 'import' ? this.importGroup : this.exportGroup
  }

  /**
   * 获取道路的所有车道分隔线
   */
  getAllLaneSeparators(): Array<{
    groupId: string
    separators: Array<{ id: string; points: Point[] }>
  }> {
    return [
      { groupId: this.importGroup.id, separators: this.importGroup.getLaneSeparators() },
      { groupId: this.exportGroup.id, separators: this.exportGroup.getLaneSeparators() },
    ]
  }
}
