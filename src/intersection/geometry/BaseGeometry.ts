/**
 * 抽象几何基类
 *
 * 定义计算端点的抽象方法，提供通用的几何计算功能
 */

import type { Point } from './types'

export abstract class BaseGeometry {
  protected boundaryPoints: Point[] | null = null

  /**
   * 计算几何对象的边界点
   * 统一的边界计算方法：起点 + 角度 + 宽度 + 长度 = 四个端点
   * 返回顺序：左上、右上、右下、左下
   */
  protected calculateBoundary(params: {
    startPoint: Point
    angle: number
    width: number
    length: number
  }): Point[] {
    const { startPoint, angle, width, length } = params
    const halfWidth = width / 2

    // 计算终点坐标
    const endPoint: Point = {
      x: startPoint.x + Math.cos(angle) * length,
      y: startPoint.y + Math.sin(angle) * length,
    }

    // 计算垂直向量（法向量）
    const perpX = -Math.sin(angle) * halfWidth
    const perpY = Math.cos(angle) * halfWidth

    return [
      { x: startPoint.x + perpX, y: startPoint.y + perpY }, // topLeft
      { x: startPoint.x - perpX, y: startPoint.y - perpY }, // topRight
      { x: endPoint.x - perpX, y: endPoint.y - perpY }, // bottomRight
      { x: endPoint.x + perpX, y: endPoint.y + perpY }, // bottomLeft
    ]
  }

  /**
   * 获取边界点
   */
  getEndpoints(): Point[] {
    if (!this.boundaryPoints) {
      this.boundaryPoints = this.getBoundaryPoints()
    }
    return this.boundaryPoints
  }

  /**
   * 子类必须实现此方法来提供边界点计算所需的参数
   */
  protected abstract getBoundaryPoints(): Point[]

  /**
   * 获取中心点
   */
  getCenter(): Point {
    const points = this.getEndpoints()
    const x = (points[0].x + points[1].x + points[2].x + points[3].x) / 4
    const y = (points[0].y + points[1].y + points[2].y + points[3].y) / 4
    return { x, y }
  }

  /**
   * 获取宽度
   */
  getWidth(): number {
    const points = this.getEndpoints()
    // 计算上边和下边的平均长度作为宽度
    const topLength = Math.sqrt(
      Math.pow(points[1].x - points[0].x, 2) + Math.pow(points[1].y - points[0].y, 2)
    )
    const bottomLength = Math.sqrt(
      Math.pow(points[2].x - points[3].x, 2) + Math.pow(points[2].y - points[3].y, 2)
    )
    return (topLength + bottomLength) / 2
  }

  /**
   * 获取高度
   */
  getHeight(): number {
    const points = this.getEndpoints()
    // 计算左边和右边的平均长度作为高度
    const leftLength = Math.sqrt(
      Math.pow(points[3].x - points[0].x, 2) + Math.pow(points[3].y - points[0].y, 2)
    )
    const rightLength = Math.sqrt(
      Math.pow(points[2].x - points[1].x, 2) + Math.pow(points[2].y - points[1].y, 2)
    )
    return (leftLength + rightLength) / 2
  }

  /**
   * 获取X轴中点
   */
  getXMidpoint(): Point {
    const points = this.getEndpoints()
    const x = (points[0].x + points[1].x) / 2
    const y = (points[0].y + points[1].y) / 2
    return { x, y }
  }

  /**
   * 获取Y轴中点
   */
  getYMidpoint(): Point {
    const points = this.getEndpoints()
    const x = (points[0].x + points[3].x) / 2
    const y = (points[0].y + points[3].y) / 2
    return { x, y }
  }

  /**
   * 检查点是否在边界内
   */
  contains(point: Point): boolean {
    const points = this.getEndpoints()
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
   * 获取边界框
   */
  getBoundingBox(): { minX: number; maxX: number; minY: number; maxY: number } {
    const points = this.getEndpoints()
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
   * 重新计算边界（当属性变化时调用）
   */
  recalculateBoundary(): void {
    this.boundaryPoints = null
  }

  /**
   * 计算两点之间的距离
   */
  protected distance(params: { point1: Point; point2: Point }): number {
    const { point1, point2 } = params
    const dx = point2.x - point1.x
    const dy = point2.y - point1.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  /**
   * 计算角度（弧度）
   */
  protected angle(params: { point1: Point; point2: Point }): number {
    const { point1, point2 } = params
    return Math.atan2(point2.y - point1.y, point2.x - point1.x)
  }

  /**
   * 计算垂直向量（法向量）
   */
  protected perpendicularVector(params: { dirX: number; dirY: number }): { x: number; y: number } {
    const { dirX, dirY } = params
    return {
      x: -dirY,
      y: dirX,
    }
  }
}
