import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function RevenueChart({ data }) {
  const points = data?.length ? data : [{ label: '', value: 0 }]
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#eadfce" strokeDasharray="4 6" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6a7282', fontSize: 12 }}
          />
          <YAxis
            domain={['auto', 'auto']}
            tickFormatter={(value) => `${value}`}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6a7282', fontSize: 12 }}
            width={36}
          />
          <Tooltip
            formatter={(value) => [`${value}$`, 'Revenue']}
            contentStyle={{ borderRadius: 12, border: 0, boxShadow: '0 8px 24px rgba(28,10,61,0.12)' }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#7b39fd"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: '#7b39fd' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
