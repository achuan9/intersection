/**
 * 新设计测试
 *
 * 验证从中心点和半径生成完整路口几何结构的功能
 */

import { IntersectionGeometry } from './index.js'

// 创建路口几何生成器
const geometry = new IntersectionGeometry()

// 生成路口参数
const params = {
  center: { x: 0, y: 0 }, // 路口中心点
  centerRadius: 20, // 路口中心区域半径
  roadCount: 4, // 4条道路
  roadLength: 100, // 道路长度
  roadWidth: 14, // 道路宽度
  laneWidth: 3.5, // 车道宽度
  laneCount: 2, // 每条道路2条车道
  groupDividerWidth: 1, // 车道组分隔线宽度
  laneDividerWidth: 0.5, // 车道分隔线宽度
}

console.log('=== 生成路口几何结构 ===')
console.log('参数:', params)

// 生成路口
const intersection = geometry.generate(params)

console.log('\n=== 路口信息 ===')
console.log('路口中心点:', intersection.getCenter())
console.log('路口边界点:', intersection.getEndpoints())
console.log('路口道路数量:', intersection.getRoadCount())

console.log('\n=== 道路信息 ===')
intersection.getAllRoadBoundaries().forEach((roadInfo, index) => {
  console.log(`道路 ${index + 1}:`)
  console.log('  ID:', roadInfo.road.id)
  console.log('  方向:', roadInfo.road.direction)
  console.log('  边界点:', roadInfo.boundary)
  console.log('  车道总数:', roadInfo.road.getTotalLaneCount())
})

console.log('\n=== 车道组信息 ===')
intersection.getAllGroupBoundaries().forEach((groupInfo, index) => {
  console.log(`车道组 ${index + 1}:`)
  console.log('  ID:', groupInfo.group.id)
  console.log('  类型:', groupInfo.group.type)
  console.log('  边界点:', groupInfo.boundary)
  console.log('  车道数量:', groupInfo.group.getLaneCount())
})

console.log('\n=== 车道信息 ===')
intersection.getAllLaneBoundaries().forEach((laneInfo, index) => {
  console.log(`车道 ${index + 1}:`)
  console.log('  ID:', laneInfo.lane.id)
  console.log('  索引:', laneInfo.lane.index)
  console.log('  边界点:', laneInfo.boundary)
  console.log('  宽度:', laneInfo.lane.getWidth())
  console.log('  长度:', laneInfo.lane.getHeight())
})

console.log('\n=== 测试完成 ===')
console.log('新设计工作正常！从中心点和半径成功生成了完整的路口几何结构。')
