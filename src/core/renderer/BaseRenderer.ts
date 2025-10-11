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
  outline: RendererStyle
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
      outline: {
        fill: 'rgba(255, 255, 255, 0.7)',
        stroke: '#000000',
        strokeWidth: 1,
      },
      road: {
        dividerBoundary: {
          fill: '#E6A23C',
          stroke: '#0f0f0f',
          strokeWidth: 0,
        },
        boundary: {
          fill: 'rgba(255, 255, 255, 1)',
          stroke: '#0f0f0f',
          strokeWidth: 0,
        },
        entrance: {
          lane: {
            boundary: {
              fill: '#67C23A',
              stroke: '',
              strokeWidth: 0,
            },
            dividerBoundary: {
              fill: 'rgba(255, 0, 255, 1)',
              stroke: '',
              strokeWidth: 0,
            },
          },
        },
        exit: {
          lane: {
            boundary: {
              fill: '#409EFF',
              stroke: '',
              strokeWidth: 0,
            },
            dividerBoundary: {
              fill: 'rgb(211, 211, 32)',
              stroke: '',
              strokeWidth: 0,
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
    this.renderOutline(intersection, this.styles.outline)
    intersection.roads.forEach((road) => {
      this.renderRoad(road)
    })
  }

  /**
   * 渲染每一条道路内的元素
   */
  protected renderRoad(road: RoadGeometry) {
    this.renderRoadDivider(road.dividerBoundary, this.styles.road.dividerBoundary)
    road.entrance.lanes.forEach((lane, index, lanes) => {
      this.renderEntranceLane(lane, this.styles.road.entrance.lane)
      if (lanes.length > 1 && index !== lanes.length - 1) {
        this.renderEntranceLaneDivider(lane, this.styles.road.entrance.lane)
      }
    })
    road.exit.lanes.forEach((lane, index, lanes) => {
      this.renderExitLane(lane, this.styles.road.exit.lane)
      if (lanes.length > 1 && index !== lanes.length - 1) {
        this.renderExitLaneDivider(lane, this.styles.road.exit.lane)
      }
    })
  }
  /**
   * 渲染路口轮廓
   */
  protected abstract renderOutline(
    intersection: IntersectionGeometry,
    styles: IntersectionStyles['outline']
  ): void

  /**
   * 渲染道路分隔带
   */
  protected abstract renderRoadDivider(
    dividerBoundary: BoundaryGeometry,
    styles: IntersectionStyles['road']['dividerBoundary']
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

  /**
   * 渲染进口车道分隔带(非第一个和最后一个)
   */
  protected abstract renderEntranceLaneDivider(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['entrance']['lane']
  ): void

  /**
   * 渲染出口车道分隔带(非第一个和最后一个)
   */
  protected abstract renderExitLaneDivider(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['exit']['lane']
  ): void
}
