# 协作规则

## 项目任务与公司协调

本产品在自己的仓库维护项目任务。现有的公司协调任务见 `../uni-workbench/forge/private-workspace/workbench/tasks/`。
处理公司协调任务时，参照 [派活协议](../uni-workbench/forge/private-workspace/workbench/README.md)。由人填写处理人，完成后补充验收证据并交由人验收。

## 语言质量

对人可读的文字（代码注释、用户可见文案、错误提示、日志、README 与 docs/ 技术文档、AGENTS.md、Skill 与提示词模板）遵循公共知识库《语言与文案规范》（`../uni-workbench/shared-knowledge/规范标准/组织协作/语言与文案规范.md`）：准确、自然、专业、简洁、一致、必要；注释解释「为什么」而非复述代码。交付前自检改动文件内不再存在语法错误、歧义、黑话、自造词和无价值注释。

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
