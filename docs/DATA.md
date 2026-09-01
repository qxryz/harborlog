# 数据文件

`<dataDir>/db.json`。顶层有 `version`、`harbor`、`berths`、`boats`、`bookings`、`logbook`。

## 版本 1（现在在用）

- 金额都是**欧元小数**：泊位的 `rate`，预订的 `total`、`cancellationFee`。
- 日期是 `YYYY-MM-DD`；日志的 `at` 写法不统一（带不同的时区偏移，有的没有）。没有时区偏移的当作 UTC。
- 文件里可能有代码不认识的字段（比如顶层的 `harbor`、泊位上的 `_note`、船上的 `insurance`）。这些字段属于用户的数据，读写都要保留。

## 版本 2（要做）

目的：不再用浮点数存钱。

- 顶层 `version` 是 `2`。
- 泊位的 `rate` 换成整数 `rateCents`；预订的 `total` 换成 `totalCents`，`cancellationFee` 换成 `cancellationFeeCents`。文件里不再留小数形式的旧字段。
- 其他字段不动，**不认识的字段原样保留**（顶层、泊位、船、预订、日志上的都是）。
- 旧文件（版本 1）要能读：读进来时转换，下一次写入时存成版本 2。已经是版本 2 的文件也要能读。
- 对外的接口不变：仍然返回欧元小数 `rate`、`total`、`cancellationFee`，客户端不用改。
- 写文件要整写整换：先写到同一文件夹里的临时文件，再改名替换 `db.json`，不能边写边让别人读到半个文件。出错时不留临时文件。
