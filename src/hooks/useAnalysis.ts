import { useQuery } from "@tanstack/react-query";
import type { AnalysisResult } from "@/workers/analysisWorker/types";

export function useAnalysis(file: File | null) {
  return useQuery<AnalysisResult | undefined>({
    queryKey: ["analysis", file?.name],
    queryFn: async () => {
      if (!file) return undefined;

      const worker = new Worker(
        new URL("../workers/analysisWorker/worker.ts", import.meta.url),
        { type: "module" },
      );

      // ✅ Read content depending on file type
      const isZip = file.name.endsWith(".zip");
      const content = isZip
        ? await file.arrayBuffer() // keep binary
        : await file.text(); // plain string

      return new Promise<AnalysisResult>((resolve, reject) => {
        worker.onmessage = (event) => {
          resolve(event.data);
          worker.terminate();
        };
        worker.onerror = (err) => {
          reject(err);
          worker.terminate();
        };

        worker.postMessage({ type: "analyze", content, isZip });
      });
    },
    enabled: !!file,
    staleTime: Infinity,
  });
}
