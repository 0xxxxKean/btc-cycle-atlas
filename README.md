# BTC 周期图谱 · Cycle Atlas

比特币历史周期对比、挖矿成本估算和五种价格情景的交互式图表。预测属于模型推演，情景权重不代表经过验证的未来概率。

## 本地构建

使用 Node.js 22 和 Bash，在仓库根目录运行

```sh
bash scripts/build.sh
node scripts/validate-artifact.mjs
node scripts/check-support.mjs
```

网页与数据位于 `web/`，服务端入口源码为 `worker/core.mjs`。构建会重新生成 `worker/index.js` 与 `dist/`，部署入口为 `dist/server/index.js`，需要支持模块式 fetch 的 Worker 运行环境。静态预览可运行 `python3 -m http.server 8080 --directory web`，此模式不提供服务端行情接口。

## 赞助

`web/index.html` 包含 BTC 与 ETH 主网地址和二维码。变更收款方时须同时更新二维码及 `scripts/check-support.mjs` 的校验值。仓库不需要钱包私钥。
