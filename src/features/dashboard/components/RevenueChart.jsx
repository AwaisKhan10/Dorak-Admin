import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function niceCeiling(value) {
  if (!Number.isFinite(value) || value <= 0) return 20
  if (value <= 5) return 5
  if (value <= 10) return 10
  if (value <= 20) return 20
  if (value <= 50) return 50
  if (value <= 100) return 100
  const magnitude = 10 ** Math.floor(Math.log10(value))
  return Math.ceil(value / magnitude) * magnitude
}

function buildTicks(max) {
  const step = max / 4
  return [0, 1, 2, 3, 4].map((index) => Math.round(step * index))
}

function formatAxis(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k$`
  return `${value}$`
}

export function RevenueChart({ data }) {
  const points = data?.length ? data : [{ label: '', value: 0 }]
  const maxValue = Math.max(...points.map((point) => Number(point.value) || 0), 0)
  const yMax = niceCeiling(maxValue)
  const ticks = buildTicks(yMax)

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 12, right: 12, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7b39fd" stopOpacity={0.28} />
              <stop offset="55%" stopColor="#7b39fd" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#7b39fd" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#ebe3d4" strokeDasharray="5 7" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6a7282', fontSize: 12, fontWeight: 500, fontFamily: 'General Sans, sans-serif' }}
            dy={6}
          />
          <YAxis
            domain={[0, yMax]}
            ticks={ticks}
            tickFormatter={formatAxis}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6a7282', fontSize: 12, fontWeight: 500, fontFamily: 'General Sans, sans-serif' }}
            width={44}
          />
          <Tooltip
            cursor={{ stroke: '#cbb6f5', strokeWidth: 1, strokeDasharray: '4 4' }}
            formatter={(value) => [`$${Number(value).toLocaleString('en-US')}`, 'Revenue']}
            labelFormatter={(label) => String(label || '')}
            contentStyle={{
              borderRadius: 14,
              border: 0,
              boxShadow: '0 10px 28px rgba(28,10,61,0.14)',
              padding: '10px 14px',
              fontFamily: 'General Sans, sans-serif',
              fontWeight: 500,
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#7b39fd"
            strokeWidth={3}
            fill="url(#revenueFill)"
            dot={false}
            activeDot={{ r: 6, fill: '#7b39fd', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
