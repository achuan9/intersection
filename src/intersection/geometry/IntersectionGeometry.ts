/**
 * 路口几何生成器
 *
 * 最上层的几何类，负责从配置生成完整的路口几何结构
 */

import type { Point, Direction, RoadConfig, LaneGroupConfig } from './types.js'
import { Road } from './Road.js'
import { LaneGroup } from './LaneGroup.js'
import { Lane } from './Lane.js'
import { Intersection } from './Intersection.js'

export interface IntersectionGeometryParams {
  /** 路口中心点 */
  center: Point
  /** 路口中心区域半径（路口岛的半径） */
  centerRadius: number
  /** 道路配置数组 */
  roads: RoadConfig[]
  /** 车道宽度 */
  laneWidth: number
  /** 车道组分隔线宽度 */
  groupDividerWidth: number
  /** 车道分隔线宽度 */
  laneDividerWidth: number
  /** 缩放因子 */
  scale: number
}

export class IntersectionGeometry {
  private intersection: Intersection | null = null

  constructor() {}

  /**
   * 生成完整的路口几何结构
   */
  generate(params: IntersectionGeometryParams): Intersection {
    const roads = this.generateRoads(params)

    this.intersection = new Intersection({
      center: params.center,
      roads: roads,
      intersectionWidth:
        params.centerRadius * 2 + Math.max(...params.roads.map((r) => r.roadLength)) * 2,
      intersectionLength:
        params.centerRadius * 2 + Math.max(...params.roads.map((r) => r.roadLength)) * 2,
    })

    return this.intersection
  }

  /**
   * 生成所有道路
   */
  private generateRoads(params: IntersectionGeometryParams): Road[] {
    const roads: Road[] = []

    for (let i = 0; i < params.roads.length; i++) {
      const roadConfig = params.roads[i]
      const road = this.generateRoad(roadConfig, params)
      roads.push(road)
    }

    return roads
  }

  /**
   * 生成单条道路
   */
  private generateRoad(roadConfig: RoadConfig, params: IntersectionGeometryParams): Road {
    // 应用缩放因子
    const scale = params.scale
    const scaledCenterRadius = params.centerRadius * scale
    const scaledRoadLength = roadConfig.roadLength * scale
    const scaledGroupDividerWidth = params.groupDividerWidth * scale

    // 1. 计算道路起点坐标（中心点 + 中心半径 * 方向向量）
    const roadStartPoint = this.calculateRoadStartPoint(
      params.center,
      scaledCenterRadius,
      roadConfig.angle
    )

    // 2. 计算道路终点坐标（起点 + 道路长度 * 方向向量）
    const roadEndPoint = this.calculateRoadEndPoint(
      roadStartPoint,
      scaledRoadLength,
      roadConfig.angle
    )

    // 3. 计算车道组宽度（用于计算道路宽度）
    const scaledLaneWidth = params.laneWidth * scale
    const scaledLaneDividerWidth = params.laneDividerWidth * scale

    const importGroupWidth =
      scaledLaneWidth * roadConfig.importGroup.laneCount +
      scaledLaneDividerWidth * (roadConfig.importGroup.laneCount - 1)
    const exportGroupWidth =
      scaledLaneWidth * roadConfig.exportGroup.laneCount +
      scaledLaneDividerWidth * (roadConfig.exportGroup.laneCount - 1)

    // 4. 计算道路宽度（两个车道组宽度 + 车道组分隔线宽度）
    const scaledRoadWidth = importGroupWidth + exportGroupWidth + scaledGroupDividerWidth

    // 5. 生成车道组
    const importGroup = this.generateLaneGroup({
      config: roadConfig.importGroup,
      roadStartPoint: roadStartPoint,
      roadEndPoint: roadEndPoint,
      roadConfig: roadConfig,
      params: params,
      scale: scale,
    })

    const exportGroup = this.generateLaneGroup({
      config: roadConfig.exportGroup,
      roadStartPoint: roadStartPoint,
      roadEndPoint: roadEndPoint,
      roadConfig: roadConfig,
      params: params,
      scale: scale,
    })

    // 6. 计算车道组分隔线
    const groupDivider = this.calculateGroupDivider({
      roadStartPoint: roadStartPoint,
      roadEndPoint: roadEndPoint,
      dividerWidth: scaledGroupDividerWidth,
      angle: roadConfig.angle,
    })

    // 7. 创建道路
    return new Road({
      id: roadConfig.id,
      direction: roadConfig.direction,
      roadAngle: roadConfig.angle,
      importGroup: importGroup,
      exportGroup: exportGroup,
      groupDivider: groupDivider,
      roadWidth: scaledRoadWidth,
      roadLength: scaledRoadLength,
      startPoint: roadStartPoint,
      endPoint: roadEndPoint,
    })
  }

  /**
   * 生成车道组
   */
  private generateLaneGroup(params: {
    config: LaneGroupConfig
    roadStartPoint: Point
    roadEndPoint: Point
    roadConfig: RoadConfig
    params: IntersectionGeometryParams
    scale: number
  }): LaneGroup {
    const { config, roadStartPoint, roadEndPoint, roadConfig, params: globalParams, scale } = params

    // 1. 计算车道组的起点和终点
    const groupStartPoint = roadStartPoint
    const groupEndPoint = roadEndPoint

    // 2. 计算车道组宽度（包含车道分隔线）
    const scaledLaneWidth = globalParams.laneWidth * scale
    const scaledLaneDividerWidth = globalParams.laneDividerWidth * scale
    const groupWidth =
      scaledLaneWidth * config.laneCount + scaledLaneDividerWidth * (config.laneCount - 1)

    // 3. 生成车道（考虑分隔线宽度）
    const lanes = this.generateLanes({
      groupId: config.id,
      groupStartPoint: groupStartPoint,
      groupEndPoint: groupEndPoint,
      laneWidth: scaledLaneWidth,
      laneCount: config.laneCount,
      roadLength: roadConfig.roadLength * scale,
      angle: roadConfig.angle,
      laneDividerWidth: scaledLaneDividerWidth,
    })

    // 4. 生成车道分隔线
    const laneSeparators = this.generateLaneSeparators({
      groupStartPoint: groupStartPoint,
      groupEndPoint: groupEndPoint,
      laneWidth: scaledLaneWidth,
      laneCount: config.laneCount,
      angle: roadConfig.angle,
      laneDividerWidth: scaledLaneDividerWidth,
    })

    return new LaneGroup({
      id: config.id,
      type: config.type,
      lanes: lanes,
      laneSeparators: laneSeparators,
      groupWidth: groupWidth,
      groupLength: roadConfig.roadLength * scale,
      startPoint: groupStartPoint,
      endPoint: groupEndPoint,
    })
  }

  /**
   * 生成车道
   */
  private generateLanes(params: {
    groupId: string
    groupStartPoint: Point
    groupEndPoint: Point
    laneWidth: number
    laneCount: number
    roadLength: number
    angle: number
    laneDividerWidth: number
  }): Lane[] {
    const {
      groupId,
      groupStartPoint,
      groupEndPoint,
      laneWidth,
      laneCount,
      roadLength,
      angle,
      laneDividerWidth,
    } = params
    const lanes: Lane[] = []

    for (let i = 0; i < laneCount; i++) {
      // 计算车道的偏移量（考虑分隔线宽度）
      const laneOffset = i * (laneWidth + laneDividerWidth)

      // 计算车道的起点和终点（相对于车道组中心偏移）
      const laneStartPoint = this.calculateOffsetPoint({
        basePoint: groupStartPoint,
        offset: laneOffset,
        angle: angle + Math.PI / 2,
      })
      const laneEndPoint = this.calculateOffsetPoint({
        basePoint: groupEndPoint,
        offset: laneOffset,
        angle: angle + Math.PI / 2,
      })

      const lane = new Lane({
        id: `${groupId}_lane_${i}`,
        index: i,
        laneWidth: laneWidth,
        laneLength: roadLength,
        startPoint: laneStartPoint,
        endPoint: laneEndPoint,
        angle: angle,
      })

      lanes.push(lane)
    }

    return lanes
  }

  /**
   * 生成车道分隔线
   */
  private generateLaneSeparators(params: {
    groupStartPoint: Point
    groupEndPoint: Point
    laneWidth: number
    laneCount: number
    angle: number
    laneDividerWidth: number
  }): Array<{ id: string; points: Point[] }> {
    const { groupStartPoint, groupEndPoint, laneWidth, laneCount, angle, laneDividerWidth } = params
    const separators: Array<{ id: string; points: Point[] }> = []

    // 生成车道之间的分隔线
    for (let i = 1; i < laneCount; i++) {
      const offset = i * (laneWidth + laneDividerWidth) - laneDividerWidth / 2
      const separatorStart = this.calculateOffsetPoint({
        basePoint: groupStartPoint,
        offset: offset,
        angle: angle + Math.PI / 2,
      })
      const separatorEnd = this.calculateOffsetPoint({
        basePoint: groupEndPoint,
        offset: offset,
        angle: angle + Math.PI / 2,
      })

      separators.push({
        id: `separator_${i}`,
        points: [separatorStart, separatorEnd],
      })
    }

    return separators
  }

  /**
   * 计算道路起点坐标
   */
  private calculateRoadStartPoint(center: Point, centerRadius: number, angle: number): Point {
    return {
      x: center.x + Math.cos(angle) * centerRadius,
      y: center.y + Math.sin(angle) * centerRadius,
    }
  }

  /**
   * 计算道路终点坐标
   */
  private calculateRoadEndPoint(startPoint: Point, roadLength: number, angle: number): Point {
    return {
      x: startPoint.x + Math.cos(angle) * roadLength,
      y: startPoint.y + Math.sin(angle) * roadLength,
    }
  }

  /**
   * 计算车道组分隔线
   */
  private calculateGroupDivider(params: {
    roadStartPoint: Point
    roadEndPoint: Point
    dividerWidth: number
    angle: number
  }): { points: Point[] } {
    const { roadStartPoint, roadEndPoint, dividerWidth, angle } = params
    // 这里简化处理，实际应该根据车道组的布局来计算
    return {
      points: [roadStartPoint, roadEndPoint],
    }
  }

  /**
   * 计算偏移点
   */
  private calculateOffsetPoint(params: { basePoint: Point; offset: number; angle: number }): Point {
    const { basePoint, offset, angle } = params
    return {
      x: basePoint.x + Math.cos(angle) * offset,
      y: basePoint.y + Math.sin(angle) * offset,
    }
  }

  /**
   * 角度转换为方向名称
   */
  private angleToDirection(angle: number): Direction {
    const degrees = ((angle * 180) / Math.PI + 360) % 360
    if (degrees < 45 || degrees >= 315) return '东'
    if (degrees < 135) return '北'
    if (degrees < 225) return '西'
    return '南'
  }
}
