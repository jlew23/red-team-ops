import {
  Radar,
  RadarChart as RechartsRadar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

interface RadarChartProps {
  skills: Record<string, number>;
  color?: string;
}

export function RadarChart({ skills, color = "#ff0033" }: RadarChartProps) {
  const data = Object.entries(skills).map(([key, value]) => ({
    skill: key.replace(/([A-Z])/g, " $1").trim(),
    value,
    fullMark: 5,
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <RechartsRadar data={data}>
        <PolarGrid stroke="hsl(180 20% 15%)" />
        <PolarAngleAxis
          dataKey="skill"
          tick={{ fill: "hsl(180 20% 55%)", fontSize: 10, fontFamily: "JetBrains Mono" }}
        />
        <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
        <Radar
          name="Skills"
          dataKey="value"
          stroke={color}
          fill={color}
          fillOpacity={0.2}
          strokeWidth={2}
        />
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
