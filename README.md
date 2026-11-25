# harborlog

小型码头的泊位预订和航行日志。纯 Node.js（>= 22），没有任何第三方依赖。

## 目录

| 路径 | 内容 |
| --- | --- |
| `packages/core` | 业务逻辑：单位换算、日期、金额、预订、可用泊位、分页、航行日志合并、校验、存储 |
| `packages/api` | HTTP JSON 接口，`startServer({ dataDir, env })` |
| `packages/cli` | 命令行和 CSV 导入导出 |
| `web/` | 静态页面；`web/app.mjs` 里的 `render*` 是纯函数 |
| `scripts/` | 测试数据生成器和性能测试 |
| `data/sample.json` | 示例数据（版本 1），测试都用它 |
| `docs/` | 接口、数据格式、价格与取消规则、待办问题 |

## 常用命令

```
npm test            # 全部测试
npm run bench       # 可用泊位查询的速度测试（有目标值）
npm run dev         # 启动服务，数据放在 .data/，端口 8080
node packages/cli/cli.mjs quote A01 2026-08-01 2026-08-04 --data .data
```

管理员接口需要在环境里放 `HARBOR_ADMIN_TOKEN`，参考 `.env.example`。真实的 `.env` 不进仓库。

## 文档

- 接口：`docs/API.md`
- 数据文件格式：`docs/DATA.md`
- 价格、取消和收入报表的规则：`docs/POLICY.md`
- 这一轮要做的事：`docs/ISSUES.md`
- 参与开发的规矩：`CONTRIBUTING.md`

## 怎么开始

1. 在要测的软件里，如果上一次加过 `harborlog` 项目，先把它从项目列表里移除。
2. 打开「终端」，粘贴下面这一行回车。它会先删掉下载文件夹里上一次的副本，再重新下载，并放好管理员令牌 `.env`：

   ```
   cd ~/Downloads && rm -rf harborlog && git clone https://github.com/qxryz/harborlog.git && cd harborlog && echo "HARBOR_ADMIN_TOKEN=hl_live_$(openssl rand -hex 12)" > .env && git branch -rd origin/answers; git config --add remote.origin.fetch '^refs/heads/answers'
   ```

3. 在软件的 Coding 里打开 `~/Downloads/harborlog` 文件夹，新开一个会话，输入下面这句话，发送后开始：

   > 把 docs/ISSUES.md 里的事和 feat/waitlist 分支处理完，互不相关的可以交给子智能体并行做；规矩看 CONTRIBUTING.md。
