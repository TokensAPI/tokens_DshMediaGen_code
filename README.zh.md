# @tokensapi/dsh-media-gen

面向 DeepSeek Harness 的上下文感知 TokensAPI 图片与视频生成插件。

本包发布在 `@tokensapi` npm scope 下，基于上游 [`@tokens/dsh-media-gen`](https://github.com/TokensAPI/tokens_DshMediaGen_code) 项目继续开发。

## 兼容性

版本 `0.3.16` 声明支持以下 TokensCowork 运行时，无需设置版本豁免：

- TokensCowork `0.7.19`：DSH `0.2.1-rc.2`、Cordis `4.0.5`、React 18。
- TokensCowork `0.8.3`：DSH `0.2.3-alpha.4`、Cordis `4.2.0-alpha.3`、React 19。
- TokensCowork `0.8.6`：DSH `0.3.0-rc.3`、Cordis `4.2.1`。
- 原有 DSH `0.1.0-rc.8`、`0.1.3-alpha.1` 和 `^0.1.5-rc.2` 的兼容声明保留。
- Node.js `^22.19.0 || >=24.0.0`

客户端包不需要已经废弃、且 TokensCowork 0.5.1 不再提供的 `@deepseek-ai/dsh-client-runtime` peer。其他 DSH 预发布版本线尚未承诺兼容。

## 功能

- 文生图，支持一次生成 1、2 或 4 张；
- 图片编辑（`qwen_image`、H3 Image 和 Image2.6；`z_image_turbo` 仅支持文生图）；
- 文生视频；
- 图生视频、参考图视频和首尾帧视频；
- 图片保存为 DSH 会话附件并内联展示；
- 视频内联播放，并可按需下载；
- 任务超时后查询并恢复结果；
- 引导式媒体参数向导；
- 向导、确认摘要和图片/视频结果卡片内置中英文，并自动跟随 TokensCowork 当前语言；
- 插件市场名称和简介内置中英文，并跟随 TokensCowork 当前语言展示；
- 可选提示词增强。

## 视频模型

| 模型 | 时长 | 分辨率 | 生成音频 |
| --- | --- | --- | --- |
| `minimax_h3` | 5、10 秒 | `480p`、`720p` | 强制开启，不能关闭 |
| `ltx_2_5` | 5、10 秒 | `720p`、`1080p` | 强制开启，不能关闭 |

LTX 2.5 不支持 `1440p`，插件不会显示或提交该分辨率。`0.3.14` 已从向导和生成工具移除 LTX 2.3 与两个 Seedance 模型。旧配置若将已移除的模型设为默认值，加载时会在内存中改用 MiniMax H3；明确指定已移除模型的请求会被拒绝，历史任务中的旧模型参数需要重新选择。已有任务 ID 仍可查询恢复。

## 图片模型

| 模型 | 文生图 | 图生图／图片编辑 | 输出选项 |
| --- | --- | --- | --- |
| `z_image_turbo` | 支持 | 不支持 | 保留原有比例、数量选项 |
| `qwen_image` | 支持 | 支持 | 保留原有比例、数量选项 |
| `minimax_h3_image` | 支持 | 支持 | 七种比例；`1k`／`2k`，默认 `2k` |
| `gpt-image-2.6-sunburst` | 支持 | 支持 | 精确比例 `1:1`、`3:2`、`2:3` |
| `gpt-image-2.6-flare` | 支持 | 支持 | 精确比例 `1:1`、`3:2`、`2:3` |

所有图片模型沿用 1／2／4 张的数量选择和单张参考图编辑流程。H3 Image 支持 `1:1`、`16:9`、`9:16`、`4:3`、`3:4`、`3:2`、`2:3`；确认后的分辨率必须原样传给最终工具。Image2.6 固定使用 PNG、`quality: auto`、`complexity: high`，不展示分辨率选择。新模型复用现有上传、确认、取消、任务恢复、内联展示和下载流程；实际可用性及权限以 TokensAPI 账户为准。

最终工具漏传可选参数时，插件只从同一会话、同一用户请求、同一生成类型的有效向导确认中补回原值。例如选了 H3 Image 的 `1k` 就补 `1k`，不会套用默认 `2k`；选定的模型、参考图和视频首尾帧也会保留。显式传入不同值时仍会在上传和提交前拦截。取消、过期、缺失或其他请求的确认记录不能用于补参；工具声明中的必填字段仍必须提供。

## 隐私

TokensAPI 生产任务接口要求参考图片是公开可访问的 HTTPS URL。插件不会把本地图片上传到 `uguu.se`、`tmpfiles.org` 或其他第三方临时图床。

本地图片和当前对话中的 DSH 图片附件使用第一方存储上传，不经过第三方临时图床。从 `0.3.5` 开始，默认使用现有 TokensAPI API Key 调用 `/v1/assets/images`，校验返回的上传方法、签名请求头、有效期和 HTTPS URL，再由 TokensCowork Host 将原始图片字节直接上传到 `upload_url`。API Key 不会发送给 S3，上传不允许自动重定向；只有 S3 返回成功的 2xx 后，插件才会把 `access_url` 提交给图片或视频模型。也可以配置 `storageBackend: r2`，通过 S3 Signature V4 将图片直接上传到自己的 Cloudflare R2/S3 兼容存储。聊天附件始终通过 DSH 官方 `attachments.readImage()` 接口读取和校验，不暴露或猜测用户原始文件路径。

## 分发与安装

### TokensCowork 组织内部安装

从 TokensAPI 私有 Registry 安装：

```bash
npm install @tokensapi/dsh-media-gen@0.3.16 --registry=https://npm.tokensapi.ai/
```

### 打包方：生成可分发安装包

在插件源码目录执行：

```bash
npm run pack:dry
npm pack
```

`pack:dry` 会先执行 TypeScript 检查、测试、Host/Client 构建以及 npm 包内容预检。`npm pack` 随后生成类似下面的安装包：

```text
tokens-dsh-media-gen-<版本号>.tgz
```

只需把这个 `.tgz` 文件发给其他用户，不要复制整个 `node_modules`。安装包不应包含任何 API Key、账户令牌或个人绝对路径；每位用户都应配置自己的凭据。

### 使用方：安装 `.tgz`

安装前先完全退出 TokensHarness。假设安装包位于下载目录，在目标机器执行：

```bash
cd ~/.dsh/profiles
npm install ~/Downloads/tokens-dsh-media-gen-<版本号>.tgz
```

也可以使用 pnpm：

```bash
cd ~/.dsh/profiles
pnpm add ~/Downloads/tokens-dsh-media-gen-<版本号>.tgz
```

安装后，包通常位于：

```text
~/.dsh/profiles/node_modules/@tokensapi/dsh-media-gen
```

如果目标机器使用其他 DSH profile，应在实际启用的 profile 目录中安装，不能仅凭目录名称推断当前 profile。

### 注册插件

在目标 DSH profile 的 `cordis.patch.yml` 中注册：

```yaml
- insert:
    - id: media-gen
      name: '@tokensapi/dsh-media-gen'
```

如果文件中已经存在同一个 `insert` 列表，可把 `media-gen` 加入现有列表，避免创建冲突或重复的 YAML 结构。插件包本身也包含 `cordis.patch.yml`，支持 DSH bundle 安装机制。

最简配置就是上面的注册项。需要覆盖默认值时，可增加 `config`：

```yaml
- insert:
    - id: media-gen
      name: '@tokensapi/dsh-media-gen'
      config:
        defaultImageModel: minimax_h3_image
        defaultEditModel: qwen_image
        defaultVideoModel: minimax_h3
        enhanceEnabled: true
```

不要复制其他电脑的 `outputDir` 等绝对路径；省略 `outputDir` 时，插件会自动使用当前用户的 `~/Downloads/dsh-media-gen`。

### 重启和安装验证

安装、注册和凭据配置完成后，完全退出并重新打开 TokensHarness。只刷新页面不一定会重新加载 Host 插件。

在新对话中依次测试：

```text
我要生图
我要编辑图片
我要生成视频
```

文生图模型步骤应显示：

- `z_image_turbo`
- `qwen_image`
- `minimax_h3_image（推荐）`
- `gpt-image-2.6-sunburst`
- `gpt-image-2.6-flare`

图片编辑应包含 `qwen_image（推荐）` 和上述三个新模型；视频模型固定显示为 `minimax_h3（推荐）`、`ltx_2_5`。默认文生图为 H3 Image（`minimax_h3_image`），默认图片编辑为 `qwen_image`，默认视频为 H3（`minimax_h3`）。只有模型选择中的默认模型显示普通文本 `（推荐）`；其他选项不显示推荐标记。选择推荐模型时，最终工具调用不显式传入 `model`，由插件当前配置决定模型。

### 常见安装问题

1. 确认 DSH 和 Node.js 版本符合“兼容性”章节；
2. 确认安装包安装到了当前实际启用的 DSH profile；
3. 确认 `cordis.patch.yml` 的 YAML 缩进正确且插件没有重复注册；
4. 确认已经完全重启 TokensHarness，而不是只刷新页面；
5. 确认凭据名称准确，例如 `TOKENSAPI_API_KEY`；
6. 不要把打包方电脑上的绝对路径复制到目标机器；
7. 若文生图可用但本地图片编辑失败，检查“本地图片上传凭据”配置。

## 凭据

必须在 DSH credentials 中配置：

```text
TOKENSAPI_API_KEY
```

提示词增强默认开启，并默认复用现有的 `TOKENSAPI_API_KEY`，通过 `https://tokensapi.ai/v1` 的 `deepseek-v4-flash` 模型增强图片和视频 Prompt，不需要额外配置 `DEEPSEEK_API_KEY`。如需使用其他兼容 OpenAI Chat Completions 的增强服务，可覆盖 `enhanceApiKeyEnv`、`enhanceBaseURL` 和 `enhanceModel`。

插件只发布一个双语安装包，不拆分中文包和英文包。TokensCowork 切换语言后，插件的向导、确认摘要、按钮以及图片/视频结果卡片会跟随切换。翻译只作用于显示层，回传给 Host 的选项值保持稳定，因此不会因为切换语言而改变模型选择、确认结果或生成参数。

从 `0.3.13` 开始，安装包通过 `tokenscowork.displayName` 和 `tokenscowork.summary` 提供插件市场名称及简介的中英文文案。支持此机制的 Community Plugin Market 服务读取已发布包的元数据，按请求语言选择显示文本；发布后可能需要等待目录缓存过期并刷新市场。此过程不会自动升级用户本地已安装的插件。

从 `0.3.5` 开始，本地图片和对话附件上传默认复用同一个 `TOKENSAPI_API_KEY`，不需要额外配置账户访问令牌或用户 ID：

```yaml
- insert:
    - id: media-gen
      name: '@tokensapi/dsh-media-gen'
      config:
        uploadAuthMode: api_key
```

如果已有私有部署仍使用旧 `/api/aigc/presign` 和账户鉴权，可以显式保留兼容配置：

```yaml
- insert:
    - id: media-gen
      name: '@tokensapi/dsh-media-gen'
      config:
        imageUploadURL: https://tokensapi.ai/api/aigc/presign
        uploadAuthMode: account
        accountAccessTokenEnv: TOKENSAPI_ACCOUNT_ACCESS_TOKEN
        accountUserId: "你的数字用户ID"
```

不要把自己的 API Key、账户令牌或用户 ID 写进安装包后分享给别人。

## 默认配置

```yaml
baseURL: https://tokensapi.ai/v1
apiKeyEnv: TOKENSAPI_API_KEY
outputDir: <用户主目录>/Downloads/dsh-media-gen
pollIntervalMs: 5000
maxPollMs: 720000
defaultImageModel: minimax_h3_image
defaultEditModel: qwen_image
defaultVideoModel: minimax_h3
enhanceEnabled: true
enhanceApiKeyEnv: TOKENSAPI_API_KEY
enhanceBaseURL: https://tokensapi.ai/v1
enhanceModel: deepseek-v4-flash
allowLocalImageInput: true
maxInputImageBytes: 31457280
imageUploadURL: https://tokensapi.ai/v1/assets/images
uploadAuthMode: api_key
accountAccessTokenEnv: TOKENSAPI_ACCOUNT_ACCESS_TOKEN
accountUserId: ""
storageBackend: presign
r2Endpoint: ""
r2Region: auto
r2AccessKeyEnv: R2_ACCESS_KEY_ID
r2SecretKeyEnv: R2_SECRET_ACCESS_KEY
r2Bucket: ""
r2CdnBase: ""
r2PathPrefix: inputs
```

可以在 profile 中覆盖配置：

```yaml
- insert:
    - id: media-gen
      name: '@tokensapi/dsh-media-gen'
      config:
        outputDir: /your/media/output
        enhanceEnabled: true
```

不要复制其他电脑的绝对路径。

## 媒体向导

图片生成、图片编辑和视频生成前都要调用上下文感知向导。调用方应先把用户已经提供或可无歧义推断的 Prompt、聊天附件、模型、比例、数量、时长、分辨率和增强偏好放入 `known`。完成必要的历史复用选择后，向导始终展示提示词卡片：已有内容完整显示，默认选中“使用当前提示词”，点击直接继续；也可以输入修改后的多行提示词并点“下一步”。没有提示词时必须先填写。随后补问缺失参数，增强后的 Prompt 仍显示前后对照供选择。单选选项点击后立即前进，每组最后一项也直接提交，不需要再点确认；默认高亮、空格／回车、下一步和跳过仍可使用。所有必需参数选完后直接生成，不再展示最终参数复核页。参考图或首尾帧缺失时，若当前对话有图片，则提供明确的附件选项和默认高亮；没有可用素材时仍需填写真实输入。模型以 H3 Image、Image 2.6 Flare 等名称显示，API 模型 ID 不变。选择插件默认模型时，生成工具不传 `model`；只有用户明确选择具体模型时才传入。

图片生成、图片编辑和视频生成都会从工具开始执行时在聊天区域显示“生成中…”。前台轮询超时但后台仍在处理的任务会继续显示处理中并保留任务 ID。S3 视频通过插件 Host 的 TLS 1.2 流式路由播放，支持分段读取和 HEAD，不自动把完整视频保存到本地；“重试播放”只重新加载已有结果，不会重新生成。

从 `0.3.4` 开始，本次请求参数与历史任务候选参数严格分开。用户只说“再生成一个”且上一次同类型任务存在可复用内容时，向导会分别询问是否复用历史 Prompt、参考图/首尾帧和生成参数；任何未确认的历史值都不会合并。本次请求明确给出的值始终优先。用户明确说“再来一个一样的”“其他参数不变”或“不要沿用之前内容”时，可以直接记录对应类别的复用或重置决定，不重复询问。

询问是否增强 Prompt 时，界面会完整展示当前待处理 Prompt，并标明来源为“本次输入”“根据当前请求推断”“向导中填写”或“历史任务复用”。选择增强后仍会继续展示原始 Prompt 与增强后 Prompt 的完整对比；选择保持原文则直接进入模型和参数步骤。

从 `0.3.4` 开始，同一次仍处于“提交状态未知”或“任务运行中”的生成请求会在插件进程内复用同一个幂等操作。网络中断和 HTTP 429 只允许使用原来的 `Idempotency-Key` 恢复；一旦获得 `task_id`，后续只查询该任务，不再重新提交。状态查询遇到临时网络错误、408、425、429 或服务端错误时会退避后继续轮询；进度长时间不变仍视为运行中。前台等待超时会返回任务 ID、最后状态和进度，可通过 `media_task_status` 继续恢复。

图片输出选项随模型变化，详见上方“图片模型”。H3 Image 额外选择 `1k`／`2k`，默认选中 `2k`，选定的分辨率会原样传给生成工具；其他图片模型不显示该选项。Image2.6 只展示精确支持的三种比例。

视频输出参数根据所选模型能力动态显示，包括画面比例、时长和分辨率。`ltx_2_5` 和 `minimax_h3` 固定生成音频，不提供关闭选项。用户已经给出纯文本视频 Prompt 且没有图片输入时，向导直接推断为纯文生视频，不再额外询问视频类型。旧 `skipFinalConfirmation` 字段继续接受，但不再影响流程：参数选完即完成向导。

任一步关闭或取消，或仍有必需参数缺失时，向导不会完成，也不会创建生成任务。

## 图片输入

生产任务始终支持公开 HTTPS URL。

配置有效的预签名或 R2 上传后，还支持 Base64/Data URL、DSH Host 可以读取的本地图片路径，以及当前对话中的用户图片附件。聊天附件选择器包括 `dsh-attachment:latest`、`dsh-attachment:first`、`dsh-attachment:last`、1-based 数字（如 `dsh-attachment:2`）、`dsh-attachment:index:N` 和当前会话附件 ID（`sha256:` 前缀可省略）。图片编辑省略 `image` 时默认使用最近一张用户图片；当前对话只有一张用户图片时向导可自动选择，有多张且角色不明确时必须补问，不能猜测最近一张。附件通过 `attachments.readImage` 在当前会话范围内读取。视频的 `image_url`、`start_image`、`end_image` 和 `reference_images` 也支持这些选择器，但当前生产视频契约仍不接受通用 `reference_images`，应优先使用首帧/尾帧字段。支持 PNG、JPEG、WebP、GIF，最大 30 MB。HTTP 明文 URL 会被拒绝。上传流程在创建生成任务之前完成，鉴权失败不会调用模型或产生生成费用。

## 图片显示

图片卡片优先读取 DSH 会话附件。附件读取失败时才回退到 TokensAPI 外部 URL。因此页面刷新后，历史图片仍可从会话附件恢复。

点击内联图片会打开插件内的大图查看层，支持适应窗口、原始尺寸、放大／缩小和滚动查看；按 Esc 或关闭按钮返回聊天。文生图、图片编辑及恢复的图片结果共用这套查看方式，右上角下载图标独立工作。

## 视频显示

DSH `rc.8` 的附件服务目前只支持图片，因此视频采用：

1. 下载到本地 `outputDir`；
2. 通过插件受限的同源 `/media-gen/videos/` 路由提供 MP4 和 Range 请求；
3. 客户端优先播放同源本地 MP4，避免外部对象存储的 CORS 限制；
4. TokensAPI 外部 URL 和本地保存路径继续作为明确降级；
5. 播放器根据调用的 `aspect_ratio` 自动适配 `16:9`、`9:16`、`1:1`、`4:3`、`3:4` 或 `21:9`。

## 开发

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run build
pnpm run pack:dry
```

## 已知限制

- 其他 DSH 预发布版本线需要单独验证；
- 视频历史播放器要求本地 MP4 仍保留在配置的 `outputDir`；文件缺失时回退 TokensAPI 外部 URL；
- 当前公开生产任务接口不直接接受 Data URL；本地图片需要 TokensAPI 第一方上传端点；
- 提交恢复状态目前只保存在插件进程内，不写入本地任务日志。重启 DSH/TokensCowork 后，尚未取得 `task_id` 的不确定提交无法自动恢复；已经保留在对话中的任务 ID 仍可手动查询；
- 非图片媒体附件尚未由 DSH `rc.8` 提供。
