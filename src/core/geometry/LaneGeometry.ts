/**
 * 车道几何类
 */

import { BoundaryGeometry } from './BoundaryGeometry.js'
import { PointGeometry } from './PointGeometry.js'

export interface LaneGeometryParams {
  id: string
  index: number
  width: number
  length: number
  dividerWidth: number
  startPoint: PointGeometry
  angle: number
}
export class LaneGeometry {
  public readonly id: string
  public readonly index: number
  public readonly width: number
  public readonly length: number
  public readonly dividerBoundary: BoundaryGeometry
  public readonly boundary: BoundaryGeometry
  public readonly angle: number

  constructor(params: LaneGeometryParams) {
    this.id = params.id
    this.index = params.index
    this.width = params.width + params.dividerWidth
    this.length = params.length
    this.angle = params.angle
    this.boundary = new BoundaryGeometry({
      startPoint: params.startPoint,
      angle: params.angle,
      width: params.width,
      length: params.length,
    })
    this.dividerBoundary = new BoundaryGeometry({
      width: params.dividerWidth,
      angle: params.angle,
      length: params.length,
      startPoint: this.boundary.bottomRight,
    })
  }
}
