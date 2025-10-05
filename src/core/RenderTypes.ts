/**
 * 绘制层类型定义
 *
 * 定义绘制相关的接口和类型，用于抽离绘制逻辑
 */

import type { PixelPoint, IntersectionOutput } from './IntersectionGeometry'

// =========================
// 绘制层基础类型
// =========================

/** 画布配置 */
export interface CanvasConfig {
  /** 画布宽度 */
  width: number
  /** 画布高度 */
  height: number
  /** 背景颜色 */
  backgroundColor?: string
  /** 坐标原点类型 */
  originType: 'center' | 'top-left' | 'bottom-left'
}

/** 缩放配置 */
export interface ScaleConfig {
  /** 缩放因子 */
  scale: number
  /** 水平偏移 */
  offsetX?: number
  /** 垂直偏移 */
  offsetY?: number
  /** 是否自适应缩放 */
}

/** 绘制样式 */
export interface DrawStyle {
  /** 填充色 */
  fillColor?: string
  /** 边框色 */
  strokeColor?: string
  /** 边框宽度 */
  strokeWidth?: number
  /** 透明度 */
  opacity?: number
  /** 字体大小 */
  fontSize?: number
}

/** 颜色主题 */
export interface ColorTheme {
  /** 路口中心点颜色 */
  center: DrawStyle
  /** 进口道颜色（绿色系） */
  importLane: DrawStyle
  /** 出口道颜色（橙色系） */
  exportLane: DrawStyle
  /** 道路关键点颜色 */
  roadPoints: {
    import: DrawStyle
    export: DrawStyle
  }

  /** 人行横道颜色 */
  crosswalk: DrawStyle
  /** 停止线颜色 */
  stopLine: DrawStyle
  /** 网格颜色 */
  grid: DrawStyle
  /** 坐标标签颜色 */
  coordinateLabel: DrawStyle
}

/** 网格配置 */
export interface GridConfig {
  /** 是否显示网格 */
  visible: boolean
  /** 网格间距（米） */
  spacing: number
  /** 主轴颜色 */
  axisColor?: string
  /** 网格线颜色 */
  gridColor?: string
  /** 是否显示坐标标签 */
  showLabels?: boolean
}

/** 标签配置 */
export interface LabelConfig {
  /** 是否显示标签 */
  visible: boolean
  /** 是否显示坐标 */
  showCoordinates?: boolean
  /** 字体大小 */
  fontSize?: number
  /** 字体颜色 */
  color?: string
  /** 字体族 */
  fontFamily?: string
}

// =========================
// 绘制控制类型
// =========================

/** 图层可见性控制 */
export interface LayerVisibility {
  /** 显示中心点 */
  center: boolean
  /** 显示道路关键点 */
  roadPoints: boolean
  /** 显示道路关键点子图层 */
  roadSubLayers: {
    /** 进口道点（左侧） */
    importPoints: boolean
    /** 出口道点（右侧） */
    exportPoints: boolean
  }
  /** 显示车道矩形 */
  laneRectangles: boolean
  /** 显示人行横道 */
  crosswalks: boolean
  /** 显示停止线 */
  stopLines: boolean
  /** 显示网格 */
  grid: boolean
  /** 显示坐标标签 */
  labels: boolean
}

// =========================
// 绘制事件类型
// =========================

/** 绘制前的钩子函数 */
export type PreDrawHandler = (ctx: CanvasRenderingContext2D, config: RenderConfig) => void

/** 绘制后的钩子函数 */
export type PostDrawHandler = (ctx: CanvasRenderingContext2D, config: RenderConfig) => void

/** 点击事件处理 */
export type ClickHandler = (point: PixelPoint, event: MouseEvent, renderedData: any) => void

// =========================
// 渲染配置
// =========================

/** 完整渲染配置 */
export interface RenderConfig {
  /** 画布配置 */
  canvas: CanvasConfig
  /** 缩放配置 */
  scale: ScaleConfig
  /** 颜色主题 */
  colors: ColorTheme
  /** 网格配置 */
  grid: GridConfig
  /** 标签配置 */
  labels: LabelConfig
  /** 图层可见性 */
  visibility: LayerVisibility
  /** 绘制事件钩子 */
  hooks?: {
    preDraw?: PreDrawHandler
    postDraw?: PostDrawHandler
    onClick?: ClickHandler
  }
}

// =========================
// 绘制结果类型
// =========================

/** 渲染后返回的数据 */
export interface RenderResult {
  /** 画布配置 */
  canvasConfig: CanvasConfig
  /** 渲染配置 */
  renderConfig: RenderConfig
  /** 缩放信息 */
  scaleInfo: {
    scale: number
    offsetX: number
    offsetY: number
    worldBounds: {
      minX: number
      maxX: number
      minY: number
      maxY: number
    }
  }
  /** 当前渲染的数据快照 */
  renderedData: IntersectionOutput | null
}

// =========================
// 默认配置
// =========================

/** 默认颜色主题 */
export const defaultColorTheme: ColorTheme = {
  center: {
    fillColor: '#e74c3c',
    strokeColor: '#c0392b',
    strokeWidth: 2,
  },
  importLane: {
    fillColor: 'rgba(46, 204, 113, 0.3)',
    strokeColor: '#2ecc71',
    strokeWidth: 1,
  },
  exportLane: {
    fillColor: 'rgba(230, 126, 34, 0.3)',
    strokeColor: '#e67e22',
    strokeWidth: 1,
  },
  roadPoints: {
    import: {
      fillColor: '#e67e22',
      strokeColor: '#fff',
      strokeWidth: 1,
    },
    export: {
      fillColor: '#2ecc71',
      strokeColor: '#fff',
      strokeWidth: 1,
    },
  },
  crosswalk: {
    fillColor: '#7f8c8d',
    strokeColor: '#95a5a6',
    strokeWidth: 1,
  },
  stopLine: {
    fillColor: '#e74c3c',
    strokeColor: '#c0392b',
    strokeWidth: 2,
  },
  grid: {
    strokeColor: '#e0e0e0',
    strokeWidth: 0.5,
  },
  coordinateLabel: {
    fillColor: '#333',
    fontSize: 10,
  } as DrawStyle,
}

/** 默认渲染配置 */
export const defaultRenderConfig: RenderConfig = {
  canvas: {
    width: 800,
    height: 600,
    backgroundColor: '#fff',
    originType: 'center',
  },
  scale: {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  },
  colors: defaultColorTheme,
  grid: {
    visible: true,
    spacing: 10,
    axisColor: '#999',
    gridColor: '#e0e0e0',
    showLabels: true,
  },
  labels: {
    visible: true,
    showCoordinates: false,
    fontSize: 10,
    color: '#333',
    fontFamily: 'Arial',
  },
  visibility: {
    center: true,
    roadPoints: true,
    roadSubLayers: {
      importPoints: true,
      exportPoints: true,
    },
    laneRectangles: true,
    crosswalks: true,
    stopLines: true,
    grid: true,
    labels: true,
  },
}

// ========================= utility 类型
// =========================

/** 绘制坐标（已经缩放和偏移过的坐标） */
export type RenderPoint = PixelPoint

/** 绘制矩形 */
export interface RenderRect {
  x: number
  y: number
  width: number
  height: number
}

/** 绘制圆形 */
export interface RenderCircle {
  x: number
  y: number
  radius: number
}

/** 绘制线段 */
export interface RenderLine {
  startX: number
  startY: number
  endX: number
  endY: number
}
