import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  CartesianGrid,
  YAxis,
  XAxis,
  Bar,
  LabelList,
  BarChart,
} from "recharts";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";

export type TopActiveDaysCardProps = {
  topMostMessagesDay: chatAnalysisType["topMostMessagesDay"];
  className?: string;
};

export function TopActiveDaysCard({
  topMostMessagesDay,
  className,
}: TopActiveDaysCardProps) {
  const processedChartData = topMostMessagesDay.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Top active days</CardTitle>
          <CardDescription>Top days with the most messages</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 flex flex-col w-full overflow-auto">
        <ChartContainer
          config={{
            count: {
              label: "Messages",
              color: "var(--chart-1)",
            },
          }}
          className="w-full h-full py-6"
          style={{
            minHeight: `${Math.max(topMostMessagesDay.length * 48, 400)}px`,
          }}
        >
          <BarChart
            accessibilityLayer
            data={processedChartData}
            layout="vertical"
            margin={{
              right: 64,
              left: 32,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="date"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="count" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="count"
              layout="vertical"
              fill="var(--chart-1)"
              radius={4}
              isAnimationActive={true}
            >
              <LabelList
                dataKey="date"
                position="right"
                offset={8}
                className="fill-foreground"
                formatter={(value: string | number) =>
                  new Date(value).toISOString().split("T")[0]
                }
              />
              <LabelList
                dataKey="rank"
                position="left"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `#${value}`}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
