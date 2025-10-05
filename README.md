# Intersection Geometry Algorithm

> Core TypeScript library for generating intersection geometry coordinates based on logical parameters

## 🚀 Features

- **Dual Unit System**: Support for both meters (internal) and pixels (output)
- **TypeScript First**: Complete type definitions for all interfaces and classes
- **Bidirectional Roads**: Generate symmetrical import/export lanes around centerlines
- **Configurable Parameters**: Customizable lane width, road length, intersection radius, and divider width
- **Multiple Road Supported**: Support for 3-way (T), 4-way (+) and 5+-way intersections
- **Precise Coordinates**: 2-decimal place precision for all calculations

## 📦 Installation

```bash
npm install intersection-geometry
```

## 🎯 Quick Start

```typescript
import { IntersectionGeometry, IntersectionParams } from 'intersection-geometry'

// Define input parameters
const params: IntersectionParams = {
  roadCount: 4, // 4-way intersection
  laneWidth: 3.5, // 3.5 meters per lane
  roadLength: 50, // 50 meters road length
  intersectionRadius: 15, // 15 meters intersection radius
  dividerWidth: 0.15, // 15cm divider width
  pixelScale: 10, // 10 pixels per meter
}

// Generate geometry
const geometry = new IntersectionGeometry()
const result = geometry.generate(params)

// Access meter coordinates
console.log('Center:', result.geometry.center)
console.log('Roads:', result.geometry.roads)

// Access pixel coordinates
console.log('Center (pixels):', result.pixels.center)
console.log('Roads (pixels):', result.pixels.roads)
```

## 🏗️ Architecture

### Complete Type Safety

All coordinates and parameters are fully typed:

```typescript
interface Point {
  x: number
  y: number
}

interface IntersectionParams {
  roadCount: number
  laneWidth: number // meters
  roadLength: number // meters
  intersectionRadius: number // meters
  dividerWidth: number // meters
  pixelScale: number // pixels per meter
}
```

### Bidirectional Road Layout

Each road generates **8 key points** symmetrically distributed:

- **4 Import Lane Points** (left side): `leftFarLeft`, `leftFarRight`, `leftNearLeft`, `leftNearRight`
- **4 Export Lane Points** (right side): `rightFarLeft`, `rightFarRight`, `rightNearLeft`, `rightNearRight`

```
                Divider Width: 0.15m
[Import1] [Import2] [Import3]   |   [Export3] [Export2] [Export1]
(Left Side - Green)             |   (Right Side - Orange)
```

### Output Structure

The library returns a complete `IntersectionOutput` object containing:

```typescript
interface IntersectionOutput {
  metadata: {
    pixelScale: number
    unitType: 'meter'
    coordinateSystem: 'cartesian'
    generatedAt: string
  }
  geometry: {
    center: Point
    roads: Road[]
    lanes: Lane[]
    crosswalks: Crosswalk[]
    stopLines: StopLine[]
  }
  pixels: {
    center: PixelPoint
    roads: Array<{...}>
    lanes: Lane[]
    crosswalks: Crosswalk[]
    stopLines: StopLine[]
  }
}
```

## 🔧 API Reference

### IntersectionGeometry Class

#### Methods

- `generate(params: IntersectionParams): IntersectionOutput`
- `toPixels(pointInMeters: Point): PixelPoint`
- `toMeters(pointInPixels: PixelPoint): Point`
- `getPixelScale(): number`
- `setPixelScale(scale: number): void`

## 🎨 Rendering Layer

The library now includes a dedicated rendering layer that separates visualization from algorithm logic:

### SimpleRenderManager

High-level rendering manager that integrates geometry generation and canvas rendering:

```typescript
import { RenderManager } from './src'

const canvas = document.getElementById('canvas') as HTMLCanvasElement
const renderer = new RenderManager(canvas)

// Generate and render in one step
renderer.generateAndRender({
  roadCount: 4,
  laneWidth: 3.5,
  pidelScale: 10,
  // ... other params
})

// Export as image
const pngData = renderer.exportImage('png')
const jpegData = renderer.exportImage('jpeg', 0.9)
```

### Render Features

- ✅ **Separation of Concerns**: Algorithm logic completely separate from rendering
- ✅ **Canvas-based Rendering**: Native HTML5 Canvas support
- ✅ **Auto-scaling**: Automatic coordinate transformation and scaling
- ✅ **Exported Images**: Built-in PNG/JPEG export functionality
- ✅ **Real-time Updates**: Dynamic parameter changes and re-rendering
- ✅ **Type Safety**: Full TypeScript support for render configuration

## 🎛️ Configuration

### Real-world Parameters

| Parameter            | Default | Range     | Description              |
| -------------------- | ------- | --------- | ------------------------ |
| `laneWidth`          | 3.5m    | 2.5-5.0m  | Standard lane width      |
| `dividerWidth`       | 0.15m   | 0.05-0.5m | Central divider width    |
| `roadLength`         | 50m     | 20-100m   | Distance from center     |
| `intersectionRadius` | 15m     | 5-30m     | Intersection core radius |
| `pixelScale`         | 10      | 1-100     | Pixels per meter         |

### Example Configurations

**Urban Intersection:**

```typescript
const urbanParams = {
  roadCount: 4,
  laneWidth: 3.5, // Standard width
  roadLength: 60, // Longer approach
  intersectionRadius: 20, // Larger radius
  dividerWidth: 0.15, // Standard divider
  pixelScale: 25, // High resolution
}
```

**Highway Junction:**

```typescript
const highwayParams = {
  roadCount: 4,
  laneWidth: 4.0, // Wider lanes
  roadLength: 100, // Much longer
  intersectionRadius: 30, // Large radius
  dividerWidth: 0.25, // Wide divider
  pixelScale: 50, // Very high resolution
}
```

## 🧪 TypeScript Examples

### Basic Usage

```typescript
import { IntersectionGeometry, IntersectionParams } from 'intersection-geometry'

const params: IntersectionParams = {
  roadCount: 4,
  laneWidth: 3.5,
  roadLength: 50,
  intersectionRadius: 15,
  dividerWidth: 0.15,
  pixelScale: 10,
}

const algorithm = new IntersectionGeometry()
const result = algorithm.generate(params)

// Type-safe access
const northRoad = result.geometry.roads.find((r) => r.direction === '北')
if (northRoad) {
  console.log(`North road import lanes:`, {
    leftFar: northRoad.points.leftFarLeft,
    leftNear: northRoad.points.leftNearLeft,
  })
}
```

### Unit Conversion

```typescript
// Convert meters to pixels
const centerMeters = { x: 0, y: 0 }
const centerPixels = algorithm.toPixels(centerMeters)
// Result: { x: 0, y: 0 }

// Convert pixels to meters
const laneStartPixels = { x: 50, y: 0 }
const laneStartMeters = algorithm.toMeters(laneStartPixels)
// Result: { x: 5, y: 0 }
```

## 🖥️ Live Demo

Open the included demo file to see the rendering layer in action:

```bash
# View the rendering demo
open public/demo.html
open render-demo.html
```

The `render-demo.html` file showcases:

- ✅ Real-time parameter adjustment
- ✅ Canvas-based rendering
- ✅ PNG/JPEG export functionality
- ✅ Status monitoring
- ✅ Visual legend and controls

## 📂 File Structure

```
intersection/
├── src/
│   ├── IntersectionGeometry.ts    # Core algorithm
│   ├── SimpleCanvasRenderer.ts    # Canvas renderer
│   ├── SimpleRenderManager.ts     # High-level manager
│   ├── RenderTypes.ts             # Rendering types
│   └── index.ts                   # Main exports
├── dist/                          # Compiled output
├── public/
│   └── demo.html                  # Original algorithm demo
├── render-demo.html               # Rendering layer demo
├── example.ts                     # Algorithm example
├── rendering-example.ts           # Rendering example
└── README.md                      # This file
```

MIT License - see LICENSE file for details.
