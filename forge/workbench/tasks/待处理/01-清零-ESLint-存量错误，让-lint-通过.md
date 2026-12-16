---
title: 清零 ESLint 存量错误，让 npm run lint 通过
status: next
created: 2026-12-16
priority: 普通
assignee: 梁文锋
type: 优化
---

## 任务描述

`npm run lint`（eslint）当前 57 个 error、26 个 warning 全部清零或按《质量保障规范》建立真实基线后只保留基线内项，使检查可作为 Forge `verify` 门禁。优先修 `react-hooks/refs` 等正确性类 error；只修实际问题，不靠关闭规则或扩大忽略范围过关。

## 验收标准

- [ ] `npm run lint` 退出码为 0，或存量问题已按规范确认为历史基线并记录豁免依据
- [ ] `npm run typecheck` 与 `npm run build` 不受影响
- [ ] 修改遵循《软件开发规范》

## 参考资料

- 2026-12-16 田曦薇按新版《质量保障规范》核查实测：57 errors / 26 warnings（如 `src/lib/proto/store.tsx` react-hooks/refs），`npm run typecheck` 通过
- 项目登记表 `verify` 暂只挂 `npm run typecheck`；lint 清零后升级为 `npm run lint && npm run typecheck`
- 公共规范：`uni-workbench/shared-knowledge/规范标准/研发工程/质量保障规范.md` §5
