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

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export type MessagesByMonthCardProps = {
  messagesByMonth: chatAnalysisType["messagesByMonth"];
  className?: string;
};

export const MessagesByMonthCard = ({
  messagesByMonth,
  className,
}: MessagesByMonthCardProps) => {
  const processedChartData = messagesByMonth.map((count, monthIdx) => ({
    month: MONTH_NAMES[monthIdx],
    count,
  }));

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Messages by month</CardTitle>
          <CardDescription>
            Number of messages sent on each month of the year.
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
            minHeight: `${Math.max(processedChartData.length * 48, 400)}px`,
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
              dataKey="month"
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
                dataKey="month"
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
