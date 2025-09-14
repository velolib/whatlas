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

export type TopConversationStartersCardProps = {
  topConversationStarters: chatAnalysisType["topConversationStarters"];
  className?: string;
};

export function TopConversationStartersCard({
  topConversationStarters,
  className,
}: TopConversationStartersCardProps) {
  const processedChartData = topConversationStarters.map((item, idx) => ({
    user: item.user,
    messageCount: item.count,
    rank: idx + 1,
  }));

  return (
    <Card className={`pt-0 flex flex-col pb-0 gap-0 ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>Top conversation starters</CardTitle>
          <CardDescription>
            Users who started the most conversations.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 pt-0 overflow-y-auto">
        <ChartContainer
          config={{
            messageCount: {
              label: "Conversations",
              color: "var(--chart-1)",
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
              dataKey="messageCount"
              layout="vertical"
              fill="var(--chart-1)"
              radius={[4, 4, 4, 4]}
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
