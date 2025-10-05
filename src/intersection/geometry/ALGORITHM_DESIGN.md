# 路口几何算法设计文档

## 概述

本文档描述了路口几何算法的设计思路、实现原理和架构设计。该算法能够从中心点和半径生成完整的路口几何结构，包括道路、车道组和车道的精确坐标计算。

## 设计目标

1. **参数化设计**: 通过少量关键参数生成完整的路口结构
2. **层级化架构**: 从路口中心点逐层计算到具体车道
3. **几何准确性**: 精确计算所有几何元素的坐标和边界
4. **扩展性**: 易于添加新的几何元素（如红绿灯、右转专用道等）

## 核心设计理念

### 1. 统一的边界计算方法

所有几何层级（Lane、LaneGroup、Road）都使用相同的边界计算模式：

```
起点坐标 + 角度 + 宽度 + 长度 = 四个端点
```

这个统一的算法在 `BaseGeometry` 基类中实现：

```typescript
protected calculateBoundary(
  startPoint: Point,
  endPoint: Point,
  width: number
): Point[]
```

### 2. 层级依赖关系

```
IntersectionGeometry (路口生成器)
├── Intersection (路口)
└── Road[] (道路数组)
    ├── LaneGroup (进口道车道组)
    │   └── Lane[] (车道数组)
    └── LaneGroup (出口道车道组)
        └── Lane[] (车道数组)
```

### 3. 参数传递流程

```
中心点 + 半径 → 道路起点坐标
道路起点 + 长度 + 角度 → 道路终点坐标
道路起点 + 终点 + 宽度 → 道路边界
车道组起点 + 终点 + 宽度 → 车道组边界
车道起点 + 终点 + 宽度 → 车道边界
```

## 算法实现

### 1. 路口生成器 (IntersectionGeometry)

**职责**: 从中心点和半径生成完整的路口结构

**核心参数**:

- `center`: 路口中心点
- `centerRadius`: 路口中心区域半径
- `roadCount`: 道路数量
- `roadLength`: 道路长度
- `roadWidth`: 道路宽度
- `laneWidth`: 车道宽度
- `laneCount`: 车道数量
- `groupDividerWidth`: 车道组分隔线宽度
- `laneDividerWidth`: 车道分隔线宽度

**生成流程**:

1. 计算道路角度分布
2. 生成每条道路的起点和终点
3. 为每条道路生成进口道和出口道车道组
4. 为每个车道组生成车道
5. 计算所有分隔线位置

### 2. 道路生成算法

```typescript
private generateRoad(roadIndex: number, angle: number, params: IntersectionGeometryParams): Road {
  // 1. 计算道路起点坐标
  const roadStartPoint = this.calculateRoadStartPoint(params.center, params.centerRadius, angle)

  // 2. 计算道路终点坐标
  const roadEndPoint = this.calculateRoadEndPoint(roadStartPoint, params.roadLength, angle)

  // 3. 生成车道组
  const importGroup = this.generateLaneGroup(...)
  const exportGroup = this.generateLaneGroup(...)

  // 4. 创建道路
  return new Road({...})
}
```

**道路起点计算**:

```typescript
const roadStartPoint = {
  x: center.x + Math.cos(angle) * centerRadius,
  y: center.y + Math.sin(angle) * centerRadius,
}
```

**道路终点计算**:

```typescript
const roadEndPoint = {
  x: roadStartPoint.x + Math.cos(angle) * roadLength,
  y: roadStartPoint.y + Math.sin(angle) * roadLength,
}
```

### 3. 车道组生成算法

```typescript
private generateLaneGroup(...): LaneGroup {
  // 1. 计算车道组宽度（包含车道分隔线）
  const groupWidth = laneWidth * laneCount + laneDividerWidth * (laneCount - 1)

  // 2. 生成车道（考虑分隔线宽度）
  const lanes = this.generateLanes(...)

  // 3. 生成车道分隔线
  const laneSeparators = this.generateLaneSeparators(...)

  return new LaneGroup({...})
}
```

**车道组宽度计算**:

```
车道组宽度 = 车道宽度 × 车道数量 + 分隔线宽度 × (车道数量 - 1)
```

### 4. 车道生成算法

```typescript
private generateLanes(...): Lane[] {
  for (let i = 0; i < laneCount; i++) {
    // 计算车道的偏移量（考虑分隔线宽度）
    const laneOffset = i * (laneWidth + laneDividerWidth)

    // 计算车道的起点和终点（相对于车道组中心偏移）
    const laneStartPoint = this.calculateOffsetPoint(groupStartPoint, laneOffset, angle + Math.PI / 2)
    const laneEndPoint = this.calculateOffsetPoint(groupEndPoint, laneOffset, angle + Math.PI / 2)

    // 创建车道
    lanes.push(new Lane({...}))
  }
}
```

**车道偏移计算**:

```
车道偏移 = 车道索引 × (车道宽度 + 分隔线宽度)
```

### 5. 分隔线生成算法

```typescript
private generateLaneSeparators(...): Array<{ id: string; points: Point[] }> {
  for (let i = 1; i < laneCount; i++) {
    const offset = i * (laneWidth + laneDividerWidth) - laneDividerWidth / 2
    const separatorStart = this.calculateOffsetPoint(groupStartPoint, offset, angle + Math.PI / 2)
    const separatorEnd = this.calculateOffsetPoint(groupEndPoint, offset, angle + Math.PI / 2)

    separators.push({
      id: `separator_${i}`,
      points: [separatorStart, separatorEnd]
    })
  }
}
```

**分隔线位置计算**:

```
分隔线位置 = 车道索引 × (车道宽度 + 分隔线宽度) - 分隔线宽度 / 2
```

## 几何计算原理

### 1. 边界点计算

所有几何对象都使用相同的边界点计算方法：

```typescript
protected calculateBoundary(startPoint: Point, endPoint: Point, width: number): Point[] {
  const halfWidth = width / 2

  // 计算方向向量
  const dx = endPoint.x - startPoint.x
  const dy = endPoint.y - startPoint.y
  const length = Math.sqrt(dx * dx + dy * dy)

  // 计算垂直向量（法向量）
  const perpX = (-dy / length) * halfWidth
  const perpY = (dx / length) * halfWidth

  return [
    { x: startPoint.x + perpX, y: startPoint.y + perpY }, // topLeft
    { x: startPoint.x - perpX, y: startPoint.y - perpY }, // topRight
    { x: endPoint.x - perpX, y: endPoint.y - perpY },     // bottomRight
    { x: endPoint.x + perpX, y: endPoint.y + perpY }      // bottomLeft
  ]
}
```

### 2. 偏移点计算

```typescript
private calculateOffsetPoint(basePoint: Point, offset: number, angle: number): Point {
  return {
    x: basePoint.x + Math.cos(angle) * offset,
    y: basePoint.y + Math.sin(angle) * offset
  }
}
```

### 3. 角度转换

```typescript
private angleToDirection(angle: number): Direction {
  const degrees = ((angle * 180) / Math.PI + 360) % 360
  if (degrees < 45 || degrees >= 315) return '东'
  if (degrees < 135) return '北'
  if (degrees < 225) return '西'
  return '南'
}
```

## 架构设计

### 1. 类层次结构

```
Boundary (边界基类)
├── BaseGeometry (抽象几何基类)
│   ├── Lane (车道类)
│   ├── LaneGroup (车道组类)
│   └── Road (道路类)
└── Intersection (路口类)

IntersectionGeometry (路口生成器)
```

### 2. 设计模式

- **模板方法模式**: `BaseGeometry` 定义算法骨架，子类实现具体步骤
- **组合模式**: 路口包含道路，道路包含车道组，车道组包含车道
- **工厂模式**: `IntersectionGeometry` 负责创建所有几何对象

### 3. 接口设计

```typescript
// 统一的边界计算接口
protected abstract getBoundaryPoints(): Point[]

// 统一的几何访问接口
getEndpoints(): Point[]
getCenter(): Point
getWidth(): number
getHeight(): number
```

## 算法优势

### 1. 参数化设计

- 只需要几个关键参数就能生成完整的路口
- 参数含义清晰，易于理解和调整

### 2. 几何准确性

- 精确计算所有几何元素的坐标
- 考虑分隔线宽度，符合实际道路设计

### 3. 层级化架构

- 从中心点逐层计算，逻辑清晰
- 每层都有明确的职责和边界

### 4. 扩展性强

- 易于添加新的几何元素
- 统一的边界计算方法便于扩展

### 5. 代码复用

- 消除了重复的边界计算代码
- 统一的算法便于维护和修改

## 使用示例

```typescript
const geometry = new IntersectionGeometry()

const params = {
  center: { x: 0, y: 0 },
  centerRadius: 20,
  roadCount: 4,
  roadLength: 100,
  roadWidth: 14,
  laneWidth: 3.5,
  laneCount: 2,
  groupDividerWidth: 1,
  laneDividerWidth: 0.5,
}

const intersection = geometry.generate(params)
```

## 测试验证

算法通过了完整的测试验证：

- ✅ 4 条道路正确生成
- ✅ 8 个车道组正确生成
- ✅ 16 条车道正确生成
- ✅ 所有边界点计算正确
- ✅ 车道分隔线位置正确
- ✅ 几何关系保持正确

## 后续扩展

该算法为后续功能扩展提供了坚实的基础：

1. **红绿灯点位**: 可以基于车道边界点计算红绿灯位置
2. **右转专用道**: 可以基于车道组边界计算右转车道
3. **公交站台**: 可以基于道路边界计算公交站台位置
4. **人行横道**: 可以基于路口边界计算人行横道位置

## 总结

该路口几何算法通过统一的边界计算方法、层级化的架构设计和参数化的接口，实现了从中心点和半径生成完整路口结构的目标。算法具有高度的几何准确性、良好的扩展性和清晰的代码结构，为路口设计和可视化提供了强有力的支持。
