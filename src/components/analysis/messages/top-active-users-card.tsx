import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../ui/select";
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
import { useState } from "react";
import { useTransition } from "react";

export type TopActiveUsersCardProps = {
  topMessage: chatAnalysisType["topMessage"];
  topMedia: chatAnalysisType["topMedia"];
  className?: string;
};

export function TopActiveUsersCard({
  topMessage,
  topMedia,
  className,
}: TopActiveUsersCardProps) {
  const [highlightedSortBy, setHighlightedSortBy] = useState<
    "topMessage" | "topMedia" | "total"
  >("total");
  const [activeSortBy, setActiveSortBy] = useState<
    "topMessage" | "topMedia" | "total"
  >("total");
  const [, startTransition] = useTransition();

  // Prepare chart data without rank first
  let processedChartData = topMessage.map((item) => ({
    user: item.user,
    messageCount: item.messageCount,
    mediaCount:
      topMedia.find((media) => media.user === item.user)?.mediaCount || 0,
    totalCount:
      item.messageCount +
      (topMedia.find((media) => media.user === item.user)?.mediaCount || 0),
  }));

  // Sort the data using the activeSortBy state
  processedChartData.sort((a, b) => {
    if (activeSortBy === "topMessage") {
      return b.messageCount - a.messageCount;
    }
    if (activeSortBy === "topMedia") {
      return b.mediaCount - a.mediaCount;
    }
    return b.totalCount - a.totalCount;
  });

  // Assign rank after sorting
  processedChartData = processedChartData.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Top active users</CardTitle>
          <CardDescription>
            Top users based on messages and media sent
          </CardDescription>
        </div>

        <Select
          value={highlightedSortBy}
          onValueChange={(value) => {
            setHighlightedSortBy(value as "topMessage" | "topMedia" | "total");
            startTransition(() =>
              setActiveSortBy(value as "topMessage" | "topMedia" | "total"),
            );
          }}
        >
          <SelectTrigger
            className="hidden w-[160px] rounded-lg sm:ml-auto sm:flex"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Total activity" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="total" className="rounded-lg">
              Sort by total
            </SelectItem>
            <SelectItem value="topMessage" className="rounded-lg">
              Sort by messages
            </SelectItem>
            <SelectItem value="topMedia" className="rounded-lg">
              Sort by media
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 overflow-y-auto">
        <ChartContainer
          config={{
            messageCount: {
              label: "Messages",
              color: "var(--chart-1)",
            },
            mediaCount: {
              label: "Media",
              color: "var(--chart-2)",
            },
          }}
          className="w-full h-full py-6"
          style={{
            minHeight: `${Math.max(processedChartData.length * 48, 400)}px`,
          }}
        >
          <BarChart
            accessibilityLayer
            data={processedChartData}
            layout="vertical"
            className="mr-32"
            margin={{
              right: 96,
              left: 32,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="user"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
            />
            <XAxis dataKey="messageCount" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="mediaCount"
              layout="vertical"
              fill="var(--chart-2)"
              radius={[4, 0, 0, 4]}
              stackId={"a"}
              isAnimationActive={true}
            >
              <LabelList
                dataKey="rank"
                position="left"
                offset={8}
                className="fill-foreground"
                fontSize={12}
                formatter={(value: number) => `#${value}`}
              />
            </Bar>
            <Bar
              dataKey="messageCount"
              layout="vertical"
              fill="var(--chart-1)"
              radius={[0, 4, 4, 0]}
              stackId={"a"}
              isAnimationActive={true}
            >
              <LabelList
                dataKey="user"
                position="right"
                offset={8}
                className="fill-foreground w-16"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
