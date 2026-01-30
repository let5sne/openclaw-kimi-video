import type { ClawdbotPluginApi } from "openclaw/plugin-sdk";
import { registerVideoAnalyzeTool, type ToolConfig } from "./src/tool.js";

function resolveConfig(pluginConfig: unknown): ToolConfig {
  const raw =
    pluginConfig && typeof pluginConfig === "object" && !Array.isArray(pluginConfig)
      ? (pluginConfig as Record<string, unknown>)
      : {};

  // Get API key from config or environment variable
  const apiKey =
    typeof raw.apiKey === "string" && raw.apiKey.trim()
      ? raw.apiKey.trim()
      : process.env.MOONSHOT_API_KEY || "";

  if (!apiKey) {
    throw new Error(
      "Moonshot API key is required. Set it in plugin config or MOONSHOT_API_KEY environment variable."
    );
  }

  return {
    apiKey,
    model:
      typeof raw.model === "string" && raw.model.trim()
        ? raw.model.trim()
        : "kimi-k2.5",
    baseUrl:
      typeof raw.baseUrl === "string" && raw.baseUrl.trim()
        ? raw.baseUrl.trim()
        : "https://api.moonshot.cn/v1",
  };
}

const kimiVideoPlugin = {
  id: "kimi-video",
  name: "Kimi Video",
  description: "Video analysis plugin using Kimi K2.5 API",
  register(api: ClawdbotPluginApi) {
    try {
      const config = resolveConfig(api.pluginConfig);
      
      api.logger.info(`[kimi-video] Initializing with model: ${config.model}`);
      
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
