# 六人生暖萌插画 · 2026-12-08

使用内置 image_gen 逐张生成6幅新场景，以用户提供的16型形象图作为画风参考：大头Q版成年角色、柔和暖色、圆润线条、俏皮互动。无标题文字，页面自行绘制人生名称。

完整生成提示词见 [LIFE_ART_PROMPTS.json](LIFE_ART_PROMPTS.json)，每幅完整提示词为 base + 对应 scenes 条目。未使用CLI生成模式。

| 人生 | 场景 | UI主题色 | 原始成图 | 游戏资源 |
|---|---|---|---|---|
| 都市奋斗者 | 下班后的点心 | #A75A43 | [l1.png](../assets/source/life-scenes/l1.png) | [l1.jpg](../assets/scenes/l1.jpg) |
| 首富家庭 | 花房里的小约会 | #78619B | [l2.png](../assets/source/life-scenes/l2.png) | [l2.jpg](../assets/scenes/l2.jpg) |
| 故乡守望者 | 故乡小店 | #5B754B | [l3.png](../assets/source/life-scenes/l3.png) | [l3.jpg](../assets/scenes/l3.jpg) |
| 自由职业 | 海边创作 | #367C80 | [l4.png](../assets/source/life-scenes/l4.png) | [l4.jpg](../assets/scenes/l4.jpg) |
| 创业冒险家 | 创业后的击掌 | #AD6540 | [l5.png](../assets/source/life-scenes/l5.png) | [l5.jpg](../assets/scenes/l5.jpg) |
| 低保家庭 | 一起做晚饭 | #A65860 | [l6.png](../assets/source/life-scenes/l6.png) | [l6.jpg](../assets/scenes/l6.jpg) |

原始PNG为1536×1024，保存在项目中；发布资源编码为960×640 JPEG，质量88，保持比例。首页、介绍页、答题页及补答列表共用对应人生资源。插画中角色与互动动作居中，适配小卡片和宽图。

UI同步更换奶油白底色、六套柔和强调色、圆角白色选项卡；首页补上人生名称。人生介绍用更生活化的表达，问卷题目、答案与评分逻辑不变。

验证：52项单元测试通过；首页和六人生的图片映射、主题色、选项重选与返回测试通过（320/360/390/430像素）；小游戏包3,714,949字节，低于4 MiB。浏览器检查不等于微信真机验证。

截图与记录：artifacts/life-home.png、artifacts/life-L1-question.png、artifacts/life-L6-intro.png、artifacts/life-art-verification.json。
