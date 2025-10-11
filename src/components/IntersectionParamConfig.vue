<template>
  <div class="param-config">
    <!-- 基础参数 -->
    <el-card class="config-card">
      <template #header>
        <span>基础参数</span>
      </template>
      <el-form :model="params" label-width="120px">
        <el-form-item label="路口中心点 X">
          <el-input-number
            v-model="params.center.x"
            :min="-1000"
            :max="1000"
            :step="1"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="路口中心点 Y">
          <el-input-number
            v-model="params.center.y"
            :min="-1000"
            :max="1000"
            :step="1"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="路口半径">
          <el-input-number
            v-model="params.centerRadius"
            :min="1"
            :max="100"
            :step="0.5"
            controls-position="right"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 道路参数 -->
    <el-card class="config-card" v-for="(road, roadIndex) in params.roads" :key="road.id">
      <template #header>
        <div class="card-header">
          <span>道路 {{ roadIndex + 1 }} ({{ road.id }})</span>
          <el-button
            type="danger"
            size="small"
            @click="removeRoad(roadIndex)"
            :disabled="params.roads.length <= 1"
          >
            删除
          </el-button>
        </div>
      </template>

      <el-form :model="road" label-width="120px">
        <el-form-item label="角度">
          <el-input-number
            v-model="road.angle"
            :min="0"
            :max="360"
            :step="1"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="长度">
          <el-input-number
            v-model="road.length"
            :min="5"
            :max="100"
            :step="1"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="车道组分隔宽度">
          <el-input-number
            v-model="road.groupDividerWidth"
            :min="0"
            :max="2"
            :step="0.1"
            controls-position="right"
          />
        </el-form-item>

        <!-- 入口车道组 -->
        <el-divider content-position="left">入口车道组</el-divider>
        <div class="lane-group">
          <div class="lane-group-header">
            <span>车道数量: {{ road.entrance.lanes.length }}</span>
            <el-button size="small" @click="addLane(roadIndex, 'entrance')">添加车道</el-button>
            <el-button
              size="small"
              type="danger"
              @click="removeLane(roadIndex, 'entrance')"
              :disabled="road.entrance.lanes.length <= 1"
            >
              删除车道
            </el-button>
          </div>
          <div v-for="(lane, laneIndex) in road.entrance.lanes" :key="lane.id" class="lane-config">
            <el-form-item :label="`车道 ${laneIndex + 1}`">
              <div class="lane-inputs">
                <el-input-number
                  v-model="lane.width"
                  :min="2"
                  :max="5"
                  :step="0.1"
                  controls-position="right"
                  placeholder="宽度"
                />
                <el-input-number
                  v-model="lane.dividerWidth"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  controls-position="right"
                  placeholder="分隔宽度"
                />
              </div>
            </el-form-item>
          </div>
        </div>

        <!-- 出口车道组 -->
        <el-divider content-position="left">出口车道组</el-divider>
        <div class="lane-group">
          <div class="lane-group-header">
            <span>车道数量: {{ road.exit.lanes.length }}</span>
            <el-button size="small" @click="addLane(roadIndex, 'exit')">添加车道</el-button>
            <el-button
              size="small"
              type="danger"
              @click="removeLane(roadIndex, 'exit')"
              :disabled="road.exit.lanes.length <= 1"
            >
              删除车道
            </el-button>
          </div>
          <div v-for="(lane, laneIndex) in road.exit.lanes" :key="lane.id" class="lane-config">
            <el-form-item :label="`车道 ${laneIndex + 1}`">
              <div class="lane-inputs">
                <el-input-number
                  v-model="lane.width"
                  :min="2"
                  :max="5"
                  :step="0.1"
                  controls-position="right"
                  placeholder="宽度"
                />
                <el-input-number
                  v-model="lane.dividerWidth"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  controls-position="right"
                  placeholder="分隔宽度"
                />
              </div>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </el-card>

    <!-- 添加道路按钮 -->
    <el-card class="config-card">
      <el-button type="primary" @click="addRoad">添加道路</el-button>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { IntersectionModel } from '../core/renderer'

const params = defineModel<IntersectionModel>('modelValue', { required: true })

// 添加道路
const addRoad = () => {
  const newRoadIndex = params.value.roads.length
  const newAngle = newRoadIndex * 90 // 默认每90度一个道路

  params.value.roads.push({
    id: `road-${newRoadIndex}`,
    angle: newAngle,
    length: 30,
    groupDividerWidth: 0.4,
    entrance: {
      id: `road-${newRoadIndex}-entrance`,
      lanes: [
        {
          id: `road-${newRoadIndex}-entrance-0`,
          width: 3.5,
          dividerWidth: 0.2,
        },
        {
          id: `road-${newRoadIndex}-entrance-1`,
          width: 3.5,
          dividerWidth: 0.2,
        },
      ],
    },
    exit: {
      id: `road-${newRoadIndex}-exit`,
      lanes: [
        {
          id: `road-${newRoadIndex}-exit-0`,
          width: 3.5,
          dividerWidth: 0.2,
        },
        {
          id: `road-${newRoadIndex}-exit-1`,
          width: 3.5,
          dividerWidth: 0.2,
        },
      ],
    },
  })
}

// 删除道路
const removeRoad = (roadIndex: number) => {
  if (params.value.roads.length > 1) {
    params.value.roads.splice(roadIndex, 1)
  }
}

// 添加车道
const addLane = (roadIndex: number, type: 'entrance' | 'exit') => {
  const road = params.value.roads[roadIndex]
  const laneGroup = road[type]
  const newLaneIndex = laneGroup.lanes.length

  laneGroup.lanes.push({
    id: `${laneGroup.id}-${newLaneIndex}`,
    width: 3.5,
    dividerWidth: 0.2,
  })
}

// 删除车道
const removeLane = (roadIndex: number, type: 'entrance' | 'exit') => {
  const road = params.value.roads[roadIndex]
  const laneGroup = road[type]

  if (laneGroup.lanes.length > 1) {
    laneGroup.lanes.pop()
  }
}
</script>

<style scoped>
.param-config {
  width: 400px;
  height: 100%;
  overflow-y: auto;
  padding: 20px;
  background-color: var(--el-bg-color-page);
}

.config-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lane-group {
  margin-top: 10px;
}

.lane-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-weight: bold;
}

.lane-config {
  margin-bottom: 10px;
  padding: 10px;
  background-color: var(--el-bg-color);
  border-radius: 4px;
}

.lane-inputs {
  display: flex;
  gap: 10px;
}

.lane-inputs .el-input-number {
  flex: 1;
}
</style>
