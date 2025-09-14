import type { chatAnalysisType } from "@/workers/analysisWorker/types";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

export type MinutelyActivityCardProps = {
  messagesPerTime: chatAnalysisType["messagesPerTime"];
  className?: string;
};

export function MinutelyActivityCard({
  className,
  messagesPerTime,
}: MinutelyActivityCardProps) {
  // Generate ticks for each hour ("00:00", "01:00", ..., "23:00")
  const hourTicks = Array.from(
    { length: 24 },
    (_, i) => `${i.toString().padStart(2, "0")}:00`,
  );

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Minutely activity</CardTitle>
          <CardDescription>
            Messages sent per minute of the day.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 py-8 overflow-x-auto">
        <ChartContainer
          config={{
            count: {
              label: "Messages",
              color: "var(--chart-1)",
            },
          }}
          className="h-full xl:w-full lg:w-[200%] md:w-[400%] w-[600%]"
        >
          <AreaChart data={messagesPerTime}>
            <defs>
              <linearGradient id="fillMessages" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--chart-1)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--chart-1)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={true} />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              ticks={hourTicks}
              tickFormatter={(value) => value}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={32}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => value}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="count"
              type="monotone"
              fill="url(#fillMessages)"
              stroke="var(--chart-1)"
              strokeWidth={2}
              stackId="a"
              isAnimationActive={true}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
