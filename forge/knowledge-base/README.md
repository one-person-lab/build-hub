# BuildHub 知识库

本目录是 BuildHub 产品仓的项目知识库：长期知识在 `Knowledge/`，阶段资料在 `Projects/`，外部原件在 `Resources/`，流转与归档在 `Inbox/`、`Archive/`。维护规则见公共知识库《知识库管理规范》（`../../../uni-workbench/shared-knowledge/规范标准/知识管理/知识库管理规范.md`）与 `AGENTS.md` 公共 Schema。

长期知识按五域组织：

```text
knowledge-base/
├── Inbox/             未分流的想法、摘录和问题
├── Knowledge/         长期知识
│   ├── 产品/          产品规划、产品设计、产品研究、产品文档
│   ├── 技术/          技术设计、运维保障
│   ├── 商业/          商业化、营销、增长与经营指标
│   ├── 运营/          内容、渠道与用户运营
│   └── 决策记录/       架构与工程决策（ADR），文件名 YYYY-MM-DD-短标题
├── Projects/          项目资料固定层级（项目规划/版本迭代/运营活动/工作记录/项目复盘）
├── Resources/         外部原件，按 商业/产品/技术/运营 四领域分区
├── Archive/           归档：已失效或暂时不用的知识
├── .order             根层与知识层展示顺序（Forge 侧栏读取）
├── AGENTS.md          本库维护规则与写入 Schema
├── README.md          本索引
├── CHANGELOG.md       只追加的变更日志
└── log.md             早期手工日志（新变更记 CHANGELOG.md）
```

东西怎么流：

```text
新想法或外部资料 ──► Inbox/
                      ├──► Knowledge/ 中合适的目录（自己的长期结论）
                      ├──► Resources/（外部原文，保持原样）
                      └──► Archive/（暂时不用）

明确要做的事 ──────► ../workbench/tasks/，status: next
任务完成的复盘 ────► Knowledge/；形成决策时写入 决策记录/
```

同一结论只在一个位置维护，优先更新已有文档。外部原文不被改写；消化后的结论写入对应长期目录并回链来源。归档内容重新生效前必须复核。
