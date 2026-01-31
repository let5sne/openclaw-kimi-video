# Kimi Video Plugin for OpenClaw

OpenClaw 插件，用于使用 Kimi K2.5 API 分析视频内容。

## 功能

- 分析本地视频文件或远程视频 URL
- 使用 Kimi K2.5 模型进行智能视频内容分析
- 支持自定义分析提示词
- 支持 kimi-coding（中国版）和 moonshot（国际版）两种 API

## 安装

将插件目录复制到 `~/.openclaw/extensions/kimi-video/`：

```bash
cd ~/.openclaw/extensions
git clone https://github.com/let5sne/openclaw-kimi-video.git kimi-video
```

## 配置

### 方式 1：使用 kimi-coding（中国版，推荐）

在 `openclaw.json` 中添加配置：

```json
{
  "plugins": {
    "entries": {
      "kimi-video": {
        "enabled": true,
        "config": {
          "apiKey": "sk-kimi-your-api-key",
          "model": "k2p5",
          "baseUrl": "https://api.kimi.com/coding"
        }
      }
    }
  }
}
```

或使用环境变量：
```bash
export KIMI_API_KEY="sk-kimi-your-api-key"
```

### 方式 2：使用 Moonshot（国际版）

```json
{
  "plugins": {
    "entries": {
      "kimi-video": {
        "enabled": true,
        "config": {
          "apiKey": "sk-your-moonshot-api-key",
          "model": "kimi-k2.5",
          "baseUrl": "https://api.moonshot.cn/v1"
        }
      }
    }
  }
}
```

或使用环境变量：
```bash
export MOONSHOT_API_KEY="sk-your-moonshot-api-key"
```

### 配置说明

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `apiKey` | API 密钥 | 从环境变量读取 |
| `model` | 模型 ID | `k2p5` (kimi-coding) / `kimi-k2.5` (moonshot) |
| `baseUrl` | API 基础 URL | `https://api.kimi.com/coding` |

## 使用

工具名称：`video_analyze`

参数：
- `videoPath` (可选): 本地视频文件路径
- `videoUrl` (可选): 远程视频 URL
- `prompt` (可选): 自定义分析提示词

注意：`videoPath` 和 `videoUrl` 至少提供一个。

### 示例

分析本地视频：
```json
{
  "videoPath": "/path/to/video.mp4"
}
```

分析远程视频：
```json
{
  "videoUrl": "https://example.com/video.mp4"
}
```

使用自定义提示词：
```json
{
  "videoUrl": "https://example.com/video.mp4",
  "prompt": "请分析这个视频中的主要人物和对话内容"
}
```

## 工具启用

由于这是插件工具，需要在 agent 配置中启用：

```json
{
  "agents": {
    "defaults": {
      "tools": {
        "allow": [
          "video_analyze"
        ]
      }
    }
  }
}
```

## 文件结构

```
~/.openclaw/extensions/kimi-video/
├── package.json           # 包配置
├── openclaw.plugin.json   # 插件清单
├── index.ts              # 插件入口
├── src/
│   ├── tool.ts           # video_analyze 工具实现
│   └── kimi-api.ts       # Kimi API 调用
└── README.md             # 本文件
```

## 依赖

- OpenClaw >= 2026.1.0
- Node.js >= 22.0.0

## API 参考

### kimi-coding（中国版）
- Base URL: https://api.kimi.com/coding
- 模型: k2p5
- 能力: video_in, image_in, thinking

### Moonshot（国际版）
- Base URL: https://api.moonshot.cn/v1
- 模型: kimi-k2.5
- 能力: video_in, image_in, thinking

## 许可证

MIT
