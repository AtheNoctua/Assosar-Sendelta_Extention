# 截止后提交能力：最后一轮有界只读检查

检查日期：2026-12-13（UTC+8）。结论：**普通提交合同明确；尚无证据证明关闭首次提交后，后端仍会接收。当前环境不能完成在线接收验收。**

## 实际检查范围

- 当前助手源码：[school.mjs](<D:/SSAP/Assosar/extension/school.mjs#L202-L305>)、[workspace.mjs](<D:/SSAP/Assosar/extension/workspace.mjs#L492-L572>)。
- HAR 结构、请求方法/接口名、请求字段名、HTTP/API 状态、布尔关闭标记及其内嵌静态前端代码的匹配元数据：[homeworkUpload](<D:/SSAP/Assosar/evidence/homeworkUpload.har>)、[homeworklist](<D:/SSAP/Assosar/evidence/homeworklist.har>)、[upload](<D:/SSAP/Assosar/evidence/upload.har>)、[ClickAOutdate](<D:/SSAP/Assosar/SenDelta/ClickAOutdate.har>)、[GetErrors](<D:/SSAP/Assosar/SenDelta/GetErrors.har>)、[SenDelta/UpdatePhotos](<D:/SSAP/Assosar/SenDelta/UpdatePhotos.har>)、[根目录 UpdatePhotos](<D:/SSAP/Assosar/UpdatePhotos.har>)、[UpdateError](<D:/SSAP/Assosar/UpdateError.har>)。先用读取工具检查文件，再用本地脚本仅输出脱敏元数据；没有输出请求头、个人标识、答案或附件地址。
- 对已知本机浏览器调试端口 `127.0.0.1:9222`、`:9223` 各进行一次 `/json/version` 只读 GET，单次超时上限 1.2 秒；两者均不可达。没有枚举其他端口或启动浏览器。

## 证据与发现

1. **普通 Save 合同**：`POST /api/LearningTask/Save`，顶层字段为 `learningTaskId`、`remark`、`learningTaskStudentDocuments`。附件常见字段为 `id/type/size/name/url`；历史网页还出现可选元数据 `sort/finaltype/pdfUrl`。助手重建白名单 JSON，不添加截止覆盖参数；成功响应须 `state=0` 且 `data=true`，随后读取详情核对状态、答案和附件清单。
2. **历史普通 Save 成功**：upload 的第 2 个零基索引条目、两份 UpdatePhotos 的第 75 个条目均为 HTTP 200、`state=0`、`data=true`。后两份捕获的对应作业先前详情为 `learningTaskState=2`、`isFirstSubmissionClosed=false`；它们不能算关闭后成功案例，亦不应当作两个独立实验。upload 没有可关联的先前详情，不能判断是否截止后提交。
3. **关闭证据不等于后端拒绝**：UpdateError 的三次详情读取均为状态 2、关闭标记 true，没有 Save 请求；上传成功也不代表正式交作业成功。内嵌学校前端代码可见关闭标记与禁用样式关联，但前端门禁不能证明后端必然拒绝。
4. **未发现独立 force/late 通道**：这八份捕获中的 LearningTask 请求路径没有 force/late/reopen/override 路径，也没有对应顶层请求字段。相关静态脚本检索 `forceSubmit/forceSubmission/allowLate/lateSubmit/lateSubmission/isForce/isLate` 未命中。这是有限样本的阴性结果，不是对整个后端能力的否定。
5. **ContinueAnswer 不是迟交证据**：捕获中 `ContinueAnswerForLearningtask` 返回 true，但它不是 Save，也没有证明关闭后的答案已经保存；本轮未在线调用它，其写入副作用仍不确定。
6. **当前助手仅支持尝试**：允许已知布尔关闭标记通过准备阶段，其余首次提交限制保持；预览明确警告、用户再次确认后仍只发普通 Save。确认前重读关闭标记，发生变化必须重新确认。这个本地实现事实不等于服务端接受能力已经验证。

## 仍未知与在线验收条件

- 未知：关闭后的普通 Save 是否接受、是否存在未捕获的老师授权/补交通道、截止后成功是否受作业类型等额外条件影响。
- 当前没有可达的已登录浏览器自动化会话，也未取得可安全使用的认证执行通道；不读取浏览器凭据、不恢复已移除的 HAR Cookie。因此本轮**未发任何生产写入、上传或 Save，无法在线验收迟交成功**。
- 后续验收应由用户在正常登录环境中，针对明确授权且满足其余安全条件的作业，核对内容后尝试一次普通提交，并以学校详情回读匹配为准；拒绝或响应不明均不得宣传成功或自动重试。

本轮到此停止；未安装依赖、未启动浏览器，唯一新增文件为本脱敏报告。
