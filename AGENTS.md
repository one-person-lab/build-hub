# 协作规则

## 项目任务与公司协调

本产品在自己的仓库维护项目任务。现有的公司协调任务见 `../uni-workbench/forge/private-workspace/workbench/tasks/`。
处理公司协调任务时，参照 [派活协议](../uni-workbench/forge/private-workspace/workbench/README.md)。由人填写处理人，完成后补充验收证据并交由人验收。

## 语言质量

对人可读文字按载体遵循公共规范，按任务需要加载、不预读全部。规范位于 `../uni-workbench/shared-knowledge/规范标准/`：

- 代码命名、注释、日志、错误提示与界面文案 → `研发工程/软件开发规范.md`
- 文档正文（README、docs/、forge/ 下文档、AGENTS.md、Skill 与提示词模板）→ `知识管理/文档编写规范.md`
- Agent 消息与汇报 → `组织协作/智能体协作规范.md`
- 方案评估与决策 → `组织协作/思维与决策规范.md`
- 测试验收、提交合并、版本管理与发布、任务管理 → `研发工程/` 下《质量保障规范》《Git 管理规范》《版本管理与发布规范》《任务管理规范》
- 数据库设计、建表、SQL 编写、数据迁移及数据库变更 → `研发工程/数据库开发规范.md`
- 安全合规（账号权限、敏感凭据、数据保护、第三方 AI 工具、自动化运营、生产环境及高风险操作）→ `安全合规/安全合规规范.md`
- `forge/knowledge-base/` 文档的创建、修改或审查 → 另读 `知识管理/知识库管理规范.md`

治理只改文字，不改行为、接口和契约。交付前确认有效变更已提交并推送至授权远程分支，并按所涉规范完成自检；注释解释「为什么」而非复述代码。

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
