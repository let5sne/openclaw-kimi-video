import type { ClawdbotPluginApi } from "openclaw/plugin-sdk";
import { registerVideoAnalyzeTool, type ToolConfig } from "./src/tool.js";

function resolveConfig(pluginConfig: unknown): ToolConfig {
  const raw =
    pluginConfig && typeof pluginConfig === "object" && !Array.isArray(pluginConfig)
      ? (pluginConfig as Record<string, unknown>)
      : {};

  // Get API key from config or environment variable
  // Support both KIMI_API_KEY (kimi-coding) and MOONSHOT_API_KEY (legacy)
  const apiKey =
    typeof raw.apiKey === "string" && raw.apiKey.trim()
      ? raw.apiKey.trim()
      : process.env.KIMI_API_KEY || 
        process.env.KIMICODE_API_KEY ||
        process.env.MOONSHOT_API_KEY || "";

  if (!apiKey) {
    throw new Error(
      "Kimi API key is required. Set it in plugin config or KIMI_API_KEY / MOONSHOT_API_KEY environment variable."
    );
  }

  // Determine base URL and model based on configuration
  const baseUrl =
    typeof raw.baseUrl === "string" && raw.baseUrl.trim()
      ? raw.baseUrl.trim()
      : "https://api.kimi.com/coding"; // Default to kimi-coding

  // Use k2p5 for kimi-coding, kimi-k2.5 for moonshot
  const defaultModel = baseUrl.includes("kimi.com") ? "k2p5" : "kimi-k2.5";
  const model =
    typeof raw.model === "string" && raw.model.trim()
      ? raw.model.trim()
      : defaultModel;

  return {
    apiKey,
    model,
    baseUrl,
  };
}

const kimiVideoPlugin = {
  id: "kimi-video",
  name: "Kimi Video",
  description: "Video analysis plugin using Kimi K2.5 API (supports both kimi-coding and moonshot)",
  register(api: ClawdbotPluginApi) {
    try {
      const config = resolveConfig(api.pluginConfig);
      
      api.logger.info(`[kimi-video] Initializing with model: ${config.model} (${config.baseUrl})`);
      
      registerVideoAnalyzeTool(api, config);
      
      api.logger.info("[kimi-video] Video analyze tool registered successfully");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      api.logger.error(`[kimi-video] Failed to initialize: ${errorMessage}`);
      throw err;
    }
  },
};

export default kimiVideoPlugin;
export { registerVideoAnalyzeTool };
