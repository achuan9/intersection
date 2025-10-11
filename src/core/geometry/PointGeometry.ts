export interface PointGeometryParams {
  x: number
  y: number
}

export class PointGeometry {
  x: number
  y: number

  constructor(params: PointGeometryParams) {
    this.x = params.x
    this.y = params.y
  }

  /**
   * 将x或者y增加一个值, 返回新的点
   */
  add({ x, y }: { x?: number; y?: number }) {
    return new PointGeometry({ x: this.x + (x ?? 0), y: this.y + (y ?? 0) })
  }
  /**
   * 将x或者y减少一个值, 返回新的点
   */
  subtract({ x, y }: { x?: number; y?: number }) {
    return new PointGeometry({ x: this.x - (x ?? 0), y: this.y - (y ?? 0) })
  }

  /**
   * 将所有的坐标单位转换为像素
   * @param scale 转换比例
   */
  convertToPixels(scale: number) {
    this.x = this.x * scale
    this.y = this.y * scale
  }

  /**
   * 将所有的坐标单位转换为米
   * @param scale 转换比例
   */
  convertToMeters(scale: number) {
    this.x = this.x / scale
    this.y = this.y / scale
  }
  /**
   * 计算两点之间的距离
   */
  distanceTo(point: PointGeometryParams) {
    return Math.sqrt((this.x - point.x) ** 2 + (this.y - point.y) ** 2)
  }

  /**
   * 计算两点之间的角度
   */
  angleTo(point: PointGeometryParams) {
    return Math.atan2(point.y - this.y, point.x - this.x)
  }

  /**
   * 通过角度和距离计算目标点
   */
  getTargetPoint(angle: number, distance: number) {
    angle = angle * (Math.PI / 180)
    return new PointGeometry({
      x: this.x + Math.cos(angle) * distance,
      y: this.y + Math.sin(angle) * distance,
    })
  }

  /**
   * 计算两点之间的中间点
   */
  getMiddlePoint(point: PointGeometryParams) {
    return new PointGeometry({
      x: (this.x + point.x) / 2,
      y: (this.y + point.y) / 2,
    })
  }

  /**
   * 克隆一个点
   */
  clone() {
    return new PointGeometry({ x: this.x, y: this.y })
  }
}
