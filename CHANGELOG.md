# Changelog

## 0.3.12 (2026-12-29)

- 扩展兼容范围，新增 Cordis 4.3.1-alpha.1、DSH 0.4.1-alpha.1、Schemastery 3.21.1-alpha.1。
- Add Cordis 4.3.1-alpha.1, DSH 0.4.1-alpha.1, Schemastery 3.21.1-alpha.1 to the supported version ranges.

## 0.3.11 (2026-12-26)

- 兼容目标：DSH 0.4.0-rc.1。保留已有版本范围，验证待完成。
- Compatibility target: DSH 0.4.0-rc.1. Existing version ranges remain; validation is pending.

## 0.3.10 (2026-12-26)

- 安装清单增加对 DSH 0.4.0-alpha.2、Cordis 4.2.2-alpha.4、Schemastery 3.20.2-alpha.4 的支持，原有版本范围保持不变。
- The manifest adds support for DSH 0.4.0-alpha.2, Cordis 4.2.2-alpha.4, Schemastery 3.20.2-alpha.4 and retains the previous version ranges.

## 0.3.9 (2026-12-23)

- 插件安装清单新增 Cordis 4.2.2-alpha.3、Schemastery 3.20.2-alpha.3，保留原版本范围。
- The plugin manifest now accepts Cordis 4.2.2-alpha.3, Schemastery 3.20.2-alpha.3. Previous version ranges remain in the manifest.

## 0.3.8 (2026-12-23)

- 插件安装清单新增 DSH 0.4.0-alpha.1、Cordis 4.2.2-alpha.1、Schemastery 3.20.2-alpha.1，保留原版本范围。
- The plugin manifest now accepts DSH 0.4.0-alpha.1, Cordis 4.2.2-alpha.1, Schemastery 3.20.2-alpha.1. Previous version ranges remain in the manifest.

## 0.3.7 (2026-12-15)

- 无 NAS 路径映射时，说明本机盘符路径可直接按原样使用，UNC 路径保持不动，只在必须经映射盘访问时才提示配置。
- Without NAS path mappings, say that local-drive paths named by the user are used as given, leave UNC paths untouched, and ask for the settings page only when a mapped drive is needed.

## 0.3.6 (2026-12-15)

- Support DSH 0.3.0-rc.2 source Web and declare the Workspace Controller client dependency. Keep the existing path rules and expose editable settings through the NAS workspaces section.

## 0.3.5 (2026-10-07)

- 缩小图标绘制内容约三分之一，增加方框内的留白。
- Reduce icon artwork by one third with a centered, padded viewBox.

## 0.3.4 (2026-10-07)

- 为插件列表提供中英文名称与说明，并发布独立的 SVG 图标。
- Publish English and Chinese plugin display metadata and a dedicated SVG icon.

## 0.3.3

- Align maintenance lockfiles and peer versions with the DSH 0.2 runtime.

## 0.3.2

- Update DSH compatibility requirements and interfaces for 0.2.1-alpha.1.

适配当前 DSH workspace.create 和 settings 服务；保留本机 NAS 映射。

回收原迁移安装中的有效改动；源码与 Git 安装入口统一。测试通过；有构建脚本的插件已重建产物。
