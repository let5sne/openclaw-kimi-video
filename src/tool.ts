import type { ClawdbotPluginApi } from "openclaw/plugin-sdk";
import {
  KimiVideoAnalyzer,
  createKimiVideoAnalyzer,
  type KimiVideoConfig,
  type VideoAnalyzeRequest,
} from "./kimi-api.js";

// Use plain JSON schema instead of TypeBox
const VideoAnalyzeToolSchema = {
  type: "object",
  properties: {
    videoPath: {
      type: "string",
      description: "Local file path to the video file to analyze",
    },
    videoUrl: {
      type: "string",
      description: "URL of the video to analyze",
    },
    prompt: {
      type: "string",
      description: "Custom prompt for video analysis (optional)",
    },
  },
};

export interface ToolConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}

export function registerVideoAnalyzeTool(
  api: ClawdbotPluginApi,
  config: ToolConfig
) {
  const analyzer = createKimiVideoAnalyzer({
    apiKey: config.apiKey,
    model: config.model,
    baseUrl: config.baseUrl,
  });

  api.registerTool({
    name: "video_analyze",
    label: "Video Analysis",
    description:
      "Analyze video content using Kimi K2.5 AI. Provide either a local file path (videoPath) or a URL (videoUrl). The tool will analyze the video and return detailed information about its content, scenes, objects, and key events.",
    parameters: VideoAnalyzeToolSchema,
    async execute(_toolCallId, params) {
      const json = (payload: unknown) => ({
        content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
        details: payload,
      });

      try {
        const request: VideoAnalyzeRequest = {
          videoPath: params.videoPath,
          videoUrl: params.videoUrl,
          prompt: params.prompt,
        };

        const result = await analyzer.analyzeVideo(request);

        return json({
          success: true,
          analysis: result.content,
          usage: result.usage,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        return json({
          success: false,
          error: errorMessage,
        });
      }
    },
  });
}
