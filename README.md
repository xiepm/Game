# 平行人生：你在亲密关系里的样子

基于 productmanageryang-svg/parallel-life 的 af385a6 继续开发。六个人生、36道原创关系情境题，分别测量 E/I、S/N、T/F、J/P 倾向；不是官方MBTI量表或经验证的心理诊断工具。

## 本版修复

旧版结果页跳过16型分类，改按8种行为标签最高频取固定文案，模拟输入严重集中。新版直接使用四轴独立计票的组合代码，不再通过行为标签决定最终名称；每轴9题，答案改选替换原记录，重复打开报告不积累分数。

16个昵称均为2–4字。报告固定为个性特征、恋爱与婚姻优势、恋爱与婚姻劣势、适合怎样的恋人，使用亲密充电、心动视角、关系判断、相处节奏四个中文指标。页面与长图不展示字母代码、作答线索或研究入口。16型各有独立颜色，配对按游戏规则排名，支持同分并列。

六人生顺序、双视角、手动下一题、回看、补答与长图导出沿用所给版本。新版暂只提供36题；72题需另行编写并审查。旧九维及八章引擎留作历史资料，现行页面不调用。

## 运行

安装Node.js后，在项目目录运行：

```sh
npm run build
npm test
npm start
```

打开 http://127.0.0.1:4180 。若已有旧版占用端口，可设置环境变量 PORT=4180 后运行 npm start。Windows 可双击启动本地试玩.cmd。

微信开发者工具导入 builds/wechat；真实预览需要自己的小游戏AppID。构建包含图片的主包大小递归统计，限4 MiB。浏览器验证不等于微信真机通过。

端到端：npm run verify -- --output artifacts/mbti-verification.json，需要Playwright及Chrome。旧版verify.cjs保留但不作为当前验收入口。

## 文档

- design/RESEARCH.md：一手资料链接、证据边界与旧版缺陷复现。
- design/REPORT_DESIGN.md：四部分报告与分类契约。
- src/data/mbti-questions.js：36题及透明的四轴编码。
- src/data/mbti-profiles.js：16型原创昵称与文案。

新版存档键为parallel-life-v3。加载新版会自动删除parallel-life-v1和parallel-life-mbti-v2的旧答案、旧报告补充与旧进度，不做备份；新版进度仍可续玩。清除全部记录会删除三个版本的存档。

报告顶部已接入用户提供的16型插画，主题色与卡片布局同步适配。图片映射及包体说明见 design/REPORT_DESIGN.md。

六段人生的首页、介绍页、答题页现已统一为暖色Q版插画，原始成图与提示词见 [制作记录](design/LIFE_ART.md)。
