/**
 * 抽象几何基类
 *
 * 定义计算端点的抽象方法，提供通用的几何计算功能
 */

import { PointGeometry, PointGeometryParams } from './PointGeometry.js'

export interface BoundaryGeometryParams {
  startPoint: PointGeometryParams
  angle: number
  width: number
  length: number
}
export class BoundaryGeometry {
  public readonly points: PointGeometry[]
  public readonly angle: number
  public width: number
  public length: number

  /**
   * 计算几何对象的边界点
   * 统一的边界计算方法：起点 + 角度 + 宽度 + 长度 = 四个端点
   * 返回顺序：左上、右上、右下、左下
   */
  constructor(params: BoundaryGeometryParams) {
    const { startPoint, angle, width, length } = params
    const halfWidth = width / 2
    // 计算终点坐标
    const endPoint: PointGeometryParams = {
      x: startPoint.x + Math.cos(angle) * length,
      y: startPoint.y + Math.sin(angle) * length,
    }
    // 计算垂直向量（法向量）
    const perpX = -Math.sin(angle) * halfWidth
    const perpY = Math.cos(angle) * halfWidth

    this.points = [
      new PointGeometry({ x: startPoint.x + perpX, y: startPoint.y + perpY }), // topLeft
      new PointGeometry({ x: startPoint.x - perpX, y: startPoint.y - perpY }), // topRight
      new PointGeometry({ x: endPoint.x - perpX, y: endPoint.y - perpY }), // bottomRight
      new PointGeometry({ x: endPoint.x + perpX, y: endPoint.y + perpY }), // bottomLeft
    ]
    this.width = width
    this.length = length
    this.angle = angle
  }

  get topLeft(): PointGeometry {
    return this.points[0]
  }
  get topRight(): PointGeometry {
    return this.points[1]
  }
  get bottomRight(): PointGeometry {
    return this.points[2]
  }

  get bottomLeft(): PointGeometry {
    return this.points[3]
  }

  /**
   * 将所有的坐标单位转换为像素
   * @param scale 转换比例
   */
  convertToPixels(scale: number) {
    this.width = this.width * scale
    this.length = this.length * scale
    this.points.map((point) => point.convertToPixels(scale))
  }

  /**
   * 将所有的坐标单位转换为米
   * @param scale 转换比例
   */
  convertToMeters(scale: number) {
    this.width = this.width / scale
    this.length = this.length / scale
    this.points.map((point) => point.convertToMeters(scale))
  }
  /**
   * 获取中心点
   */
  getCenter(): PointGeometry {
    const points = this.points
    const x = (points[0].x + points[1].x) / 2
    const y = (points[0].y + points[1].y) / 2
    return new PointGeometry({ x, y })
  }

  /**
   * 检查点是否在边界内
   */
  contains(point: PointGeometry): boolean {
    const points = this.points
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
}
