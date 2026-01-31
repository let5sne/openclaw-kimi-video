import { readFile, stat } from "fs/promises";
import { execSync } from "child_process";
import { tmpdir } from "os";
import { join } from "path";

export interface KimiVideoConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface VideoAnalyzeRequest {
  videoPath?: string;
  videoUrl?: string;
  prompt?: string;
}

export interface VideoAnalyzeResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

const DEFAULT_PROMPT = "请详细分析这个视频的内容，包括：1. 视频主题 2. 画面内容 3. 关键信息";

export class KimiVideoAnalyzer {
  private config: KimiVideoConfig;

  constructor(config: KimiVideoConfig) {
    this.config = config;
  }

  async analyzeVideo(request: VideoAnalyzeRequest): Promise<VideoAnalyzeResponse> {
    const { videoPath, videoUrl, prompt = DEFAULT_PROMPT } = request;

    if (!videoPath && !videoUrl) {
      throw new Error("Either videoPath or videoUrl must be provided");
    }

    // Use kimi CLI for video analysis (it handles video_in properly)
    if (videoPath) {
      return this.analyzeWithKimiCli(videoPath, prompt);
    } else if (videoUrl) {
      // Download URL to temp file first
      const tempPath = join(tmpdir(), `kimi-video-${Date.now()}.mp4`);
      execSync(`curl -sL "${videoUrl}" -o "${tempPath}"`);
      const result = await this.analyzeWithKimiCli(tempPath, prompt);
      execSync(`rm -f "${tempPath}"`);
      return result;
    }

    throw new Error("No video source provided");
  }

  private async analyzeWithKimiCli(
    filePath: string,
    prompt: string
  ): Promise<VideoAnalyzeResponse> {
    // Verify file exists
    const stats = await stat(filePath);
    if (!stats.isFile()) {
      throw new Error("Path is not a file");
    }

    // Copy to /tmp for kimi to access
    const tempPath = join(tmpdir(), `video-${Date.now()}.mp4`);
    execSync(`cp "${filePath}" "${tempPath}"`);

    try {
      // Use kimi CLI with --quiet for clean output
      const cmd = `cd /tmp && kimi -w /tmp -y -p "${prompt.replace(/"/g, '\\"')} 文件路径: ${tempPath}" --print --final-message-only 2>&1`;
      
      const output = execSync(cmd, {
        encoding: "utf-8",
        timeout: 120000, // 2 minutes timeout
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      });

      // Clean up temp file
      execSync(`rm -f "${tempPath}"`);

      return {
        content: output.trim(),
        usage: undefined, // kimi CLI doesn't expose token usage
      };
    } catch (error) {
      // Clean up on error
      execSync(`rm -f "${tempPath}"`).toString();
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Kimi CLI error: ${errorMessage}`);
    }
  }
}

export function createKimiVideoAnalyzer(config: KimiVideoConfig): KimiVideoAnalyzer {
  return new KimiVideoAnalyzer(config);
}
