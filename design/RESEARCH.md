# 16型关系报告：依据与边界

检索与核对：2026-12-08。本版为原创MBTI框架情境测试，不是官方MBTI量表，没有本地信效度、常模或婚姻预测验证。昵称、锐评、具体恋爱/婚姻优劣及配对例子均为编辑性应用，不是研究直接发现。

## 资料

1. [Myers & Briggs Foundation：四组偏好](https://www.myersbriggs.org/my-mbti-personality-type/the-mbti-preferences/)。用于定义E/I能量与注意方向、S/N信息获取、T/F决策重心、J/P应对外部生活的方式。不能把内向当回避、把F当更善良、把J当更忠诚。
2. [Myers & Briggs Foundation：关系与类型](https://www.myersbriggs.org/type-in-my-life/personality-type-and-relationships/)。官方说明没有最佳或更成功的固定类型组合。因此本游戏不设置配对成功率、天生绝配或不宜结婚的黑名单。
3. [Dyrenforth等（2010），Predicting relationship and life satisfaction from personality in nationally representative samples from three countries](https://pubmed.ncbi.nlm.nih.gov/20718544/)。三国代表性已婚伴侣样本中，控制双方各自人格后，相似性对满意度的增量解释不足0.5%。这是大五人格研究，不能移植为MBTI配对证据。这里核对了索引摘要，未据此扩写未取得的全文细节。
4. [Joel等（2020），PNAS，43项纵向伴侣研究](https://sites.lsa.umich.edu/whirl/wp-content/uploads/sites/792/2020/08/Joel-et-al-2020-PNAS.pdf)，DOI:10.1073/pnas.1917036117。汇集11196对伴侣；对关系的感知，例如伴侣承诺、欣赏和冲突等，比笼统的个体差异更有预测价值。关系质量的变化仍难预测，统计预测不等于因果。用于提醒玩家关注具体互动，而非四字母配方。
5. [McCrae与Costa（1989），Journal of Personality 57:17–40](https://scholars.duke.edu/publication/1458465)，DOI:10.1111/j.1467-6494.1989.tb00759.x。468人的自评与同伴评价研究未支持天然二分类型，并指出J/P解释问题。用于要求保留维度得分、临界提示，不能把少数票优势说成稳定本质。

## 产品应用，不冒充实证结论

报告依次为：个性特征、恋爱与婚姻的优势、恋爱与婚姻的劣势、适合怎样的恋人。16个昵称均为2–4个汉字，同时显示四字母代码。

第4部分先列可观察的相处条件，再给两个类型例子：一个只改变E/I，一个只改变T/F，用于讨论社交节奏及决策语言差异。这是透明、可复核的编辑规则，不是相容性排名；其他类型也可能相处良好。

不从旧九维“亲密/自主/确认/沟通”等分数直接改名得到MBTI。新题明确指定单一轴与两个偏好端点，正反位置交错；按有效答案统计偏好票数。百分比是本次题目选择比例，不是“成为某类型的概率”。新版和旧版使用不同存储键，旧答案不静默转成新题答案。

## 旧版问题复现

基线：productmanageryang-svg/parallel-life，af385a6。
旧report.js虽然计算了16/24候选，但game.js仅显示portrait；portrait来自8种行为标签的最高频标签，完全绕过16型。标签可一题多计，且strongest平票按固定priority处理。
固定种子91，LCG生成1000组36题均匀模拟选择：日历恋人681、有话直说304、边界先行13、慢热留白2。此分布仅用于复现程序偏置，不代表真人分布，也不意味着旧程序在所有输入下完全一致。

## 后续验证要求

上线前需要独立认知访谈、项目分析、重测稳定性、结构检验和不同群体的测量公平性检查。程序测试证明16型可达和输入输出一致，不证明心理量表有效。没有真实受试数据时，不为了均匀分布强行改分、不随机派发人格。


## 当前产品展示更新
按后续用户要求，页面删除研究入口与作答线索，使用中文自定义指标；新增游戏规则配对排名。当前规则以REPORT_DESIGN.md为准，取代上文旧版“两种类型例子”的展示约定。更换名称不创造新的科学效度，排名不应宣称被以上研究验证。
