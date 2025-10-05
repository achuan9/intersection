/**
 * 简化的渲染管理器
 *
 * 集成路口几何算法和Canvas渲染器的简化管理器
 */

import {
  IntersectionGeometry,
  type IntersectionParams,
  type IntersectionOutput,
} from './IntersectionGeometry'
import { SimpleCanvasRenderer } from './SimpleCanvasRenderer'
import type { RenderConfig } from './RenderTypes'

export class SimpleRenderManager {
  private geometry: IntersectionGeometry
  private renderer: SimpleCanvasRenderer | null = null
  private lastOutput: IntersectionOutput | null = null

  /**
   * 构造函数
   * @param canvas Canvas元素或选择器
   * @param initialConfig 初始渲染配置
   */
  constructor(canvas: HTMLCanvasElement | string, initialConfig?: Partial<RenderConfig>) {
    this.geometry = new IntersectionGeometry()

    try {
      this.renderer = new SimpleCanvasRenderer(canvas, initialConfig)
    } catch (error) {
      console.warn('Renderer initialization failed:', error)
    }
  }

  /**
   * 生成并渲染路口数据
   * @param params 路口参数
   * @param renderConfig 渲染配置（可选，覆盖默认配置）
   */
  public generateAndRender(params: IntersectionParams, renderConfig?: Partial<RenderConfig>): void {
    // 生成几何数据
    this.lastOutput = this.geometry.generate(params)

    // 更新渲染器配置
    if (renderConfig && this.renderer) {
      this.renderer.updateConfig(renderConfig)
    }

    // 渲染几何数据
    if (!this.renderer) {
      throw new Error('Renderer not initialized')
    }

    this.renderer.render(this.lastOutput)
  }

  /**
   * 只生成几何数据（不渲染）
   * @param params 路口参数
   * @returns 几何输出数据
   */
  public generateOnly(params: IntersectionParams): IntersectionOutput {
    this.lastOutput = this.geometry.generate(params)
    return this.lastOutput
  }

  /**
   * 调整画布大小
   * @param width 新的宽度
   * @param height 新的高度


   */
  public resize(_width?: number, _height?: number): void {
    if (this.renderer && this.lastOutput) {
      // 重新渲染以适应新尺寸
      this.renderer.render(this.lastOutput)
    }
  }

  /**
   * 导出当前画布为图片
   * @param format 图片格式
   * @param quality 图片质量（仅JPEG有效）
   * @returns Base64图片数据
   */
  public exportImage(format: 'png' | 'jpeg' = 'png', quality?: number): string {
    if (!this.renderer) {
      throw new Error('Renderer not initialized')
    }
    return this.renderer.exportAsImage(format, quality)
  }

  /**
   * 获取几何算法实例
   */
  public getGeometry(): IntersectionGeometry {
    return this.geometry
  }

  /**
   * 获取渲染器实例
   */
  public getRenderer(): SimpleCanvasRenderer | null {
    return this.renderer
  }

  /**
   * 获取最后一次生成的几何数据
   */
  public getLastOutput(): IntersectionOutput | null {
    return this.lastOutput
  }

  /**
   * 销毁管理器
   */
  public destroy(): void {
    this.renderer?.destroy()
    this.renderer = null
    this.lastOutput = null
  }

  /**
   * 检查是否已初始化
   */
  public isInitialized(): boolean {
    return this.renderer !== null
  }

  /**
   * 获取当前状态摘要
   */
  public getStatus(): {
    initialized: boolean
    hasData: boolean
    center?: { x: number; y: number }
    pixelScale?: number
  } {
    const status: ReturnType<SimpleRenderManager['getStatus']> = {
      initialized: this.isInitialized(),
      hasData: this.lastOutput !== null,
    }

    if (this.lastOutput) {
      status.center = this.lastOutput.geometry.center
      status.pixelScale = this.lastOutput.metadata.pixelScale
    }

    return status
  }
}
