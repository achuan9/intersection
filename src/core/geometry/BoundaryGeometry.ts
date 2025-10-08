/**
 * 抽象几何基类
 *
 * 定义计算端点的抽象方法，提供通用的几何计算功能
 */

import { PointGeometry } from './PointGeometry.js'

export interface BoundaryGeometryParams {
  /**
   * 起点:左下角（正北为例）
   */
  startPoint: PointGeometry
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
   * FIXME: startPoint作为范围的哪个端点？目前是底部中心？
   * 统一的边界计算方法：起点 + 角度 + 宽度 + 长度 = 四个端点
   * 返回顺序（以正北为例）：左、上、右、下
   */
  constructor(params: BoundaryGeometryParams) {
    const { startPoint, angle, width, length } = params
    this.points = BoundaryGeometry.calculatePoints(startPoint, angle, width, length)
    this.width = width
    this.length = length
    this.angle = angle
  }

  /**
   * 通过起点（以正北为例，矩形左下角）、角度、宽度、长度计算矩形边界点
   * 返回顺序：左、上、右、下
   */
  static calculatePoints(startPoint: PointGeometry, angle: number, width: number, length: number) {
    const point2 = startPoint.getTargetPoint(angle, length)
    const perpAngle = angle + Math.PI / 2
    const perpPoint = point2.getTargetPoint(perpAngle, width)
    const perpPoint2 = startPoint.getTargetPoint(perpAngle, width)
    //
    return [startPoint, point2, perpPoint, perpPoint2] // 左、上、右、下
  }

  get left(): PointGeometry {
    return this.points[0]
  }
  get top(): PointGeometry {
    return this.points[1]
  }
  get right(): PointGeometry {
    return this.points[2]
  }

  get bottom(): PointGeometry {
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
