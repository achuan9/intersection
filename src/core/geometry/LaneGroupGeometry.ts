/**
 * 车道组几何类
 */

import { BoundaryGeometry } from './BoundaryGeometry.js'
import { LaneGeometry, LaneGeometryParams } from './LaneGeometry.js'
import { PointGeometry } from './PointGeometry.js'

export interface LaneGroupGeometryParams {
  id: string
  lanes: Omit<LaneGeometryParams, 'startPoint' | 'index' | 'angle' | 'length'>[]
  type: 'entrance' | 'exit'
  length: number
  startPoint: PointGeometry
  angle: number
}
export class LaneGroupGeometry {
  public readonly id: string
  public readonly type: 'entrance' | 'exit'
  public readonly angle: number
  public readonly length: number
  public readonly width: number
  public readonly lanes: LaneGeometry[]
  public readonly boundary: BoundaryGeometry

  constructor(params: LaneGroupGeometryParams) {
    this.id = params.id
    this.type = params.type
    this.angle = params.angle
    this.length = params.length
    const lanes: LaneGeometry[] = []
    let width = 0
    params.lanes.forEach((lane, index) => {
      const startPoint = new PointGeometry({
        x: params.startPoint.x + Math.cos(params.angle) * params.length,
        y: params.startPoint.y + Math.sin(params.angle) * params.length,
      })
      lanes.push(
        new LaneGeometry({
          ...lane,
          length: params.length,
          angle: params.angle,
          index,
          startPoint,
        })
      )
      width += lane.width + lane.dividerWidth
    })
    this.lanes = lanes
    this.width = width
    this.boundary = new BoundaryGeometry({
      startPoint: params.startPoint,
      angle: params.angle,
      width,
      length: params.length,
    })
  }
}
