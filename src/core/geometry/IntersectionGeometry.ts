/**
 * 路口几何生成器
 *
 * 最上层的几何类，负责从配置生成完整的路口几何结构
 */

import { RoadGeometry, RoadGeometryParams } from './RoadGeometry'
import { PointGeometry, PointGeometryParams } from './PointGeometry'

/** 路口几何生成器参数 */
export interface IntersectionGeometryParams {
  /** 路口中心点, 默认为 { x: 0, y: 0 } */
  center: PointGeometryParams
  /** 路口中心区域半径（路口岛的半径） */
  centerRadius: number
  /** 道路配置数组, 不包含 startPoint */
  roads: Omit<RoadGeometryParams, 'startPoint'>[]
  /** 缩放因子 */
  scale: number
}
export class IntersectionGeometry {
  // 路口属性
  public readonly center: PointGeometry
  public readonly centerRadius: number
  public readonly roads: RoadGeometry[]

  constructor(params: IntersectionGeometryParams) {
    this.center = new PointGeometry(params.center)
    this.centerRadius = params.centerRadius
    this.roads = params.roads.map((road) => {
      const angle = road.angle * (Math.PI / 180)
      const startPoint = this.calculateRoadStartPoint(angle)
      return new RoadGeometry({
        ...road,
        angle,
        startPoint,
      })
    })
  }

  /**
   * 计算道路起点坐标
   */
  private calculateRoadStartPoint(angle: number): PointGeometry {
    return new PointGeometry({
      x: this.center.x + Math.cos(angle) * this.centerRadius,
      y: this.center.y + Math.sin(angle) * this.centerRadius,
    })
  }
}
