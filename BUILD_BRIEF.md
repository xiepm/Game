# 本版目标
基于af385a6修复结果集中与分类未用于页面的问题，交付36题MBTI框架原创情境游戏。详见design/RESEARCH.md。

# 运行
targetRuntime: 微信小游戏
testedRuntime: Windows Chrome共用Canvas
npm run build / npm test / npm start
npm run verify -- --output artifacts/mbti-verification.json

首轮盲玩只使用正常画面、鼠标或触摸；36题，女生/男生视角，390×844和360×740。题目需点击下一题推进；跨人生有序章。报告有四部分、研究依据、修改答案和保存长图。

# 限制
无本游戏AppID，未验证微信真机。题库尚未经心理测量学验证。没有科学最佳MBTI配对表。新版72题暂未提供。旧记录保留但需重答。原有图像继续沿用，不为每型伪造独有图像。

# 验证
单元测试涵盖16型可达、不同输入差异、纯函数、非法或缺失答案、重选替换、A/B方向平衡及四部分报告。当前完整自动验证结果见artifacts/mbti-verification.json；独立可见界面检查见qa/playtest-report.md。两者均不等于微信真机或心理量表验证。
