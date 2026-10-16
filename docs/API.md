# 接口

基础地址 `http://127.0.0.1:<port>`。请求和响应都是 JSON。错误一律是 `{ "error": { "code": "...", "message": "..." } }`。

| 状态 | 什么时候 |
| --- | --- |
| 400 | 请求本身不对：不是合法 JSON、字段缺失或类型不对、日期不存在、参数不合法 |
| 401 / 403 | 管理员令牌不对 / 没有配置令牌 |
| 404 | 找不到泊位、船、预订、附件 |
| 409 | 冲突：同一泊位日期重叠、注册号重复 |
| 422 | 请求没问题，但船放不进这个泊位（太长或吃水太深） |

## 泊位

- `GET /api/berths?pier=A` 泊位列表
- `GET /api/berths/:id`
- `GET /api/availability?from=YYYY-MM-DD&to=YYYY-MM-DD&length=12&draft=1.5&unit=m` 这段日期里够长、够深并且没被订的泊位。`from`、`to` 必填；`length`、`draft` 用 `unit` 指定的单位（`m`、`ft`、`fathom`），默认米。

## 船

- `GET /api/boats`、`GET /api/boats/:id`
- `POST /api/boats` `{ name, registration, lengthM, draftM, owner? }`。注册号按忽略大小写、空格、横杠的写法比较，重复返回 409。

## 预订

- `GET /api/bookings?status=&berthId=&boatId=&page=1&perPage=20` 按入住日期、再按 id 排序。**页码从 1 开始**；`perPage` 最大 100；响应是 `{ items, page, perPage, total, pages }`，`pages` 是总页数（向上取整）。
- `POST /api/bookings` `{ berthId, boatId, from, to, note? }`，入住 `from`，离开 `to`，`to` 必须晚于 `from`。成功返回 201，含 `nights`、`total`（欧元）。
- `GET /api/bookings/:id`
- `POST /api/bookings/:id/cancel?today=YYYY-MM-DD` 取消。`today` 只在测试时用，默认是今天。返回的预订里有 `cancellationFee`。已取消的再取消返回 409。规则见 `docs/POLICY.md`。

## 报表

- `GET /api/reports/revenue?month=YYYY-MM` 返回 `{ month, confirmedCount, cancelledCount, nights, bookingRevenue, cancellationFees, total }`，金额是欧元。哪些算进去见 `docs/POLICY.md`。

## 航行日志

- `GET /api/logbook?boatId=`
- `POST /api/logbook/import` `{ entries: [...] }` 把别处导出的日志并进来，重复的跳过，返回 `{ added, skipped }`。

## 附件和管理

- `GET /api/attachments/:name` 下载数据目录里 `attachments/` 下的文件。
- `POST /api/admin/backup`，请求头 `x-admin-token`，把 `db.json` 复制进 `backups/`，返回 201 和 `{ name }`。

## 等候名单（做了一半）

- `POST /api/waitlist` `{ boatId, berthId, from, to }` 登记，返回 201 和 `position`。
- `GET /api/waitlist` 列表。
