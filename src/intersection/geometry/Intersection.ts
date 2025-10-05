/**
 * 路口类
 *
 * 不继承BaseGeometry，因为路口有中心点和边界两个概念
 */

import type { IntersectionParams, Point } from './types'
import { Road } from './Road.js'
import { LaneGroup } from './LaneGroup.js'
import { Lane } from './Lane.js'

export class Intersection {
  public readonly center: Point
  public readonly boundaryPoints: Point[]
  public readonly roads: Road[]
  public readonly intersectionWidth: number
  public readonly intersectionLength: number

  constructor(params: IntersectionParams) {
    this.center = params.center
    this.roads = params.roads
    this.intersectionWidth = params.intersectionWidth
    this.intersectionLength = params.intersectionLength

    // 计算路口边界
    this.boundaryPoints = this.calculateIntersectionBoundary()
  }

  /**
   * 计算路口的边界点
   */
  private calculateIntersectionBoundary(): Point[] {
    // 基于所有道路的边界计算路口的整体边界
    const allPoints = this.roads.reduce(
      (acc, road) => acc.concat(road.getEndpoints()),
      [] as Point[]
    )

    if (allPoints.length === 0) {
      // 如果没有道路，返回以中心点为中心的默认边界
      const halfWidth = this.intersectionWidth / 2
      const halfLength = this.intersectionLength / 2
      return [
        { x: this.center.x - halfWidth, y: this.center.y - halfLength }, // topLeft
        { x: this.center.x + halfWidth, y: this.center.y - halfLength }, // topRight
        { x: this.center.x + halfWidth, y: this.center.y + halfLength }, // bottomRight
        { x: this.center.x - halfWidth, y: this.center.y + halfLength }, // bottomLeft
      ]
    }

    // 计算所有点的边界框
    const xs = allPoints.map((p) => p.x)
    const ys = allPoints.map((p) => p.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)

    return [
      { x: minX, y: minY }, // topLeft
      { x: maxX, y: minY }, // topRight
      { x: maxX, y: maxY }, // bottomRight
      { x: minX, y: maxY }, // bottomLeft
    ]
  }

  /**
   * 计算路口的四个端点
   * @returns 路口的四个边界点（左上、右上、右下、左下顺序）
   */
  getEndpoints(): Point[] {
    return this.boundaryPoints
  }

  /**
   * 获取路口中心点
   */
  getCenter(): Point {
    return this.center
  }

  /**
   * 获取路口宽度
   */
  getWidth(): number {
    const points = this.boundaryPoints
    const topLength = Math.sqrt(
      Math.pow(points[1].x - points[0].x, 2) + Math.pow(points[1].y - points[0].y, 2)
    )
    const bottomLength = Math.sqrt(
      Math.pow(points[2].x - points[3].x, 2) + Math.pow(points[2].y - points[3].y, 2)
    )
    return (topLength + bottomLength) / 2
  }

  /**
   * 获取路口长度
   */
  getLength(): number {
    const points = this.boundaryPoints
    const leftLength = Math.sqrt(
      Math.pow(points[3].x - points[0].x, 2) + Math.pow(points[3].y - points[0].y, 2)
    )
    const rightLength = Math.sqrt(
      Math.pow(points[2].x - points[1].x, 2) + Math.pow(points[2].y - points[1].y, 2)
    )
    return (leftLength + rightLength) / 2
  }

  /**
   * 获取道路数量
   */
  getRoadCount(): number {
    return this.roads.length
  }

  /**
   * 根据方向获取道路
   */
  getRoadByDirection(direction: string): Road | undefined {
    for (let i = 0; i < this.roads.length; i++) {
      if (this.roads[i].direction === direction) {
        return this.roads[i]
      }
    }
    return undefined
  }

  /**
   * 获取所有车道
   */
  getAllLanes(): Lane[] {
    const lanes: Lane[] = []
    for (let i = 0; i < this.roads.length; i++) {
      lanes.push(...this.roads[i].getAllLanes())
    }
    return lanes
  }

  /**
   * 获取所有车道组
   */
  getAllLaneGroups(): LaneGroup[] {
    const groups: LaneGroup[] = []
    for (let i = 0; i < this.roads.length; i++) {
      groups.push(this.roads[i].importGroup, this.roads[i].exportGroup)
    }
    return groups
  }

  /**
   * 检查点是否在路口内
   */
  isPointInIntersection(point: Point): boolean {
    const points = this.boundaryPoints
    // 使用射线法判断点是否在多边形内
    let inside = false
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const yi = points[i].y
      const yj = points[j].y
      const xi = points[i].x
      const xj = points[j].x

      // 避免除零错误
      if (yi === yj) continue

      if (
        yi > point.y !== yj > point.y &&
        point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
      ) {
        inside = !inside
      }
    }
    return inside
  }

  /**
   * 获取路口边界框
   */
  getBoundingBox(): { minX: number; maxX: number; minY: number; maxY: number } {
    const points = this.boundaryPoints
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    }
  }

  /**
   * 获取X轴中点
   */
  getXMidpoint(): Point {
    const points = this.boundaryPoints
    const x = (points[0].x + points[1].x) / 2
    const y = (points[0].y + points[1].y) / 2
    return { x, y }
  }

  /**
   * 获取Y轴中点
   */
  getYMidpoint(): Point {
    const points = this.boundaryPoints
    const x = (points[0].x + points[3].x) / 2
    const y = (points[0].y + points[3].y) / 2
    return { x, y }
  }

  /**
   * 获取所有道路的边界
   */
  getAllRoadBoundaries(): Array<{ road: Road; boundary: Point[] }> {
    return this.roads.map((road) => ({
      road,
      boundary: road.getEndpoints(),
    }))
  }

  /**
   * 获取所有车道组的边界
   */
  getAllGroupBoundaries(): Array<{ group: LaneGroup; boundary: Point[] }> {
    return this.getAllLaneGroups().map((group) => ({
      group,
      boundary: group.getEndpoints(),
    }))
  }

  /**
   * 获取所有车道的边界
   */
  getAllLaneBoundaries(): Array<{ lane: Lane; boundary: Point[] }> {
    return this.getAllLanes().map((lane) => ({
      lane,
      boundary: lane.getEndpoints(),
    }))
  }

  /**
   * 根据车道组类型获取车道组
   */
  getGroupsByType(type: 'import' | 'export'): LaneGroup[] {
    const groups = this.getAllLaneGroups()
    const filteredGroups: LaneGroup[] = []
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].type === type) {
        filteredGroups.push(groups[i])
      }
    }
    return filteredGroups
  }

  /**
   * 获取进口道车道组
   */
  getImportGroups(): LaneGroup[] {
    return this.getGroupsByType('import')
  }

  /**
   * 获取出口道车道组
   */
  getExportGroups(): LaneGroup[] {
    return this.getGroupsByType('export')
  }

  /**
   * 获取所有车道分隔线
   */
  getAllLaneSeparators(): Array<{
    roadId: string
    groupId: string
    separators: Array<{ id: string; points: Point[] }>
  }> {
    const result: Array<{
      roadId: string
      groupId: string
      separators: Array<{ id: string; points: Point[] }>
    }> = []

    for (let i = 0; i < this.roads.length; i++) {
      const road = this.roads[i]
      const roadSeparators = road.getAllLaneSeparators()
      for (let j = 0; j < roadSeparators.length; j++) {
        result.push({
          roadId: road.id,
          groupId: roadSeparators[j].groupId,
          separators: roadSeparators[j].separators,
        })
      }
    }
    return result
  }

  /**
   * 获取车道组分隔线
   */
  getAllGroupDividers(): Array<{ roadId: string; divider: { points: Point[] } }> {
    return this.roads.map((road) => ({
      roadId: road.id,
      divider: road.getGroupDivider(),
    }))
  }

  /**
   * 重新计算路口边界（当道路变化时调用）
   */
  recalculateBoundary(): void {
    ;(this as any).boundaryPoints = this.calculateIntersectionBoundary()
  }

  /**
   * 添加道路
   */
  addRoad(road: Road): void {
    ;(this as any).roads.push(road)
    this.recalculateBoundary()
  }

  /**
   * 移除道路
   */
  removeRoad(roadId: string): boolean {
    for (let i = 0; i < this.roads.length; i++) {
      if (this.roads[i].id === roadId) {
        ;(this as any).roads.splice(i, 1)
        this.recalculateBoundary()
        return true
      }
    }
    return false
  }

  /**
   * 根据ID获取道路
   */
  getRoadById(roadId: string): Road | undefined {
    for (let i = 0; i < this.roads.length; i++) {
      if (this.roads[i].id === roadId) {
        return this.roads[i]
      }
    }
    return undefined
  }

  /**
   * 根据ID获取车道组
   */
  getGroupById(groupId: string): LaneGroup | undefined {
    const groups = this.getAllLaneGroups()
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].id === groupId) {
        return groups[i]
      }
    }
    return undefined
  }

  /**
   * 根据ID获取车道
   */
  getLaneById(laneId: string): Lane | undefined {
    const lanes = this.getAllLanes()
    for (let i = 0; i < lanes.length; i++) {
      if (lanes[i].id === laneId) {
        return lanes[i]
      }
    }
    return undefined
  }
}
