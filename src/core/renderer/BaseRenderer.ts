/**
 * 渲染器抽象接口
 */

import { IntersectionGeometry, IntersectionGeometryParams } from '../geometry/IntersectionGeometry'
import { IntersectionModel } from './IntersectionModel'
import { RoadGeometry } from '../geometry/RoadGeometry'
import { BoundaryGeometry } from '../geometry/BoundaryGeometry'
import { LaneGeometry } from '../geometry/LaneGeometry'

/**
 * 渲染器配置
 */
export interface RendererStyle {
  fill: string
  stroke: string
  strokeWidth: number
}
export interface IntersectionStyles {
  center: RendererStyle
  road: {
    dividerBoundary: RendererStyle
    boundary: RendererStyle
    entrance: {
      lane: {
        boundary: RendererStyle
        dividerBoundary: RendererStyle
      }
    }
    exit: {
      lane: {
        boundary: RendererStyle
        dividerBoundary: RendererStyle
      }
    }
  }
}
export interface RendererConfig {
  /** 画布尺寸 */
  width: number
  height: number
  /** 渲染样式 */
  styles?: Partial<IntersectionStyles>
}

/**
 * 渲染器抽象基类
 */
export abstract class BaseRenderer {
  protected width: number
  protected height: number
  protected styles: IntersectionStyles
  protected model: IntersectionModel
  protected intersectionGeometry: IntersectionGeometry
  protected scale: number
  constructor(model: IntersectionModel, config: RendererConfig) {
    this.width = config.width
    this.height = config.height
    this.styles = this.mergeDefaultStyles(config.styles)
    this.model = model
    // 生成路口几何
    this.intersectionGeometry = this.generateIntersectionGeometry(model)
    // 计算出米与像素的转换比例
    this.scale = this.calculateScale(this.intersectionGeometry)
    // 将所有的坐标单位转换为像素
    this.intersectionGeometry.convertToPixels(this.scale)
  }

  /**
   * 合并默认样式
   */
  protected mergeDefaultStyles(styles?: Partial<IntersectionStyles>): IntersectionStyles {
    const defaultStyles: IntersectionStyles = {
      center: {
        fill: 'rgba(255, 255, 255, 0.5)',
        stroke: '#000000',
        strokeWidth: 1,
      },
      road: {
        dividerBoundary: {
          fill: 'rgba(255, 255, 255, 0.5)',
          stroke: '#000000',
          strokeWidth: 1,
        },
        boundary: {
          fill: 'rgba(255, 255, 255, 0.5)',
          stroke: '#000000',
          strokeWidth: 1,
        },
        entrance: {
          lane: {
            boundary: {
              fill: 'rgba(255, 255, 255, 0.5)',
              stroke: '#000000',
              strokeWidth: 1,
            },
            dividerBoundary: {
              fill: 'rgba(255, 255, 255, 0.5)',
              stroke: '#000000',
              strokeWidth: 1,
            },
          },
        },
        exit: {
          lane: {
            boundary: {
              fill: 'rgba(255, 255, 255, 0.5)',
              stroke: '#000000',
              strokeWidth: 1,
            },
            dividerBoundary: {
              fill: 'rgba(255, 255, 255, 0.5)',
              stroke: '#000000',
              strokeWidth: 1,
            },
          },
        },
      },
    }
    if (styles) {
      return {
        ...defaultStyles,
        ...styles,
      }
    }
    return defaultStyles
  }

  /**
   * 将用户传入的模型数据转换为路口几何
   */
  protected generateIntersectionGeometry(model: IntersectionModel): IntersectionGeometry {
    const geometryParams: IntersectionGeometryParams = {
      center: model.center,
      centerRadius: model.centerRadius,
      roads: model.roads,
    }
    return new IntersectionGeometry(geometryParams)
  }

  /**
   * 计算出米与像素的转换比例
   * 1. 找到路口几何所有子元素的x轴和y轴的最大值和最小值
   * 2. 计算出x轴和y轴的最大值和最小值的差值
   * 3. 计算出米与像素的转换比例
   */
  protected calculateScale(intersection: IntersectionGeometry): number {
    let maxX = 0,
      minX = 0,
      maxY = 0,
      minY = 0
    intersection.roads.forEach((road) => {
      road.boundary.points.forEach((point) => {
        maxX = Math.max(maxX, point.x)
        minX = Math.min(minX, point.x)
        maxY = Math.max(maxY, point.y)
        minY = Math.min(minY, point.y)
      })
    })
    const xAxis = maxX - minX
    const yAxis = maxY - minY
    const xScale = this.width / xAxis
    const yScale = this.height / yAxis
    return Math.min(xScale, yScale)
  }

  /**
   * 渲染路口几何
   */
  protected doRender(intersection: IntersectionGeometry) {
    this.renderCenter(intersection, this.styles.center)
    intersection.roads.forEach((road) => {
      this.renderRoad(road)
    })
  }

  /**
   * 渲染道路
   */
  protected renderRoad(road: RoadGeometry) {
    road.entrance.lanes.forEach((lane) => {
      this.renderEntranceLane(lane, this.styles.road.entrance.lane)
    })
    road.exit.lanes.forEach((lane) => {
      this.renderExitLane(lane, this.styles.road.exit.lane)
    })
    this.renderRoadDivider(road.dividerBoundary, this.styles.road.dividerBoundary)
    this.renderRoadBoundary(road.boundary, this.styles.road.boundary)
  }
  /**
   * 渲染路口中心
   */
  protected abstract renderCenter(
    intersection: IntersectionGeometry,
    styles: IntersectionStyles['center']
  ): void

  /**
   * 渲染道路分隔带
   */
  protected abstract renderRoadDivider(
    dividerBoundary: BoundaryGeometry,
    styles: IntersectionStyles['road']['dividerBoundary']
  ): void

  /**
   * 渲染道路边界
   */
  protected abstract renderRoadBoundary(
    boundary: BoundaryGeometry,
    styles: IntersectionStyles['road']['boundary']
  ): void

  /**
   * 渲染进口车道
   */
  protected abstract renderEntranceLane(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['entrance']['lane']
  ): void
  /**
   * 渲染出口车道
   */
  protected abstract renderExitLane(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['exit']['lane']
  ): void
}
