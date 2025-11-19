# Better Mermaid (更好的 Mermaid)

Better Mermaid 是一个 Obsidian 插件，旨在提升 Mermaid 流程图的查看体验。它提供了“灯箱 (Lightbox)”模式，允许您在全屏模态框中查看图表，并支持无损缩放和平移。

## 功能特点

- **灯箱模式 (Lightbox)**：点击任意 Mermaid 图表即可在全屏模态框中查看。
- **缩放与平移**：使用鼠标滚轮放大/缩小，拖拽即可平移查看大型图表的细节。
- **深色/浅色模式支持**：自动适配您的 Obsidian 主题。
- **高度可配置**：支持开启/关闭功能，并可调节背景遮罩的透明度。

## 使用方法

1.  **安装**并**启用**插件。
2.  在**阅读视图 (Reading View)** 下打开包含 Mermaid 图表的笔记。
3.  **点击**图表即可打开灯箱模式。
4.  **交互操作**：
    - **滚动**：放大/缩小。
    - **拖拽**：平移图表。
    - **点击背景 / 按 ESC 键**：关闭灯箱。

## 设置

- **启用灯箱 (Enable Lightbox)**：开启或关闭点击放大功能。
- **背景透明度 (Backdrop Opacity)**：调节背景遮罩的暗度 (0.0 - 1.0)。

## 安装指南

### 通过社区插件安装
1.  打开 Obsidian 设置 > 第三方插件 (Community Plugins)。
2.  关闭“安全模式 (Safe mode)”。
3.  点击“浏览 (Browse)”并搜索 "Better Mermaid"。
4.  点击“安装 (Install)”并“启用 (Enable)”。

### 手动安装
1.  从 GitHub Releases 页面下载最新版本。
2.  将 `main.js`、`manifest.json` 和 `styles.css` 文件解压到您的仓库插件目录中：`<VaultFolder>/.obsidian/plugins/better-mermaid/`。
3.  重新加载 Obsidian 并启用插件。

## 开发

1.  克隆仓库。
2.  运行 `npm install` 安装依赖。
3.  运行 `npm run dev` 启动开发服务器。

## 许可证

MIT
