# 智能旅行助手

用自己的模型和高德地图账号生成多日行程。在网页上输入目的地、日期和偏好，查看日程、天气及地图，并可导出行程。

## 主要功能

- 按目的地、日期、交通、住宿和偏好生成多日行程；未配置密钥时，也可以先查看内置杭州示例。
- 结果页显示每日景点、餐饮、住宿、天气参考与预算，支持调整景点顺序和删除景点。
- 可导出图片、PDF 或完整 Markdown 行程。Markdown 直接使用行程数据，即使地图不可用或日期面板未展开，仍包含全部日期。
- 地图标记和图片独立加载；地图不可用时保留文字版游览顺序。地图连线仅为顺序示意，不代表真实道路导航。
- 行程校验拒绝缺少景点或游览时长不合理的日期记录；天气仅保留行程范围内的日期，未知温度显示为暂无而非 0℃。
- 行程、费用及天气由 AI 生成或整理，须在实际出行前核实价格、预约、开放状态及预报。
- 结果页及 PDF、图片导出库按需加载，减少首页首次下载的 JavaScript。

## 配置并运行

准备 Python 3.14、Node.js 22 或 24（含 npm）、一个兼容 OpenAI Chat Completions 的模型账号，以及高德开放平台的 Web 服务 Key 和 Web 端（JS API）Key。下载本仓库源码后解压，或者用 GitHub 页面 **Code** 菜单中的地址克隆仓库。

### 1. 配置并启动后端

在项目根目录打开 PowerShell，运行：

~~~powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
~~~

macOS 或 Linux 使用 `source .venv/bin/activate` 激活环境，并使用 `cp .env.example .env` 复制配置。Windows 若无法执行激活脚本，可以在当前 PowerShell 中运行 `$env:PATH = "$PWD\.venv\Scripts;$env:PATH"` 后继续。后端启动的高德 MCP 子进程需要在 PATH 上找到随依赖安装的 `uvx`。

编辑 `backend/.env`：

| 变量 | 填写方式 |
| --- | --- |
| `LLM_MODEL_ID` | 模型服务商提供的模型 ID |
| `LLM_API_KEY` | 你的模型 API Key |
| `LLM_BASE_URL` | 模型服务商提供的 OpenAI 兼容 API 基础地址 |
| `AMAP_API_KEY` | 高德 Web 服务 Key，供后端 MCP 使用 |
| `UNSPLASH_ACCESS_KEY` | 可选，用于检索景点图片 |

在同一终端、同一目录运行 `python run.py`。打开 [健康检查](http://localhost:8000/health)，看到 `"status":"healthy"` 表示后端已启动。[API 文档](http://localhost:8000/docs) 列出了可调用的端点。首次生成行程时，`uvx` 需要联网获取高德 MCP 依赖。

### 2. 配置并启动前端

在第二个终端从项目根目录运行：

~~~powershell
cd frontend
npm ci
Copy-Item .env.example .env
~~~

macOS 或 Linux 可用 `cp .env.example .env`。编辑 `frontend/.env`，填写 `VITE_AMAP_WEB_JS_KEY`，并设置 `VITE_AMAP_SERVICE_HOST` 指向高德安全代理，例如 `https://maps.example.com/_AMapService`。按官方指南配置服务器上的安全密钥和允许的网页域名。[高德 JS API 安全密钥指南](https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode)前端变量会进入浏览器，模型、高德 Web 服务和其他服务端凭据请放在 `backend/.env`。

运行 `npm run dev`，打开终端显示的地址（默认 [localhost:5173](http://localhost:5173)），输入真实目的地和日期后选择生成行程。

## 部署到自己的服务器

1. 在后端部署环境设置上述变量，从 `backend` 目录用 `python -m uvicorn app.api.main:app --host 127.0.0.1 --port 8000` 启动服务，并用 HTTPS 反向代理提供访问。如需限制 API 使用者，可在反向代理配置访问控制。
2. 将后端的 `CORS_ORIGINS` 设为前端地址，例如 `https://travel.example.com`。有多个地址时用逗号分隔。
3. 在前端的构建环境把 `VITE_API_BASE_URL` 设为后端 HTTPS 基础地址，设置地图 JS Key 和安全代理地址，运行 `npm ci` 和 `npm run build`。用静态服务器发布生成的 `frontend/dist`，并把前端路由回退到 `index.html`。修改 `VITE_*` 后重新构建。
4. 核对高德 Key 的域名配置，从部署地址实际生成一次行程，并查看日期、地图和路线。

## 验证与许可

在 `backend` 目录运行 `python -m unittest -v test_plan_validation` 可检查行程数据校验。在 `frontend` 目录运行 `npm test` 检查完整行程导出、文本转义、坐标边界及文件名，再运行 `npm run build` 检查类型并生成部署产物。GitHub Actions 会在推送和 Pull Request 时执行上述不需要 API 密钥的检查。真实模型、高德地图和图片服务仍需按配置步骤进行集成测试。

原项目采用 [CC BY-NC-SA 4.0](LICENSE.txt)。前端第三方声明见 [THIRD-PARTY-NOTICES.txt](frontend/THIRD-PARTY-NOTICES.txt)。项目使用 [HelloAgents](https://github.com/jjyaoao/HelloAgents)、[高德地图开放平台](https://lbs.amap.com/) 和 [amap-mcp-server](https://github.com/sugarforever/amap-mcp-server)。


