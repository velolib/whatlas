import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  XAxis,
  YAxis,
} from "recharts";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export type MessagesByWeekdayCardProps = {
  messagesByWeekday: chatAnalysisType["messagesByWeekday"];
  className?: string;
};

export const MessagesByWeekdayCard = ({
  messagesByWeekday,
  className,
}: MessagesByWeekdayCardProps) => {
  const processedChartData = messagesByWeekday.map((count, dayIdx) => ({
    day: DAY_NAMES[dayIdx],
    count,
  }));

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Messages by weekday</CardTitle>
          <CardDescription>
            Number of messages sent on each day of the week.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 overflow-y-auto">
        <ChartContainer
          config={{
            count: {
              label: "Messages",
              color: "var(--chart-1)",
            },
          }}
          className="w-full h-full py-6"
          style={{
            minHeight: `${Math.max(processedChartData.length * 80, 400)}px`,
          }}
        >
          <BarChart
            data={processedChartData}
            layout="vertical"
            margin={{
              right: 48,
              left: 72,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis dataKey="count" type="number" hide />
            <YAxis
              dataKey="day"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="count"
              fill="var(--chart-1)"
              radius={[4, 4, 4, 4]}
              isAnimationActive={true}
            >
              <LabelList
                dataKey="day"
                position="left"
                offset={8}
                className="fill-foreground"
                fontSize={12}
              />
              <LabelList
                dataKey="count"
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};
