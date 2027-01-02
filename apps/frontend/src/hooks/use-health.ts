import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { fetchJson } from "@/lib/api";

const healthSchema = z.object({
  status: z.literal("ok"),
  service: z.literal("retail-core-backend"),
});

export type HealthResponse = z.infer<typeof healthSchema>;

export function useHealth() {
  return useQuery({
    queryKey: ["backend", "health"],
    queryFn: async ({ signal }): Promise<HealthResponse> => {
      const response = await fetchJson("health", signal);
      const result = healthSchema.safeParse(response);
      if (!result.success) throw new Error("Invalid health response");
      return result.data;
    },
    staleTime: 30_000,
    retry: false,
    networkMode: "always",
    refetchOnWindowFocus: false,
  });
}
