/**
 * 路口几何计算核心算法类
 * 基于逻辑参数生成几何坐标，支持双单位（米/像素）
 */

// =========================
// 类型定义
// =========================

/** 2D坐标点 */
export interface Point {
  x: number
  y: number
}

/** 像素坐标点（整数） */
export interface PixelPoint {
  x: number
  y: number
}

/** 道路方向枚举 */
export type Direction = '东' | '北' | '西' | '南'

/** 路口配置参数 */
export interface IntersectionConfig {
  /** 像素比例：1米 = ?像素（默认10像素/米） */
  pixelScale: number
  /** 内部单位类型（固定为米） */
  unitType: 'meter'
}

/** 道路8个关键点位 */
export interface RoadPoints {
  /** 进口道4个端点（左侧） */
  leftFarLeft: Point
  leftFarRight: Point
  leftNearLeft: Point
  leftNearRight: Point
  /** 出口道4个端点（右侧） */
  rightFarLeft: Point
  rightFarRight: Point
  rightNearLeft: Point
  rightNearRight: Point
  /** 保持向后兼容 - 道路中心线 */
  centerLine: Point
}

/** 道路对象 */
export interface Road {
  /** 道路唯一标识 */
  id: string
  /** 道路角度（弧度） */
  angle: number
  /** 道路方向（东、北、西、南） */
  direction: Direction
  /** 车道数量 */
  laneCount: number
  /** 车道宽度（米） */
  laneWidth: number
  /** 道路总宽度（米） */
  totalWidth: number
  /** 道路8个关键点位 */
  points: RoadPoints
  /** 保持向后兼容 - 中心线 */
  centerLine: {
    start: Point
    end: Point
  }
}

/** 车道对象 */
export interface Lane {
  /** 车道唯一标识 */
  id: string
  /** 车道索引 */
  index: number
  /** 车道类型 */
  type: string
  /** 中心线 */
  centerLine: {
    start: Point
    end: Point
  }
  /** 车道边界 */
  boundaries: {
    left: {
      start: Point
      end: Point
    }
    right: {
      start: Point
      end: Point
    }
  }
}

/** 人行横道对象 */
export interface Crosswalk {
  /** 人行横道唯一标识 */
  id: string
  /** 四个顶点 */
  vertices: Point[]
}

/** 停止线对象 */
export interface StopLine {
  /** 停止线唯一标识 */
  id: string
  /** 线段起点和终点 */
  line: {
    start: Point
    end: Point
  }
}

/** 元数据 */
export interface Metadata {
  /** 像素比例 */
  pixelScale: number
  /** 单位类型 */
  unitType: string
  /** 坐标系统 */
  coordinateSystem: string
  /** 生成时间 */
  generatedAt: string
}

/** 完整的接口输出数据 */
export interface IntersectionOutput {
  /** 元数据 */
  metadata: Metadata
  /** 几何数据（米单位） */
  geometry: {
    center: Point
    roads: Road[]
    lanes: Lane[]
    crosswalks: Crosswalk[]
    stopLines: StopLine[]
  }
  /** 像素坐标数据 */
  pixels: {
    center: PixelPoint
    roads: Array<{
      id: string
      direction: Direction
      points: {
        leftFarLeft: PixelPoint
        leftFarRight: PixelPoint
        leftNearLeft: PixelPoint
        leftNearRight: PixelPoint
        rightFarLeft: PixelPoint
        rightFarRight: PixelPoint
        rightNearLeft: PixelPoint
        rightNearRight: PixelPoint
        centerLine: PixelPoint
      }
    }>
    lanes: Lane[]
    crosswalks: Crosswalk[]
    stopLines: StopLine[]
  }
}

/** 路口几何计算参数 */
export interface IntersectionParams {
  /** 道路数量 */
  roadCount: number
  /** 车道宽度（米） */
  laneWidth: number
  /** 道路长度（米） */
  roadLength: number
  /** 路口半径（米） */
  intersectionRadius: number
  /** 分割线宽度（米） */
  dividerWidth: number
  /** 像素比例（像素/米） */
  pixelScale: number
}

// =========================
// 核心算法类
// =========================

export class IntersectionGeometry {
  /** 路口中心点 */
  private center: Point = { x: 0, y: 0 }

  /** 道路列表 */
  private roads: Road[] = []

  /** 车道列表 */
  private lanes: Lane[] = []

  /** 人行横道列表 */
  private crosswalks: Crosswalk[] = []

  /** 停止线列表 */
  private stopLines: StopLine[] = []

  /** 配置参数 */
  private config: IntersectionConfig = {
    pixelScale: 10,
    unitType: 'meter',
  }

  /**
   * 根据逻辑参数生成路口几何数据
   * @param params 路口几何计算参数
   * @returns 完整的几何输出数据
   */
  public generate(params: IntersectionParams): IntersectionOutput {
    this._reset()

    // 更新像素比例配置
    this.config.pixelScale = params.pixelScale

    // 1. 生成道路几何结构
    this._generateRoads(params.roadCount, params.roadLength, params.laneWidth, params.dividerWidth)

    // 2. 为每条道路生成车道
    this._generateLanes(params.laneWidth, params.roadLength)

    // 3. 生成人行横道
    this._generateCrosswalks(params.intersectionRadius)

    // 4. 生成停止线
    this._generateStopLines(params.roadLength * 0.1) // 停止线距离路口中心10%道路长度

    return this._getOutput()
  }

  /**
   * 生成道路几何结构（每个方向8个点位）
   */
  private _generateRoads(
    roadCount: number,
    roadLength: number,
    laneWidth: number,
    dividerWidth: number,
  ): void {
    const angleStep = (2 * Math.PI) / roadCount
    const laneCount = 3 // 每条道路3条车道
    const totalRoadWidth = laneCount * laneWidth

    for (let i = 0; i < roadCount; i++) {
      const angle = i * angleStep
      const roadId = `road_${i}`

      // 计算道路方向向量
      const roadDirX = Math.cos(angle)
      const roadDirY = Math.sin(angle)

      // 计算道路垂直向量（法向量）
      const perpX = -roadDirY
      const perpY = roadDirX

      // 计算道路的8个关键点位
      const roadPoints = this._calculateRoadPoints(
        this.center,
        roadLength,
        totalRoadWidth,
        roadDirX,
        roadDirY,
        perpX,
        perpY,
        laneWidth,
        dividerWidth,
      )

      this.roads.push({
        id: roadId,
        angle: angle,
        direction: this._angleToDirection(angle),
        laneCount: laneCount,
        laneWidth: laneWidth,
        totalWidth: totalRoadWidth,
        points: roadPoints,
        // 保持向后兼容
        centerLine: {
          start: { x: this.center.x, y: this.center.y },
          end: roadPoints.centerLine,
        },
      })
    }
  }

  /**
   * 计算双向道路的8个关键点位（中线左右对称分布）
   */
  private _calculateRoadPoints(
    center: Point,
    roadLength: number,
    _roadWidth: number,
    roadDirX: number,
    roadDirY: number,
    perpX: number,
    perpY: number,
    laneWidth: number,
    dividerWidth: number,
  ): RoadPoints {
    // 计算车道布局
    const importLaneCount = 3 // 进口道3条车道
    const exportLaneCount = 3 // 出口道3条车道

    // 计算各部分的宽度
    const importWidth = laneWidth * importLaneCount
    const exportWidth = laneWidth * exportLaneCount

    // 计算分割点距离路口中心
    const divisionDistance = roadLength * 0.3

    // 中线左右对称计算
    const halfImportWidth = importWidth / 2
    const halfExportWidth = exportWidth / 2
    const halfDividerWidth = dividerWidth / 2

    // 进口道中心位置（中线左侧）
    const importCenterOffset = -halfDividerWidth - halfImportWidth
    // 出口道中心位置（中线右侧）
    const exportCenterOffset = halfDividerWidth + halfExportWidth

    // 进口道4个端点（左侧）- 基于进口道中心偏移
    const leftFarLeft: Point = {
      x: center.x + roadDirX * roadLength + perpX * (importCenterOffset + importWidth),
      y: center.y + roadDirY * roadLength + perpY * (importCenterOffset + importWidth),
    }
    const leftFarRight: Point = {
      x: center.x + roadDirX * roadLength + perpX * importCenterOffset,
      y: center.y + roadDirY * roadLength + perpY * importCenterOffset,
    }
    const leftNearLeft: Point = {
      x: center.x + roadDirX * divisionDistance + perpX * (importCenterOffset + importWidth),
      y: center.y + roadDirY * divisionDistance + perpY * (importCenterOffset + importWidth),
    }
    const leftNearRight: Point = {
      x: center.x + roadDirX * divisionDistance + perpX * importCenterOffset,
      y: center.y + roadDirY * divisionDistance + perpY * importCenterOffset,
    }

    // 出口道4个端点（右侧）- 基于出口道中心偏移
    const rightFarLeft: Point = {
      x: center.x + roadDirX * roadLength + perpX * exportCenterOffset,
      y: center.y + roadDirY * roadLength + perpY * exportCenterOffset,
    }
    const rightFarRight: Point = {
      x: center.x + roadDirX * roadLength + perpX * (exportCenterOffset - exportWidth),
      y: center.y + roadDirY * roadLength + perpY * (exportCenterOffset - exportWidth),
    }
    const rightNearLeft: Point = {
      x: center.x + roadDirX * divisionDistance + perpX * exportCenterOffset,
      y: center.y + roadDirY * divisionDistance + perpY * exportCenterOffset,
    }
    const rightNearRight: Point = {
      x: center.x + roadDirX * divisionDistance + perpX * (exportCenterOffset - exportWidth),
      y: center.y + roadDirY * divisionDistance + perpY * (exportCenterOffset - exportWidth),
    }

    return {
      // 进口道4个端点（左侧）
      leftFarLeft,
      leftFarRight,
      leftNearLeft,
      leftNearRight,
      // 出口道4个端点（右侧）
      rightFarLeft,
      rightFarRight,
      rightNearLeft,
      rightNearRight,
      // 保持向后兼容
      centerLine: {
        x: center.x + roadDirX * roadLength,
        y: center.y + roadDirY * roadLength,
      },
    }
  }

  /**
   * 角度转换为方向名称
   */
  private _angleToDirection(angle: number): Direction {
    const degrees = ((angle * 180) / Math.PI + 360) % 360
    if (degrees < 45 || degrees >= 315) return '东'
    if (degrees < 135) return '北'
    if (degrees < 225) return '西'
    return '南'
  }

  /**
   * 为每条道路生成车道（移除车道分割线功能）
   */
  private _generateLanes(_laneWidth: number, _roadLength: number): void {
    // 暂时保留空函数，车道分割线功能已移除
  }

  /**
   * 生成人行横道
   */
  private _generateCrosswalks(intersectionRadius: number): void {
    // 在每条道路的入口处生成人行横道
    this.roads.forEach((road) => {
      const angle = road.angle
      const crosswalkDistance = intersectionRadius * 1.2

      // 计算人行横道中心点（从路口中心沿道路方向偏移）
      const centerX = this.center.x + Math.cos(angle) * crosswalkDistance
      const centerY = this.center.y + Math.sin(angle) * crosswalkDistance

      // 计算人行横道方向（与道路垂直）
      const perpendicularAngle = angle + Math.PI / 2

      // 人行横道宽度和长度
      const width = intersectionRadius * 0.6
      const length = intersectionRadius * 2.5

      // 计算四个顶点
      const cosPerp = Math.cos(perpendicularAngle)
      const sinPerp = Math.sin(perpendicularAngle)

      this.crosswalks.push({
        id: `crosswalk_${road.id}`,
        vertices: [
          {
            // 左上
            x: centerX - (cosPerp * length) / 2 + (Math.cos(angle) * width) / 2,
            y: centerY - (sinPerp * length) / 2 + (Math.sin(angle) * width) / 2,
          },
          {
            // 右上
            x: centerX + (cosPerp * length) / 2 + (Math.cos(angle) * width) / 2,
            y: centerY + (sinPerp * length) / 2 + (Math.sin(angle) * width) / 2,
          },
          {
            // 右下
            x: centerX + (cosPerp * length) / 2 - (Math.cos(angle) * width) / 2,
            y: centerY + (sinPerp * length) / 2 - (Math.sin(angle) * width) / 2,
          },
          {
            // 左下
            x: centerX - (cosPerp * length) / 2 - (Math.cos(angle) * width) / 2,
            y: centerY - (sinPerp * length) / 2 - (Math.sin(angle) * width) / 2,
          },
        ],
      })
    })
  }

  /**
   * 生成停止线
   */
  private _generateStopLines(distanceFromCenter: number): void {
    this.roads.forEach((road) => {
      const angle = road.angle

      // 计算停止线中心点
      const centerX = this.center.x + Math.cos(angle) * distanceFromCenter
      const centerY = this.center.y + Math.sin(angle) * distanceFromCenter

      // 计算停止线方向（与道路垂直）
      const perpendicularAngle = angle + Math.PI / 2

      // 停止线长度（基于路口半径）
      let length = 20 // 默认长度
      if (this.crosswalks.length > 0) {
        const firstCrosswalk = this.crosswalks[0]
        if (firstCrosswalk && firstCrosswalk.vertices.length > 1) {
          const v1 = firstCrosswalk.vertices[1]
          const v0 = firstCrosswalk.vertices[0]
          if (v1 && v0) {
            length = v1.x - v0.x
          }
        }
      }

      this.stopLines.push({
        id: `stopline_${road.id}`,
        line: {
          start: {
            x: centerX - (Math.cos(perpendicularAngle) * length) / 2,
            y: centerY - (Math.sin(perpendicularAngle) * length) / 2,
          },
          end: {
            x: centerX + (Math.cos(perpendicularAngle) * length) / 2,
            y: centerY + (Math.sin(perpendicularAngle) * length) / 2,
          },
        },
      })
    })
  }

  /**
   * 重置状态
   */
  private _reset(): void {
    this.roads = []
    this.lanes = []
    this.crosswalks = []
    this.stopLines = []
  }

  /**
   *等取输出数据
   */
  private _getOutput(): IntersectionOutput {
    const pixelScale = this.config.pixelScale

    return {
      // 元数据
      metadata: {
        pixelScale: pixelScale,
        unitType: 'meter',
        coordinateSystem: 'cartesian',
        generatedAt: new Date().toISOString(),
      },

      // 几何数据（米单位）
      geometry: {
        center: this._roundCoordinates(this.center),
        roads: this.roads.map((road) => ({
          ...road,
          points: {
            leftFarLeft: this._roundCoordinates(road.points.leftFarLeft),
            leftFarRight: this._roundCoordinates(road.points.leftFarRight),
            leftNearLeft: this._roundCoordinates(road.points.leftNearLeft),
            leftNearRight: this._roundCoordinates(road.points.leftNearRight),
            rightFarLeft: this._roundCoordinates(road.points.rightFarLeft),
            rightFarRight: this._roundCoordinates(road.points.rightFarRight),
            rightNearLeft: this._roundCoordinates(road.points.rightNearLeft),
            rightNearRight: this._roundCoordinates(road.points.rightNearRight),
            centerLine: this._roundCoordinates(road.points.centerLine),
          },
          // 保持向后兼容
          centerLine: {
            start: this._roundCoordinates(this.center),
            end: this._roundCoordinates(road.points.centerLine),
          },
        })),
        lanes: this.lanes.map((lane) => ({
          ...lane,
          centerLine: {
            start: this._roundCoordinates(lane.centerLine.start),
            end: this._roundCoordinates(lane.centerLine.end),
          },
          boundaries: {
            left: {
              start: this._roundCoordinates(lane.boundaries.left.start),
              end: this._roundCoordinates(lane.boundaries.left.end),
            },
            right: {
              start: this._roundCoordinates(lane.boundaries.right.start),
              end: this._roundCoordinates(lane.boundaries.right.end),
            },
          },
        })),
        crosswalks: this.crosswalks.map((crosswalk) => ({
          ...crosswalk,
          vertices: crosswalk.vertices.map((vertex) => this._roundCoordinates(vertex)),
        })),
        stopLines: this.stopLines.map((stopLine) => ({
          ...stopLine,
          line: {
            start: this._roundCoordinates(stopLine.line.start),
            end: this._roundCoordinates(stopLine.line.end),
          },
        })),
      },

      // 像素坐标数据
      pixels: {
        center: this.toPixels(this._roundCoordinates(this.center)),
        roads: this.roads.map((road) => ({
          id: road.id,
          direction: road.direction,
          points: {
            leftFarLeft: this.toPixels(this._roundCoordinates(road.points.leftFarLeft)),
            leftFarRight: this.toPixels(this._roundCoordinates(road.points.leftFarRight)),
            leftNearLeft: this.toPixels(this._roundCoordinates(road.points.leftNearLeft)),
            leftNearRight: this.toPixels(this._roundCoordinates(road.points.leftNearRight)),
            rightFarLeft: this.toPixels(this._roundCoordinates(road.points.rightFarLeft)),
            rightFarRight: this.toPixels(this._roundCoordinates(road.points.rightFarRight)),
            rightNearLeft: this.toPixels(this._roundCoordinates(road.points.rightNearLeft)),
            rightNearRight: this.toPixels(this._roundCoordinates(road.points.rightNearRight)),
            centerLine: this.toPixels(this._roundCoordinates(road.points.centerLine)),
          },
        })),
        lanes: this.lanes.map((lane) => ({
          ...lane,
          centerLine: {
            start: this.toPixels(this._roundCoordinates(lane.centerLine.start)),
            end: this.toPixels(this._roundCoordinates(lane.centerLine.end)),
          },
          boundaries: {
            left: {
              start: this.toPixels(this._roundCoordinates(lane.boundaries.left.start)),
              end: this.toPixels(this._roundCoordinates(lane.boundaries.left.end)),
            },
            right: {
              start: this.toPixels(this._roundCoordinates(lane.boundaries.right.start)),
              end: this.toPixels(this._roundCoordinates(lane.boundaries.right.end)),
            },
          },
        })),
        crosswalks: this.crosswalks.map((crosswalk) => ({
          ...crosswalk,
          vertices: crosswalk.vertices.map((vertex) =>
            this.toPixels(this._roundCoordinates(vertex)),
          ),
        })),
        stopLines: this.stopLines.map((stopLine) => ({
          ...stopLine,
          line: {
            start: this.toPixels(this._roundCoordinates(stopLine.line.start)),
            end: this.toPixels(this._roundCoordinates(stopLine.line.end)),
          },
        })),
      },
    }
  }

  /**
   * 坐标精度控制：最多保留2位小数
   */
  private _roundCoordinates(point: Point): Point {
    if (!point || typeof point.x !== 'number' || typeof point.y !== 'number') {
      console.warn('Invalid point passed to _roundCoordinates:', point)
      return { x: 0, y: 0 }
    }
    return {
      x: Math.round(point.x * 100) / 100,
      y: Math.round(point.y * 100) / 100,
    }
  }

  /**
   * 单位转换：米转像素
   */
  public toPixels(pointInMeters: Point): PixelPoint {
    if (
      !pointInMeters ||
      typeof pointInMeters.x !== 'number' ||
      typeof pointInMeters.y !== 'number'
    ) {
      console.warn('Invalid point passed to toPixels:', pointInMeters)
      return { x: 0, y: 0 }
    }
    return {
      x: Math.round(pointInMeters.x * this.config.pixelScale),
      y: Math.round(pointInMeters.y * this.config.pixelScale),
    }
  }

  /**
   * 单位转换：像素转米
   */
  public toMeters(pointInPixels: PixelPoint): Point {
    if (
      !pointInPixels ||
      typeof pointInPixels.x !== 'number' ||
      typeof pointInPixels.y !== 'number'
    ) {
      console.warn('Invalid point passed to toMeters:', pointInPixels)
      return { x: 0, y: 0 }
    }
    return {
      x: pointInPixels.x / this.config.pixelScale,
      y: pointInPixels.y / this.config.pixelScale,
    }
  }

  /**
   * 获取当前像素比例
   */
  public getPixelScale(): number {
    return this.config.pixelScale
  }

  /**
   * 设置像素比例
   */
  public setPixelScale(scale: number): void {
    this.config.pixelScale = scale
  }
}
