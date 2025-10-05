<template>
  <div class="intersection-visualizer">
    <div class="controls">
      <h2>路口几何可视化验证</h2>
      <div class="control-group">
        <label>中心点 X: <input v-model.number="params.center.x" type="number" /></label>
        <label>中心点 Y: <input v-model.number="params.center.y" type="number" /></label>
        <label>中心半径: <input v-model.number="params.centerRadius" type="number" step="0.1" /></label>
        <label>缩放因子: <input v-model.number="params.scale" type="number" step="1" min="1" max="50" /></label>
      </div>
      <div class="control-group">
        <label>车道宽度: <input v-model.number="params.laneWidth" type="number" step="0.1" /></label>
        <label>车道组分隔线宽度: <input v-model.number="params.groupDividerWidth" type="number" step="0.1" /></label>
        <label>车道分隔线宽度: <input v-model.number="params.laneDividerWidth" type="number" step="0.1" /></label>
      </div>
      
      <!-- 道路配置 -->
      <div class="road-configs">
        <h3>道路配置</h3>
        <div v-for="(road, index) in params.roads" :key="road.id" class="road-config">
          <h4>{{ road.id }} ({{ road.direction }})</h4>
          <div class="road-controls">
            <label>角度 (度): <input :value="Math.round(road.angle * 180 / Math.PI)" type="number" step="1" @input="updateRoadAngle(index, $event)" /></label>
            <label>长度: <input v-model.number="road.roadLength" type="number" step="0.1" /></label>
            <label>宽度: <input v-model.number="road.roadWidth" type="number" step="0.1" /></label>
          </div>
          <div class="lane-group-controls">
            <div class="lane-group">
              <label>{{ road.importGroup.type }} 车道数: <input v-model.number="road.importGroup.laneCount" type="number" min="1" max="6" /></label>
            </div>
            <div class="lane-group">
              <label>{{ road.exportGroup.type }} 车道数: <input v-model.number="road.exportGroup.laneCount" type="number" min="1" max="6" /></label>
            </div>
          </div>
        </div>
      </div>
      <button @click="regenerate">重新生成</button>
    </div>

    <div class="visualization">
      <svg
        :width="svgWidth"
        :height="svgHeight"
        :viewBox="`${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`"
        class="intersection-svg"
      >
        <!-- 背景网格 -->
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="0.5" />
          </pattern>
        </defs>
        <rect :width="svgWidth" :height="svgHeight" fill="url(#grid)" />

        <!-- 路口边界 -->
        <polygon
          v-if="intersection"
          :points="intersectionPoints"
          fill="none"
          stroke="#333"
          stroke-width="2"
          stroke-dasharray="5,5"
        />

        <!-- 道路 -->
        <g v-for="road in roads" :key="road.id" class="road-group">
          <!-- 道路边界 -->
          <polygon
            :points="roadPoints(road)"
            fill="none"
            stroke="#666"
            stroke-width="1"
            stroke-dasharray="3,3"
          />

          <!-- 车道组 -->
          <g v-for="group in getAllLaneGroups(road)" :key="group.id" class="lane-group">
            <!-- 车道组边界 -->
            <polygon
              :points="laneGroupPoints(group)"
              fill="rgba(0, 100, 200, 0.1)"
              stroke="#0066cc"
              stroke-width="1"
            />

            <!-- 车道 -->
            <g v-for="lane in group.lanes" :key="lane.id" class="lane">
              <!-- 车道边界 -->
              <polygon
                :points="lanePoints(lane)"
                fill="rgba(0, 200, 100, 0.2)"
                stroke="#00cc66"
                stroke-width="0.5"
              />

              <!-- 车道中心线 -->
              <line
                :x1="lane.startPoint.x"
                :y1="lane.startPoint.y"
                :x2="lane.endPoint.x"
                :y2="lane.endPoint.y"
                stroke="#00cc66"
                stroke-width="1"
                stroke-dasharray="2,2"
              />
            </g>

            <!-- 车道分隔线 -->
            <g v-for="separator in group.laneSeparators" :key="separator.id" class="lane-separator">
              <line
                v-for="(point, index) in separator.points"
                :key="index"
                :x1="point.x"
                :y1="point.y"
                :x2="separator.points[index + 1]?.x || separator.points[0].x"
                :y2="separator.points[index + 1]?.y || separator.points[0].y"
                stroke="#ff6600"
                stroke-width="1"
                stroke-dasharray="1,1"
              />
            </g>
          </g>

          <!-- 车道组分隔线 -->
          <g class="group-divider">
            <line
              v-for="(point, index) in road.groupDivider.points"
              :key="index"
              :x1="point.x"
              :y1="point.y"
              :x2="road.groupDivider.points[index + 1]?.x || road.groupDivider.points[0].x"
              :y2="road.groupDivider.points[index + 1]?.y || road.groupDivider.points[0].y"
              stroke="#cc0066"
              stroke-width="2"
              stroke-dasharray="2,2"
            />
          </g>
        </g>

        <!-- 中心点 -->
        <circle
          :cx="params.center.x"
          :cy="params.center.y"
          :r="params.centerRadius"
          fill="rgba(255, 0, 0, 0.3)"
          stroke="#ff0000"
          stroke-width="2"
        />

        <!-- 坐标轴 -->
        <g class="axes">
          <line
            :x1="viewBox.minX"
            :y1="0"
            :x2="viewBox.maxX"
            :y2="0"
            stroke="#999"
            stroke-width="1"
          />
          <line
            :x1="0"
            :y1="viewBox.minY"
            :x2="0"
            :y2="viewBox.maxY"
            stroke="#999"
            stroke-width="1"
          />
        </g>

        <!-- 坐标标签 -->
        <g class="labels">
          <text
            v-for="i in Math.floor(viewBox.width / 100)"
            :key="`x-${i}`"
            :x="viewBox.minX + i * 100"
            :y="-5"
            font-size="12"
            fill="#666"
          >
            {{ Math.round(viewBox.minX + i * 100) }}
          </text>
          <text
            v-for="i in Math.floor(viewBox.height / 100)"
            :key="`y-${i}`"
            :x="-15"
            :y="viewBox.minY + i * 100"
            font-size="12"
            fill="#666"
          >
            {{ Math.round(viewBox.minY + i * 100) }}
          </text>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { IntersectionGeometry, type IntersectionGeometryParams, type RoadConfig, type LaneGroupConfig } from '../intersection/geometry/index.js'
import type { Point } from '../intersection/geometry/types.js'

// 响应式数据
const params = ref<IntersectionGeometryParams>({
  center: { x: 0, y: 0 },
  centerRadius: 20,
  roads: [
    {
      id: 'road_0',
      direction: '东',
      angle: 0,
      roadLength: 100,
      roadWidth: 14,
      importGroup: { id: 'road_0_import', type: 'import', laneCount: 2 },
      exportGroup: { id: 'road_0_export', type: 'export', laneCount: 2 },
    },
    {
      id: 'road_1',
      direction: '北',
      angle: Math.PI / 2,
      roadLength: 100,
      roadWidth: 14,
      importGroup: { id: 'road_1_import', type: 'import', laneCount: 2 },
      exportGroup: { id: 'road_1_export', type: 'export', laneCount: 2 },
    },
    {
      id: 'road_2',
      direction: '西',
      angle: Math.PI,
      roadLength: 100,
      roadWidth: 14,
      importGroup: { id: 'road_2_import', type: 'import', laneCount: 2 },
      exportGroup: { id: 'road_2_export', type: 'export', laneCount: 2 },
    },
    {
      id: 'road_3',
      direction: '南',
      angle: (3 * Math.PI) / 2,
      roadLength: 100,
      roadWidth: 14,
      importGroup: { id: 'road_3_import', type: 'import', laneCount: 2 },
      exportGroup: { id: 'road_3_export', type: 'export', laneCount: 2 },
    },
  ],
  laneWidth: 3.5,
  groupDividerWidth: 1,
  laneDividerWidth: 0.5,
  scale: 10, // 1米对应10px
})

const intersection = ref<any>(null)
const roads = ref<any[]>([])

// SVG 尺寸
const svgWidth = 800
const svgHeight = 600

// 计算视口边界
const viewBox = computed(() => {
  if (!intersection.value) {
    return {
      minX: -150,
      minY: -150,
      maxX: 150,
      maxY: 150,
      width: 300,
      height: 300,
    }
  }

  const boundingBox = intersection.value.getBoundingBox()
  const padding = 50
  return {
    minX: boundingBox.minX - padding,
    minY: boundingBox.minY - padding,
    maxX: boundingBox.maxX + padding,
    maxY: boundingBox.maxY + padding,
    width: boundingBox.maxX - boundingBox.minX + padding * 2,
    height: boundingBox.maxY - boundingBox.minY + padding * 2,
  }
})

// 计算路口边界点
const intersectionPoints = computed(() => {
  if (!intersection.value) return ''
  return intersection.value.getEndpoints()
    .map((p: Point) => `${p.x},${p.y}`)
    .join(' ')
})

// 生成几何结构
const generateGeometry = () => {
  try {
    console.log('开始生成几何结构...', params.value)
    const generator = new IntersectionGeometry()
    intersection.value = generator.generate(params.value)
    roads.value = intersection.value.roads
    console.log('几何结构生成成功:', intersection.value)
    console.log('道路数量:', roads.value.length)
  } catch (error) {
    console.error('生成几何结构时出错:', error)
  }
}

// 重新生成
const regenerate = () => {
  generateGeometry()
}

// 更新道路角度（将度数转换为弧度）
const updateRoadAngle = (index: number, event: Event) => {
  const target = event.target as HTMLInputElement
  const degrees = parseFloat(target.value)
  params.value.roads[index].angle = (degrees * Math.PI) / 180
}

// 获取道路边界点
const roadPoints = (road: any) => {
  return road.getEndpoints()
    .map((p: Point) => `${p.x},${p.y}`)
    .join(' ')
}

// 获取车道组边界点
const laneGroupPoints = (group: any) => {
  return group.getEndpoints()
    .map((p: Point) => `${p.x},${p.y}`)
    .join(' ')
}

// 获取车道边界点
const lanePoints = (lane: any) => {
  return lane.getEndpoints()
    .map((p: Point) => `${p.x},${p.y}`)
    .join(' ')
}

// 获取道路的所有车道组
const getAllLaneGroups = (road: any) => {
  return [road.importGroup, road.exportGroup]
}

// 初始化
onMounted(() => {
  generateGeometry()
})
</script>

<style scoped>
.intersection-visualizer {
  display: flex;
  height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f8f9fa;
}

.controls {
  width: 33.33%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 12px;
  border-right: 2px solid #e9ecef;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  flex-shrink: 0;
}

.controls h2 {
  margin: 0 0 12px 0;
  color: white;
  font-size: 18px;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.control-group {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
  background: rgba(255, 255, 255, 0.1);
  padding: 8px;
  border-radius: 6px;
  backdrop-filter: blur(10px);
}

.control-group label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: white;
  font-weight: 500;
  flex-direction: column;
  align-items: flex-start;
}

.control-group input {
  width: 70px;
  padding: 4px 6px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.9);
  font-size: 11px;
  transition: all 0.3s ease;
}

.control-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
}

button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  margin-top: 8px;
  width: 100%;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
}

.road-configs {
  margin-top: 12px;
  border-top: 2px solid rgba(255, 255, 255, 0.2);
  padding-top: 12px;
}

.road-configs h3 {
  margin: 0 0 8px 0;
  color: white;
  font-size: 14px;
  font-weight: 600;
}

.road-config {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 8px;
  margin-bottom: 8px;
  backdrop-filter: blur(10px);
}

.road-config h4 {
  margin: 0 0 6px 0;
  color: white;
  font-size: 12px;
  font-weight: 600;
}

.road-controls {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.lane-group-controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.lane-group {
  background: rgba(255, 255, 255, 0.15);
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.lane-group label {
  font-size: 10px;
  color: white;
  font-weight: 500;
}

.visualization {
  width: 66.67%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  overflow: hidden;
  padding: 20px;
}

.intersection-svg {
  border: 2px solid #e9ecef;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  max-width: 100%;
  max-height: 100%;
}


/* SVG 样式 */
.road-group {
  opacity: 0.8;
}

.lane-group {
  opacity: 0.9;
}

.lane {
  opacity: 0.7;
}

.lane-separator {
  opacity: 0.8;
}

.group-divider {
  opacity: 0.9;
}

.axes {
  opacity: 0.6;
}

.labels {
  opacity: 0.7;
}
</style>
