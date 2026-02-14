import { useState } from 'react'

interface LayerConfig {
  name: string
  neurons: number
  displayNeurons: number
  activation: string
  dropout?: number
  color: string
  labels?: string[]
}

const layers: LayerConfig[] = [
  {
    name: 'Input Layer',
    neurons: 12,
    displayNeurons: 12,
    activation: 'Raw Features',
    color: '#0ea5e9',
    labels: ['HR', 'RR', 'MAP', 'SpO₂', 'Temp', 'Lact', 'WBC', 'Creat', 'Na⁺', 'K⁺', 'Age', 'Sex'],
  },
  {
    name: 'Hidden Layer 1',
    neurons: 64,
    displayNeurons: 8,
    activation: 'ReLU',
    dropout: 0.3,
    color: '#6366f1',
  },
  {
    name: 'Hidden Layer 2',
    neurons: 32,
    displayNeurons: 6,
    activation: 'ReLU',
    dropout: 0.2,
    color: '#8b5cf6',
  },
  {
    name: 'Hidden Layer 3',
    neurons: 16,
    displayNeurons: 5,
    activation: 'ReLU',
    color: '#a855f7',
  },
  {
    name: 'Output Layer',
    neurons: 4,
    displayNeurons: 4,
    activation: 'Sigmoid',
    color: '#f97316',
    labels: ['6h Risk', '12h Risk', '24h Risk', '48h Risk'],
  },
]

export default function NeuralNetworkDiagram() {
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null)
  const [hoveredNeuron, setHoveredNeuron] = useState<{ layer: number; neuron: number } | null>(null)

  const svgWidth = 900
  const svgHeight = 520
  const layerSpacing = svgWidth / (layers.length + 1)
  const topPadding = 70
  const bottomPadding = 80
  const availableHeight = svgHeight - topPadding - bottomPadding

  const getNeuronPositions = (layerIndex: number) => {
    const layer = layers[layerIndex]
    const count = layer.displayNeurons
    const spacing = Math.min(availableHeight / (count + 1), 40)
    const totalHeight = spacing * (count - 1)
    const startY = topPadding + (availableHeight - totalHeight) / 2
    const x = layerSpacing * (layerIndex + 1)

    return Array.from({ length: count }, (_, i) => ({
      x,
      y: startY + i * spacing,
    }))
  }

  const isLayerHovered = (layerIndex: number) => hoveredLayer === layerIndex
  const isNeuronHovered = (layerIndex: number, neuronIndex: number) =>
    hoveredNeuron?.layer === layerIndex && hoveredNeuron?.neuron === neuronIndex

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full"
        style={{ minWidth: '600px', maxHeight: '520px' }}
      >
        <defs>
          {/* Gradient for connections */}
          {layers.map((layer, i) =>
            i < layers.length - 1 ? (
              <linearGradient
                key={`grad-${i}`}
                id={`conn-grad-${i}`}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor={layer.color} stopOpacity={0.4} />
                <stop offset="100%" stopColor={layers[i + 1].color} stopOpacity={0.4} />
              </linearGradient>
            ) : null
          )}
          {/* Glow filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Title */}
        <text
          x={svgWidth / 2}
          y={25}
          textAnchor="middle"
          className="text-sm font-semibold"
          fill="#0f172a"
          fontSize="16"
          fontWeight="700"
        >
          ClinicalRiskNet v1.0 — Deep Neural Network Architecture
        </text>
        <text
          x={svgWidth / 2}
          y={45}
          textAnchor="middle"
          fill="#64748b"
          fontSize="12"
        >
          12 → 64 → 32 → 16 → 4 | TensorFlow.js | Trained on MIMIC-IV + eICU (n=45,676)
        </text>

        {/* Connection lines between layers */}
        {layers.map((_, layerIndex) => {
          if (layerIndex >= layers.length - 1) return null
          const fromPositions = getNeuronPositions(layerIndex)
          const toPositions = getNeuronPositions(layerIndex + 1)
          const isActive = isLayerHovered(layerIndex) || isLayerHovered(layerIndex + 1)

          return (
            <g key={`connections-${layerIndex}`}>
              {fromPositions.map((from, fi) =>
                toPositions.map((to, ti) => (
                  <line
                    key={`conn-${layerIndex}-${fi}-${ti}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={`url(#conn-grad-${layerIndex})`}
                    strokeWidth={isActive ? 1.2 : 0.5}
                    opacity={
                      isNeuronHovered(layerIndex, fi) || isNeuronHovered(layerIndex + 1, ti)
                        ? 0.8
                        : isActive
                        ? 0.3
                        : 0.15
                    }
                    style={{ transition: 'opacity 0.3s, stroke-width 0.3s' }}
                  />
                ))
              )}
            </g>
          )
        })}

        {/* Layers */}
        {layers.map((layer, layerIndex) => {
          const positions = getNeuronPositions(layerIndex)
          const x = layerSpacing * (layerIndex + 1)
          const isActive = isLayerHovered(layerIndex)

          return (
            <g
              key={`layer-${layerIndex}`}
              onMouseEnter={() => setHoveredLayer(layerIndex)}
              onMouseLeave={() => setHoveredLayer(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Neurons */}
              {positions.map((pos, neuronIndex) => {
                const isHovered = isNeuronHovered(layerIndex, neuronIndex)
                const radius = isHovered ? 14 : isActive ? 12 : 10

                return (
                  <g
                    key={`neuron-${layerIndex}-${neuronIndex}`}
                    onMouseEnter={() => setHoveredNeuron({ layer: layerIndex, neuron: neuronIndex })}
                    onMouseLeave={() => setHoveredNeuron(null)}
                  >
                    {/* Neuron circle */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={radius}
                      fill={isHovered ? layer.color : `${layer.color}20`}
                      stroke={layer.color}
                      strokeWidth={isHovered ? 3 : 2}
                      filter={isHovered ? 'url(#glow)' : undefined}
                      style={{ transition: 'all 0.2s ease' }}
                    />

                    {/* Neuron label (for input and output layers) */}
                    {layer.labels && layer.labels[neuronIndex] && (
                      <text
                        x={layerIndex === 0 ? pos.x - 18 : pos.x + 18}
                        y={pos.y + 4}
                        textAnchor={layerIndex === 0 ? 'end' : 'start'}
                        fill={isActive ? '#0f172a' : '#64748b'}
                        fontSize="10"
                        fontWeight={isHovered ? '700' : '500'}
                        style={{ transition: 'fill 0.2s' }}
                      >
                        {layer.labels[neuronIndex]}
                      </text>
                    )}
                  </g>
                )
              })}

              {/* "..." indicator for hidden layers */}
              {layer.neurons > layer.displayNeurons && (
                <text
                  x={x}
                  y={positions[positions.length - 1].y + 25}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="14"
                  fontWeight="bold"
                >
                  ⋮
                </text>
              )}

              {/* Layer name */}
              <text
                x={x}
                y={svgHeight - bottomPadding + 20}
                textAnchor="middle"
                fill={isActive ? layer.color : '#0f172a'}
                fontSize="11"
                fontWeight="600"
                style={{ transition: 'fill 0.2s' }}
              >
                {layer.name}
              </text>

              {/* Neuron count */}
              <text
                x={x}
                y={svgHeight - bottomPadding + 35}
                textAnchor="middle"
                fill={isActive ? layer.color : '#64748b'}
                fontSize="10"
                style={{ transition: 'fill 0.2s' }}
              >
                {layer.neurons} neurons
              </text>

              {/* Activation function */}
              <rect
                x={x - 28}
                y={svgHeight - bottomPadding + 42}
                width={56}
                height={18}
                rx={9}
                fill={isActive ? `${layer.color}20` : '#f1f5f9'}
                stroke={isActive ? layer.color : '#e2e8f0'}
                strokeWidth={1}
                style={{ transition: 'all 0.2s' }}
              />
              <text
                x={x}
                y={svgHeight - bottomPadding + 55}
                textAnchor="middle"
                fill={isActive ? layer.color : '#64748b'}
                fontSize="9"
                fontWeight="500"
                style={{ transition: 'fill 0.2s' }}
              >
                {layer.activation}
              </text>

              {/* Dropout label */}
              {layer.dropout && (
                <text
                  x={x}
                  y={svgHeight - bottomPadding + 72}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                >
                  Dropout: {(layer.dropout * 100).toFixed(0)}%
                </text>
              )}
            </g>
          )
        })}

        {/* Arrow indicators between layers */}
        {layers.map((_, i) => {
          if (i >= layers.length - 1) return null
          const x1 = layerSpacing * (i + 1) + 16
          const x2 = layerSpacing * (i + 2) - 16
          const midX = (x1 + x2) / 2
          const y = svgHeight - bottomPadding + 20

          return (
            <g key={`arrow-${i}`}>
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke="#cbd5e1"
                strokeWidth={1.5}
                markerEnd="url(#arrowhead)"
              />
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="8"
                  markerHeight="6"
                  refX="8"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 8 3, 0 6" fill="#cbd5e1" />
                </marker>
              </defs>
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs text-text-secondary">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#0ea5e9]" />
          <span>Input Features (12)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#6366f1]" />
          <span>Hidden Layer 1 (64)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#8b5cf6]" />
          <span>Hidden Layer 2 (32)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#a855f7]" />
          <span>Hidden Layer 3 (16)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#f97316]" />
          <span>Output Predictions (4)</span>
        </div>
      </div>
    </div>
  )
}
