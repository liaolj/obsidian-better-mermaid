
### 📂 Obsidian 插件 PRD：Mermaid 图表点击放大 (Mermaid Lightbox)

#### 1. 项目概述 (Overview)
* **插件名称建议：** Obsidian Mermaid Lightbox / Mermaid Zoom
* **核心目标：** 解决在 Obsidian 阅读模式下，复杂 Mermaid 流程图因尺寸限制导致细节难以辨识的问题，提供类似 Web 端 "Lightbox" 的无损放大查看体验。

#### 2. 功能需求 (Functional Requirements)

**2.1 触发机制 (Trigger)**
* **默认行为：** 在 Obsidian 的**阅读/预览模式 (Preview/Reading View)** 下，自动检测所有渲染完成的 Mermaid 图表。
* **交互入口：**
    * **方案 A（推荐）：** 鼠标悬停在 Mermaid 图表上时，鼠标指针变为“手型”或“放大镜”，点击图表任意区域即可触发。

**2.2 浮层展示 (Lightbox Modal)**
* **遮罩层 (Overlay)：** 点击后，生成一个全屏的半透明黑色/深色遮罩层（建议透明度 0.6-0.8），覆盖当前 Obsidian 界面。
* **图表容器：** 在遮罩层中央显示当前 Mermaid 图表的**克隆副本 (Clone)**。
* **尺寸适配：** 初始弹出时，图表应根据当前窗口大小进行 `Scale-to-fit`（自适应缩放），保证完整显示在屏幕内。

**2.3 交互操作 (Interaction)**
在浮层模式下，支持以下高频操作：
* **缩放 (Zoom)：**
    * 支持鼠标滚轮滚动进行放大/缩小。
    * 支持触控板双指捏合缩放。
* **平移 (Pan)：**
    * 当图表放大超过屏幕范围时，支持按住鼠标左键拖拽画布进行平移。
* **关闭 (Close)：**
    * **ESC 键：** 按下键盘 `ESC` 键立即关闭浮层。
    * **点击遮罩：** 点击图表以外的黑色背景区域关闭浮层。
    * **关闭按钮：** 在浮层右上角提供一个显眼的 `X` 关闭按钮。

**2.4 状态还原 (State Restoration)**
* 关闭浮层后，界面必须无缝回到原本的文档视图。
* **关键点：** 必须保持文档的滚动条位置不变（Scroll Position Preservation），严禁出现页面跳动。

#### 3. 配置需求 (Configuration / Settings)

为了满足不同用户的习惯，建议提供以下设置项：

* **全局开关 (Enable/Disable)：** 是否开启点击放大功能（默认开启）。
* **触发方式 (Trigger Mode)：**
    * *选项：* 点击整个图表 / 仅点击放大图标 / 配合修饰键点击 (如 Ctrl+Click)。
* **背景遮罩不透明度 (Backdrop Opacity)：** 允许用户调节背景暗度。
* **局部控制 (Advanced)：**
    * 解析 Mermaid 代码块首行元数据，例如 `mermaid zoomable` 或 `mermaid no-zoom`，允许用户针对特定图表单独开启或关闭此功能。

#### 4. 非功能性需求 (Non-Functional Requirements)

* **性能 (Performance)：**
    * 浮层弹出应无明显延迟。
    * 对于节点极多（如 >100 个节点）的大型 SVG，缩放和平移应保持流畅（建议利用 GPU 加速或优化的 SVG 库）。
* **兼容性 (Compatibility)：**
    * **主题兼容：** 浮层样式需适配 Obsidian 的浅色 (Light) 和深色 (Dark) 模式，避免出现白底白字或黑底黑字。
    * **移动端兼容：** 虽然首发可能针对桌面端，但应考虑移动端（手机/平板）的手势缩放逻辑。
* **DOM 污染最小化：** 插件卸载时，应彻底清除注入的 Event Listeners 和 DOM 元素。



### 🛠️ 技术实现建议 (Developer Guide)

既然你要开发这个插件，以下是一些具体的技术建议：

1.  **核心库选择：**
    * 不要自己从头写缩放逻辑。推荐使用成熟的轻量级库，如 **`svg-pan-zoom`** 或 **`panzoom`**。它们能很好地处理 SVG 的矩阵变换（Matrix Transform），解决滚轮缩放和平移的数学计算问题。

2.  **生命周期与事件监听：**
    * Mermaid 图是在 Obsidian 渲染 Markdown 后异步生成的。你需要使用 `MutationObserver` 监听 `.markdown-preview-view` 或 `.workspace-leaf` 的变化。
    * 当检测到新的 `<div class="mermaid">` 且内部已包含 `<svg>` 时，再注入点击事件。

3.  **DOM 操作策略：**
    * **Clone Node：** 不要直接把原来的 SVG 移动到 Modal 里（这会破坏文档流）。应该使用 `originalSvg.cloneNode(true)` 复制一份 SVG 放入 Modal。
    * **样式隔离：** 复制出来的 SVG 可能依赖原本父级容器的 CSS 变量（特别是字体颜色）。确保 Modal 容器继承了正确的 CSS 类（如 `theme-dark` 或 `theme-light`），否则深色模式下可能看不清线条。
