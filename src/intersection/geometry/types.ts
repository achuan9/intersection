/**
 * 基础几何类型定义
 *
 * 定义路口几何计算所需的基础类型
 */

// =========================
// 基础几何类型
// =========================

/** 2D坐标点 */
export interface Point {
  x: number
  y: number
}

/** 道路方向枚举 */
export type Direction = '东' | '北' | '西' | '南'

// =========================
// 参数接口
// =========================

/** 车道构造参数 */
export interface LaneParams {
  id: string
  index: number
  laneWidth: number
  laneLength: number
  startPoint: Point
  endPoint: Point
  angle: number
}

/** 车道组构造参数 */
export interface LaneGroupParams {
  id: string
  type: 'import' | 'export'
  lanes: any[] // 使用any避免循环依赖
  laneSeparators: Array<{
    id: string
    points: Point[]
  }>
  groupWidth: number
  groupLength: number
  startPoint: Point
  endPoint: Point
}

/** 道路构造参数 */
export interface RoadParams {
  id: string
  direction: Direction
  roadAngle: number
  importGroup: any // 使用any避免循环依赖
  exportGroup: any // 使用any避免循环依赖
  groupDivider: {
    points: Point[]
  }
  roadWidth: number
  roadLength: number
  startPoint: Point
  endPoint: Point
}

/** 分割线构造参数 */
export interface DividerParams {
  id: string
  startPoint: Point
  angle: number
  width: number
  length: number
}

/** 路口构造参数 */
export interface IntersectionParams {
  center: Point
  roads: any[] // 使用any避免循环依赖
  intersectionWidth: number
  intersectionLength: number
}

/** 路口几何生成器参数 */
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

/** 道路配置 */
export interface RoadConfig {
  /** 道路ID */
  id: string
  /** 道路方向 */
  direction: Direction
  /** 道路角度（弧度） */
  angle: number
  /** 道路长度（从中心点到道路终点的距离） */
  roadLength: number
  /** 道路宽度 */
  roadWidth: number
  /** 进口车道组配置 */
  importGroup: LaneGroupConfig
  /** 出口车道组配置 */
  exportGroup: LaneGroupConfig
}

/** 车道组配置 */
export interface LaneGroupConfig {
  /** 车道组ID */
  id: string
  /** 车道组类型 */
  type: 'import' | 'export'
  /** 车道数量 */
  laneCount: number
}
