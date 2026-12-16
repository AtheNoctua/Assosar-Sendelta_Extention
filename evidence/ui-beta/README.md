# 工作台隔离浏览器验收

最新报告生成时间见 [JSON 报告](./browser-smoke-report.json) 的 `generatedAt` 字段；本报告随界面外观调优后重新执行。主代理在获准环境执行原命令；browser-beta 此前复核结果，未重复运行。

## 结果

- **6 场景通过，0 失败，216 项断言通过**。
- 页面产生的 **124 次请求全部由 Playwright 本地 fulfill**；未出现未知请求，未知请求策略为 abort，无网络透传代码。
- **1 次模拟上传 + 1 次明确勾选确认后的模拟 Save**，仅修改内存 fixture；提交前无 Save，再次只读核验不重发。
- 各场景 pageErrors、consoleErrors 均为空。
- 覆盖：1440×1000 浅色桌面、390×844 手机、320×740 手机截止警告、580×900 真实 iframe、外页 320 / iframe 内宽 258 的截止警告、1440×1000 深色桌面。
- 已检查：四项缓存统计不随筛选改变、待交筛选、无匹配空态、截止排序、详情空态切换、草稿真实 IndexedDB 写入、文件队列、预览原文、勾选前禁用确认、取消恢复 prepare 按钮焦点、移动返回恢复原作业行焦点、Tab 跳转链接、Enter 选作业、Space 勾选。
- 所检查的列表、筛选、详情、预览与返回布局均无横向溢出；关键输入/提交/确认/取消控件中心命中测试通过。258px iframe 的 documentWidth/bodyWidth 均为 258。

## 证据

- [完整 JSON 报告及源文件 SHA-256](./browser-smoke-report.json)
- [1440 浅色桌面](./desktop-1440-light-example-data.png)
- [390 手机确认预览](./mobile-390-light-review-example-data.png)
- [580 嵌入列表](./embedded-580-light-example-data.png)
- [1440 深色详情](./desktop-1440-dark-detail-example-data.png)
- [可重复运行脚本](../../tests/workspace-browser-smoke.mjs)

截图由真实 Chromium 生成，页内学期、作业标题及答案标注「示例数据」。当前复核代理模型不支持图像输入，未声称完成逐像素人工视觉审图；以上视觉相关结论来自真实浏览器几何/命中断言，而非肉眼审图。

## 验证边界与安全说明

这是**真实浏览器运行实际工作台 HTML/CSS/模块图、真实 DOM / IndexedDB / Web Locks，加模拟 chrome API 与学校数据**，不是静态 setContent，也不是已安装扩展的端到端验收。

- 无服务器、学校登录、用户 profile 或凭据读取；Chromium 使用独立临时 profile，每个场景独立 context，关闭后丢弃。
- 工作台页面所有请求均预先拦截：本地源码白名单与学校 API 合成响应由 fulfill 返回，其他 abort；没有 route.continue/route.fetch。学校域名只出现在被拦截 URL 中，不代表网络连接学校。
- 启动参数禁用后台联网/组件更新，并将外部 DNS 映射为 ~NOTFOUND；service worker 被禁止。**未执行操作系统级抓包，零透传结论只针对该浏览器测试上下文中受路由控制的页面请求，不将其夸大为对 Chromium 全进程或机器全部网络的抓包证明。**
- 模拟 Save 固定允许 fixture 作业 101，答案必须以「示例数据」开头；没有真实上传、真实提交、真实下载或通知发送。
- iframe 地址为 `?embedded=1#panel`；实际模块开启嵌入的条件是 iframe + `#panel`，**不是仅凭 query 参数**。没有加载学校站点或真实 school-panel 注入脚本；校方父页面接收关闭 postMessage、完整注入层尺寸/遮挡、真实扩展权限与 MV3 后台生命周期不在本轮验证内。
- 中心命中检查不等同于完整可访问性审计；不证明全部浏览器/设备、任意长数据或生产学校 API 均兼容。真实学校是否接受截止后提交，本次合成数据验证不能证明。

## 重跑

```powershell
node tests/workspace-browser-smoke.mjs
```

运行环境：Node v26.13.1、Playwright 1.62.1、Chromium 159.0.8154.6。脚本默认使用任务指定的 Playwright 与 Chromium 绝对路径，也支持 `PLAYWRIGHT_ROOT` / `CHROMIUM_PATH` 环境变量。首次子代理运行被 workspace-write 拒绝创建证据目录，未启动浏览器；主代理随后申请原命令获准运行成功。JSON 中的 SHA-256 标识此次实际测试源码；后续源码变化需另行重跑才可继承通过结论。
