# dsh-nas-workspace-support

Version 0.3.10 supports DSH 0.4.0-alpha.2 source Web and retains the existing DSH 0.2 peer ranges. See [compatibility details](docs/dsh-0.2-compatibility.md).

为 NAS 工作区提供可配置的路径映射与打开行为。

## 安装

锁定公开仓库的提交后，通过 DSH 官方入口安装：

```powershell
pnpm dsh plugin --profile web add github:vb2250158/dsh-nas-workspace-support#<commit>
```

插件包声明 `dsh.bundle`，安装后会把自己的配置层加入 profile。

## 配置

在 DSH 的「设置 → NAS 工作区」中修改路径映射和本机插件源码根目录，也可以直接在插件详情中修改。保存后，新建工作区会使用更新后的映射。插件配置保存在 DSH profile 的 `cordis.patch.yml`。多电脑同步仓库只保存仓库地址、固定提交、启停状态和配置，不保存本仓库源码。

## 验证

```powershell
npm test
npm pack --dry-run
```

## 许可证

MIT

## Plugin display metadata

The plugin list shows **NAS workspaces** in English and **NAS 工作区** in Chinese, following the DSH interface language. `locale/en.json` and `locale/zh.json` provide the title and description; `icon.svg` supplies self-contained artwork. The package exports and publishes these resources. The icon is adapted from Lucide; see [ICON_LICENSE.txt](ICON_LICENSE.txt).

The icon uses a centered 36 × 36 viewBox to leave more space around the artwork inside the plugin icon frame.

> 0.3.11 的兼容目标为 DSH 0.4.0-rc.1（上游 a27af8b2726eccfcbdbffc1c79b5100248bb81bc）；测试与部署结果待单独确认。
