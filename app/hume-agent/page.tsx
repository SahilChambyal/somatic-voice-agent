import { fetchAccessToken } from "hume";
import HumeClient from "@/components/hume-client";

export default async function HumeAgentPage() {
  const accessToken = await fetchAccessToken({
    apiKey: String(process.env.HUME_API_KEY),
    secretKey: String(process.env.HUME_SECRET_KEY),
  });

  if (!accessToken) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
        <div className="p-4 rounded-lg bg-red-50 text-red-900 border border-red-200">
          <h2 className="font-semibold">Configuration Error</h2>
          <p className="text-sm mt-1">
            Failed to fetch access token. Please check your HUME_API_KEY and HUME_SECRET_KEY environment variables.
          </p>
        </div>
      </div>
      //Checking
    );
  }

  const systemPrompt = process.env.HUME_SYSTEM_PROMPT;
  const configId = process.env.HUME_CONFIG_ID;

  return <HumeClient accessToken={accessToken} systemPrompt={systemPrompt} configId={configId} />;
}
