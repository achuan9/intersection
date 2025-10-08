/**
 * SVG渲染器
 *
 * 负责将几何对象渲染为SVG元素
 */

import { BoundaryGeometry } from '../geometry/BoundaryGeometry'
import { IntersectionGeometry } from '../geometry/IntersectionGeometry'
import { LaneGeometry } from '../geometry/LaneGeometry'
import { PointGeometry } from '../geometry/PointGeometry'

import { BaseRenderer, IntersectionStyles, RendererConfig } from './BaseRenderer'
import { IntersectionModel } from './IntersectionModel'

export class SVGRenderer extends BaseRenderer {
  private svgStrArr: string[] = []

  constructor(model: IntersectionModel, config: RendererConfig) {
    super(model, config)
    // 先改变一下画布的中心点
    this.svgStrArr.push(`<g transform="translate(${config.width / 2}, ${config.height / 2})">`)
    // 构造函数完成后，执行渲染
    this.doRender(this.intersectionGeometry)
    console.log(this.intersectionGeometry)
  }

  get svgStr(): string {
    return this.svgStrArr.join('')
  }

  pointsToPathData(points: PointGeometry[], isClose: boolean = true): string {
    if (points.length === 0) return ''
    let path = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`
    }
    if (isClose) {
      path += ' Z' // 闭合路径
    }

    return path
  }

  protected renderCenter(intersection: IntersectionGeometry, styles: IntersectionStyles['center']) {
    this.svgStrArr.push(
      `<circle cx="${intersection.center.x}" cy="${intersection.center.y}" r="${intersection.centerRadius}" fill="${styles.fill}" stroke="${styles.stroke}" stroke-width="${styles.strokeWidth}" />`
    )
  }
  protected renderRoadDivider(
    dividerBoundary: BoundaryGeometry,
    styles: IntersectionStyles['road']['dividerBoundary']
  ) {
    const d = this.pointsToPathData(dividerBoundary.points)
    this.svgStrArr.push(
      `<path class="road-divider" d="${d}" fill="${styles.fill}" stroke="${styles.stroke}" stroke-width="${styles.strokeWidth}" />`
    )
    // this.renderDebugPoints(dividerBoundary.points)
  }
  protected renderRoadBoundary(
    boundary: BoundaryGeometry,
    styles: IntersectionStyles['road']['boundary']
  ): void {
    const d = this.pointsToPathData(boundary.points)
    this.svgStrArr.push(
      // `<rect x="${boundary.left.x}" y="${boundary.left.y}" width="${boundary.length}" height="${boundary.width}" fill="${styles.fill}" style="transform: rotate(${boundary.angle}rad);transform-origin: top left;" />`
      `<path class="road-boundary" d="${d}" fill="${styles.fill}" stroke="${styles.stroke}" stroke-width="${styles.strokeWidth}" />`
    )
    // this.svgStrArr.push(`</g>`)
    this.renderDebugPoints(boundary.points)
  }
  protected renderEntranceLane(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['entrance']['lane']
  ): void {
    const d = this.pointsToPathData(lane.boundary.points)
    this.svgStrArr.push(
      `<path class="entrance-lane" id="entrance-lane-${lane.id}" d="${d}" fill="${styles.boundary.fill}" stroke="${styles.boundary.stroke}" stroke-width="${styles.boundary.strokeWidth}" />`
    )
  }
  protected renderExitLane(
    lane: LaneGeometry,
    styles: IntersectionStyles['road']['exit']['lane']
  ): void {
    const d = this.pointsToPathData(lane.boundary.points)
    this.svgStrArr.push(
      `<path class="exit-lane" id="exit-lane-${lane.id}" d="${d}" fill="${styles.boundary.fill}" stroke="${styles.boundary.stroke}" stroke-width="${styles.boundary.strokeWidth}" />`
    )
  }

  /**
   * 绘制四个点位（用于调试）
   */
  protected renderDebugPoints(points: PointGeometry[]) {
    const minX = -this.width / 2
    const minY = -this.height / 2

    points.forEach((point, index) => {
      const offsetX = point.x - 10 < minX ? 10 : -10
      const offsetY = point.y - 10 < minY ? 10 : -10
      this.svgStrArr.push(
        `<circle cx="${point.x}" cy="${point.y}" r="5" fill="red" stroke="red" stroke-width="1" />`,
        `<text x="${point.x + offsetX}" y="${
          point.y + offsetY
        }" text-anchor="middle" dominant-baseline="middle" fill="#000000" font-size="20">${index}</text>`
      )
    })
  }
}
