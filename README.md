# 教育学 AI Chatbot Demo（单页 / 三角色）

这是一个**纯前端单文件 Demo**：三角色登录（学生 / 老师 / 管理员）+ 管理员在浏览器里配置 DeepSeek Key，用于给客户现场演示“像产品”的体验。

> 重要说明：纯前端演示版把 Key 存在浏览器 `localStorage`，仅用于 Demo。正式上线必须用后端代理隐藏 Key。

## 交付物

- `edu-chatbot-demo.html`（单文件，可双击打开）

## 演示账号

- 学生：`student` / `123456`
- 老师：`teacher` / `123456`
- 管理员：`admin` / `admin123`

## 使用流程（客户现场最稳）

1. 双击打开 `edu-chatbot-demo.html`
2. 用 `admin/admin123` 登录 → 管理面板配置 DeepSeek API Key → 保存成功
3. 退出 → 用 `student/123456` 登录 → 问一个教育学概念
4. 退出 → 用 `teacher/123456` 登录 → 问同一个问题 → 对比回答风格差异

## 配置项（localStorage）

- `edu_deepseek_api_key`
- `edu_default_model`（默认 `deepseek-chat`）
- `edu_prompt_student`（可选）
- `edu_prompt_teacher`（可选）

## 备注

- 若浏览器因跨域策略阻止从 `file://` 直接请求第三方 API，可改为用一个静态服务器打开（例如 VS Code Live Server / `python -m http.server`），演示逻辑不变。
