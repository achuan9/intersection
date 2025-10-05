/**
 * 简化的 Canvas 渲染器
 *
 * 专门负责绘制路口几何图形的渲染引擎（简化版）
 */

import type { Point, IntersectionOutput } from './IntersectionGeometry'
import type { RenderConfig, RenderResult } from './RenderTypes'

export class SimpleCanvasRenderer {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private config: Partial<RenderConfig> = {}

  /**
   * 构造函数
   * @param canvas Canvas 元素或 Canvas 元素选择器
   * @param config 渲染配置
   */
  constructor(canvas: HTMLCanvasElement | string, config?: Partial<RenderConfig>) {
    this.initializeCanvas(canvas)
    this.updateConfig(config || {})
  }

  /**
   * 初始化Canvas
   */
  private initializeCanvas(canvas: HTMLCanvasElement | string): void {
    if (typeof canvas === 'string') {
      const element = document.getElementById(canvas) as HTMLCanvasElement
      if (!element) {
        throw new Error(`Canvas element with id "${canvas}" not found`)
      }
      this.canvas = element
    } else {
      this.canvas = canvas
    }

    this.ctx = this.canvas.getContext('2d')
    if (!this.ctx) {
      throw new Error('Could not get 2D rendering context')
    }
  }

  /**
   * 更新配置
   */
  public updateConfig(newConfig: Partial<RenderConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  /**
   * 绘制路口数据
   * @param data 路口几何数据
   * @returns 渲染结果
   */
  public render(data: IntersectionOutput): RenderResult {
    if (!this.ctx || !this.canvas) {
      throw new Error('Canvas or context not initialized')
    }

    // 计算缩放参数
    const scaleInfo = this.calculateScale(data)

    // 清空画布
    this.clearCanvas()

    // 应用坐标系变换
    this.applyTransform()

    // 按顺序绘制各个图层
    this.drawGrid(scaleInfo)
    this.drawCenter(data.geometry.center)
    this.drawRoadPoints(data)
    this.drawCrosswalks(data.geometry.crosswalks)
    this.drawStopLines(data.geometry.stopLines)

    // 保存渲染状态
    const result: RenderResult = {
      canvasConfig: {
        width: this.canvas.width,
        height: this.canvas.height,
        backgroundColor: '#fff',
        originType: 'center',
      },
      renderConfig: this.config as RenderConfig,
      scaleInfo,
      renderedData: data,
    }

    return result
  }

  /**
   * 计算缩放参数
   */
  private calculateScale(data: IntersectionOutput): RenderResult['scaleInfo'] {
    if (!this.canvas) {
      return {
        scale: 1,
        offsetX: 0,
        offsetY: 0,
        worldBounds: { minX: -50, maxX: 50, minY: -50, maxY: 50 },
      }
    }

    // 计算数据边界
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity

    // 从几何数据中计算边界
    data.geometry.roads.forEach((road) => {
      const points = [
        road.points.leftFarLeft,
        road.points.leftFarRight,
        road.points.leftNearLeft,
        road.points.leftNearRight,
        road.points.rightFarLeft,
        road.points.rightFarRight,
        road.points.rightNearLeft,
        road.points.rightNearRight,
      ]

      points.forEach((point) => {
        minX = Math.min(minX, point.x)
        maxX = Math.max(maxX, point.x)
        minY = Math.min(minY, point.y)
        maxY = Math.max(maxY, point.y)
      })
    })

    // 计算缩放因子以适应画布
    const padding = 50 // 边距
    const contentWidth = maxX - minX
    const contentHeight = maxY - minY

    const scaleX = (this.canvas.width - padding * 2) / contentWidth
    const scaleY = (this.canvas.height - padding * 2) / contentHeight
    const scale = Math.min(scaleX, scaleY, 1)

    // 计算偏移量（将内容居中）
    const scaledContentWidth = contentWidth * scale
    const scaledContentHeight = contentHeight * scale

    const offsetX = (this.canvas.width - scaledContentWidth) / 2 - minX * scale
    const offsetY = (this.canvas.height - scaledContentHeight) / 2 - minY * scale

    return {
      scale,
      offsetX,
      offsetY,
      worldBounds: { minX, maxX, minY, maxY },
    }
  }

  /**
   * 清空画布
   */
  private clearCanvas(): void {
    if (!this.ctx || !this.canvas) return

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.ctx.fillStyle = '#fff'
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
  }

  /**
   * 应用坐标系变换
   */
  private applyTransform(): void {
    if (!this.ctx || !this.canvas) return

    this.ctx.save()
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2)
    this.ctx.scale(1, 1)
    this.ctx.translate(0, 0)
  }

  /**
   * 绘制网格
   */
  private drawGrid(scaleInfo: RenderResult['scaleInfo']): void {
    if (!this.ctx) return

    const { worldBounds } = scaleInfo
    const spacing = 10

    this.ctx.strokeStyle = '#e0e0e0'
    this.ctx.lineWidth = 0.5

    // 绘制垂直网格线
    for (
      let x = Math.floor(worldBounds.minX / spacing) * spacing;
      x <= worldBounds.maxX;
      x += spacing
    ) {
      this.ctx.beginPath()
      this.ctx.moveTo(x, worldBounds.minY)
      this.ctx.lineTo(x, worldBounds.maxY)
      this.ctx.stroke()
    }

    // 绘制水平网格线
    for (
      let y = Math.floor(worldBounds.minY / spacing) * spacing;
      y <= worldBounds.maxY;
      y += spacing
    ) {
      this.ctx.beginPath()
      this.ctx.moveTo(worldBounds.minX, y)
      this.ctx.lineTo(worldBounds.maxX, y)
      this.ctx.stroke()
    }

    // 绘制坐标轴
    this.ctx.strokeStyle = '#999'
    this.ctx.lineWidth = 1

    // X轴
    this.ctx.beginPath()
    this.ctx.moveTo(worldBounds.minX, 0)
    this.ctx.lineTo(worldBounds.maxX, 0)
    this.ctx.stroke()

    // Y轴
    this.ctx.beginPath()
    this.ctx.moveTo(0, worldBounds.minY)
    this.ctx.lineTo(0, worldBounds.maxY)
    this.ctx.stroke()
  }

  /**
   * 绘制中心点
   */
  private drawCenter(center: Point): void {
    if (!this.ctx) return

    this.ctx.beginPath()
    this.ctx.arc(center.x, center.y, 8, 0, Math.PI * 2)
    this.ctx.fillStyle = '#e74c3c'
    this.ctx.fill()
    this.ctx.strokeStyle = '#c0392b'
    this.ctx.lineWidth = 2
    this.ctx.stroke()
  }

  /**
   * 绘制道路关键点
   */
  private drawRoadPoints(data: IntersectionOutput): void {
    if (!this.ctx) return

    data.geometry.roads.forEach((road) => {
      // 进口道点（橙色）
      this.drawPoint(road.points.leftFarLeft, '#e67e22', 5)
      this.drawPoint(road.points.leftFarRight, '#e67e22', 5)
      this.drawPoint(road.points.leftNearLeft, '#e67e22', 5)
      this.drawPoint(road.points.leftNearRight, '#e67e22', 5)

      // 出口道点（绿色）
      this.drawPoint(road.points.rightFarLeft, '#2ecc71', 5)
      this.drawPoint(road.points.rightFarRight, '#2ecc71', 5)
      this.drawPoint(road.points.rightNearLeft, '#2ecc71', 5)
      this.drawPoint(road.points.rightNearRight, '#2ecc71', 5)
    })
  }

  /**
   * 绘制单个点位
   */
  private drawPoint(point: Point, color: string, radius: number): void {
    if (!this.ctx) return

    this.ctx.beginPath()
    this.ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
    this.ctx.fillStyle = color
    this.ctx.fill()
    this.ctx.strokeStyle = '#fff'
    this.ctx.lineWidth = 1
    this.ctx.stroke()
  }

  /**
   * 绘制人行横道
   */
  private drawCrosswalks(crosswalks: any[]): void {
    if (!this.ctx) return

    crosswalks.forEach((crosswalk) => {
      crosswalk.vertices.forEach((vertex: Point) => {
        this.ctx!.beginPath()
        this.ctx!.arc(vertex.x, vertex.y, 3, 0, Math.PI * 2)
        this.ctx!.fillStyle = '#7f8c8d'
        this.ctx!.fill()
      })
    })
  }

  /**
   * 绘制停止线
   */
  private drawStopLines(stopLines: any[]): void {
    if (!this.ctx) return

    stopLines.forEach((stopLine) => {
      // 绘制停止线段
      this.ctx!.beginPath()
      this.ctx!.moveTo(stopLine.line.start.x, stopLine.line.start.y)
      this.ctx!.lineTo(stopLine.line.end.x, stopLine.line.end.y)
      this.ctx!.strokeStyle = '#e74c3c'
      this.ctx!.lineWidth = 2
      this.ctx!.stroke()

      // 绘制端点
      this.drawPoint(stopLine.line.start, '#e74c3c', 5)
      this.drawPoint(stopLine.line.end, '#e74c3c', 5)
    })
  }

  /**
   * 导出画布为图片
   */
  public exportAsImage(format: 'png' | 'jpeg' = 'png', quality?: number): string {
    if (!this.canvas) {
      throw new Error('Canvas not initialized')
    }
    return this.canvas.toDataURL(`image/${format}`, quality)
  }

  /**
   * 销毁渲染器
   */
  public destroy(): void {
    this.ctx?.restore()
    this.ctx = null
    this.canvas = null
  }
}
