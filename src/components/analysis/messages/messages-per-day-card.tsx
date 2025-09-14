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
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import dayjs from "@/lib/dayjs";
import { eachMonthOfInterval } from "@/lib/utils";
import type { chatAnalysisType } from "@/workers/analysisWorker/types";

export type MessagesPerDayCardProps = {
  messagesPerDay: chatAnalysisType["messagesPerDay"];
  className?: string;
};

export function MessagesPerDayCard({
  messagesPerDay,
  className,
}: MessagesPerDayCardProps) {
  const generateTicks = () => {
    if (!messagesPerDay || messagesPerDay.length === 0) return [];
    const startDate = new Date(messagesPerDay[0].date);
    const endDate = new Date(messagesPerDay[messagesPerDay.length - 1].date);
    const monthsInterval = eachMonthOfInterval({
      start: startDate,
      end: endDate,
    });
    return monthsInterval
      .map((date) => {
        const monthStart = dayjs(date).startOf("month");
        const closestDataPoint = messagesPerDay.find((item) =>
          dayjs(item.date).isSame(monthStart, "month"),
        );
        return closestDataPoint?.date || date.toISOString().split("T")[0];
      })
      .filter(Boolean);
  };

  return (
    <Card className={`pt-0 h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Messages per day</CardTitle>
          <CardDescription>Number of messages sent each day.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 overflow-x-auto">
        <ChartContainer
          config={{
            count: {
              label: "Messages",
              color: "var(--chart-1)",
            },
          }}
          className="h-full xl:w-full lg:w-[200%] md:w-[400%] w-[600%]"
        >
          <AreaChart data={messagesPerDay}>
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
              dataKey="date"
              tickLine={false}
              axisLine={false}
              ticks={generateTicks()}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  year: "2-digit",
                })
              }
              interval={2}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="count"
              type="natural"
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
