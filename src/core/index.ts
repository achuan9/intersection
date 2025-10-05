/**
 * Intersection Geometry Algorithm Library
 *
 * Core Typescript library for generating intersection geometry coordinates
 * based on logical parameters. Supports dual-unit system (meters/pixels).
 */

// 导出所有主要类型和接口
export type {
  Point,
  PixelPoint,
  Direction,
  IntersectionConfig,
  RoadPoints,
  Road,
  Lane,
  Crosswalk,
  StopLine,
  Metadata,
  IntersectionOutput,
  IntersectionParams,
} from './IntersectionGeometry'

// 导出核心算法类
export { IntersectionGeometry } from './IntersectionGeometry'

// 导出绘制层相关（简化版本）
export { SimpleCanvasRenderer as CanvasRenderer } from './SimpleCanvasRenderer'
export { SimpleRenderManager as RenderManager } from './SimpleRenderManager'

// 导出简化绘制层类型
export type { RenderConfig } from './RenderTypes'

// 导入用于默认导出
import { IntersectionGeometry as CoreGeometry } from './IntersectionGeometry'

// 默认导出核心类（为了向后兼容）
export default CoreGeometry
