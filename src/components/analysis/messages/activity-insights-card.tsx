import { Separator } from "../../ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../ui/card";

export type ActivityInsightsCardProps = {
  giniCoefficient: number;
  burstiness: number;
  className?: string;
};

export function ActivityInsightsCard({
  giniCoefficient,
  burstiness,
  className,
}: ActivityInsightsCardProps) {
  const numberFormatter = new Intl.NumberFormat("default", {
    maximumFractionDigits: 2,
  });

  const giniInterpretations = [
    {
      threshold: 1.0,
      label: "Perfect Inequality",
      description: "It's a monologue!",
    },
    {
      threshold: 0.9,
      label: "Extreme Inequality",
      description: "A small group of users send the vast majority of messages.",
    },
    {
      threshold: 0.7,
      label: "High Inequality",
      description: "A small group of users lead most of the conversation.",
    },
    {
      threshold: 0.5,
      label: "Moderate Inequality",
      description: "Some users are noticeably more active than others.",
    },
    {
      threshold: 0.3,
      label: "Low Inequality",
      description: "Most users are similarly active in the chat.",
    },
    {
      threshold: 0.1,
      label: "Near Perfect Equality",
      description: "Message distribution is almost even among users.",
    },
    {
      threshold: 0.0,
      label: "Perfect Equality",
      description: "All participants contribute equally to the conversation.",
    },
  ];

  const burstinessInterpretations = [
    {
      threshold: 0.75,
      label: "Highly Bursty",
      description:
        "Long inactive periods followed by rapid bursts of messages.",
    },
    {
      threshold: 0.5,
      label: "Bursty",
      description: "Clear bursts of activity with noticeable quiet times.",
    },
    {
      threshold: 0.25,
      label: "Slightly Bursty",
      description: "Some unevenness in activity, but not extreme.",
    },
    {
      threshold: 0.0,
      label: "Random / Neutral",
      description: "Activity resembles random fluctuations (Poisson-like).",
    },
    {
      threshold: -0.25,
      label: "Slightly Regular",
      description: "Message timing is somewhat uniform with mild variation.",
    },
    {
      threshold: -0.5,
      label: "Regular",
      description: "Users send messages at steady, consistent intervals.",
    },
    {
      threshold: -0.75,
      label: "Highly Regular",
      description: "Messages are evenly spaced, with almost no bursts.",
    },
    {
      threshold: -1.0,
      label: "Perfectly Regular",
      description:
        "Messages occur at exactly equal intervals (theoretical case).",
    },
  ];

  const giniInterpretation =
    giniInterpretations.find((i) => giniCoefficient >= i.threshold) ||
    giniInterpretations[0];

  const burstinessInterpretation =
    burstinessInterpretations.find((i) => burstiness >= i.threshold) ||
    burstinessInterpretations[0];

  return (
    <Card className={`pt-0 h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-6 sm:flex-row flex-shrink-0">
        <div className="flex flex-col flex-1 gap-1">
          <CardTitle>Activity insights</CardTitle>
          <CardDescription>Analysis based on chat activity.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 min-h-0 space-y-6">
        <div className="flex items-center justify-around">
          <div className="text-center space-y-2">
            <div className="text-4xl font-bold">
              {numberFormatter.format(giniCoefficient)}
            </div>
            <p className="text-sm text-muted-foreground">Gini Coefficient</p>
          </div>
          <div className="text-center space-y-2">
            <div className="text-4xl font-bold">
              {numberFormatter.format(burstiness)}
            </div>
            <p className="text-sm text-muted-foreground">Burstiness</p>
          </div>
        </div>
        <Separator />
        <div className="flex flex-col items-center justify-start gap-6 grow">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              {giniInterpretation.label}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {giniInterpretation.description}
            </p>
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              {burstinessInterpretation.label}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {burstinessInterpretation.description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
