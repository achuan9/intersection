/**
 * 道路几何类
 *
 * 继承BaseGeometry，实现道路特有的计算逻辑
 */
import { PointGeometry } from './PointGeometry'
import { LaneGroupGeometry, LaneGroupGeometryParams } from './LaneGroupGeometry'
import { BoundaryGeometry } from './BoundaryGeometry'

/** 道路构造参数, 会通过 IntersectionGeometry 调用生成实例 */
export interface RoadGeometryParams {
  id: string
  angle: number
  length: number
  bottomMiddlePoint: PointGeometry
  entrance: Omit<LaneGroupGeometryParams, 'angle' | 'type' | 'length' | 'startPoint'>
  exit: Omit<LaneGroupGeometryParams, 'angle' | 'type' | 'length' | 'startPoint'>
  groupDividerWidth: number
}

export class RoadGeometry {
  public readonly id: string
  public readonly angle: number
  public width: number
  public length: number
  public readonly entrance: LaneGroupGeometry
  public readonly exit: LaneGroupGeometry
  public readonly dividerBoundary: BoundaryGeometry
  public readonly boundary: BoundaryGeometry
  constructor(params: RoadGeometryParams) {
    this.id = params.id
    this.angle = params.angle
    this.length = params.length

    this.dividerBoundary = new BoundaryGeometry({
      startPoint: params.bottomMiddlePoint.getTargetPoint(
        this.angle + Math.PI / 2,
        -params.groupDividerWidth / 2
      ),
      angle: this.angle,
      width: params.groupDividerWidth,
      length: params.length,
    })

    this.entrance = new LaneGroupGeometry({
      ...params.entrance,
      angle: this.angle,
      type: 'entrance',
      length: params.length,
      startPoint: this.dividerBoundary.left,
    })
    this.exit = new LaneGroupGeometry({
      ...params.exit,
      angle: this.angle,
      type: 'exit',
      length: params.length,
      startPoint: this.dividerBoundary.bottom,
    })
    this.width = this.entrance.width + this.exit.width + this.dividerBoundary.width
    this.boundary = new BoundaryGeometry({
      startPoint: params.bottomMiddlePoint.getTargetPoint(
        this.angle + Math.PI / 2,
        -this.width / 2
      ),
      angle: this.angle,
      width: this.width,
      length: params.length,
    })
  }

  /**
   * 将所有的坐标单位转换为像素
   * @param scale 转换比例
   */
  convertToPixels(scale: number) {
    this.width = this.width * scale
    this.length = this.length * scale
    this.entrance.convertToPixels(scale)
    this.exit.convertToPixels(scale)
    this.dividerBoundary.convertToPixels(scale)
    this.boundary.convertToPixels(scale)
  }

  /**
   * 将所有的坐标单位转换为米
   * @param scale 转换比例
   */
  convertToMeters(scale: number) {
    this.width = this.width / scale
    this.length = this.length / scale
    this.entrance.convertToMeters(scale)
    this.exit.convertToMeters(scale)
    this.dividerBoundary.convertToMeters(scale)
    this.boundary.convertToMeters(scale)
  }
}
