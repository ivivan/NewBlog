---
title: "Vibetrader：关注的股票，到底值多少钱？"
summary: "把对一只股票的“感觉”写成可检查、可修订的估值文件：熊市、基准、牛市三个情景，概率来自事件树，算术全部由 Python 完成，每次修改都要先写理由，并用现金流检验找出过于乐观的假设。"
stack: ["Python", "pandas", "Streamlit", "SEC EDGAR", "Claude Code"]
order: 3
draft: false
---

> **不构成投资建议。** 这是一个个人学习项目，数字都是我自己的假设，一定会以我现在还看不到的方式出错。  
> 下文以一家美股上市的**商业航天公司**为例（下称“航天公司”）。公司名称已隐去；股价与估值都换算成指数，**以 2026 年 12 月 11 日收盘价为 100**，只保留相对关系。图表和数字都来自工具本身，数据截至 2026-12-11。

## 为什么做这个工具

我不是金融从业者。很长一段时间里，我对一只股票的“估值”其实是一种感觉：故事听起来很好，图形在往上走。Vibetrader 想把这种感觉换成可以写下来、可以检查、也可以修订的东西。

它最初只是一个收盘后复盘的小脚本，后来长出了一个估值引擎。现在它为我关注的几家美股公司各保存一份估值，每份估值都是一个纯文本文件，记录我相信什么、为什么相信；每一次修改都有日志。

贯穿整个工具的有三条原则：

1. **给区间，不给目标价。** 每份估值都有熊市、基准、牛市三个情景，各自带一个概率。
2. **算术交给 Python。** 叙述是我写的，但所有计算都在代码里完成，所以报告里的每个数字都能追溯到输入。
3. **每次修改都要有理由。** 新信息先写成一份提案（“这份文件改变了这些输入，原因是……”），我批准之后，估值才会改变。

## 输入：数据从哪里来

所有数据都是免费的日终数据，没有付费数据源，也没有盘中价格。

| 来源 | 提供什么 | 用在哪里 |
|---|---|---|
| **Yahoo Finance**（日线） | 收盘价、拆股、财报日期 | 当前股价落在估值的哪个位置；图表背后的价格历史 |
| **SEC EDGAR 公告** | 10-K、10-Q、8-K 及附带的新闻稿 | 发生重大事件（延期、收购、融资）时完整阅读 |
| **SEC XBRL “company facts”** | 已披露的收入、现金、债务、股数、经营现金流、资本开支、股权激励 | 检查输入是否现实：需要多少增长、股数已经变化了多少 |
| **市场序列** | 10 年期美债收益率、3 个月国债收益率、VIX | 只作背景；唯一的直接用途是下文现金流检验里的折现率 |
| **研究与新闻** | 公司指引、分析师观点、行业新闻 | 作为假设的证据。外部报告用来找我方法里的漏洞，而不是直接抄数字 |

工具对外只发送股票代码；其余数据和笔记都留在本地。

## 一份估值是怎么算出来的

### 1. 三种未来，用简单倍数定价

每个情景我会选一个目标年份（航天公司是 2028 年）、一个收入数字和一个倍数，也就是市场到那时可能为这类业务的“每一元收入”付多少钱。企业价值减去净债务、除以稀释后股数，得到每股价值，再折现回今天。

引擎支持几种模型：EV/Sales、EV/EBITDA、靠存量资金赚利息的业务（比如稳定币发行方），以及针对研发管线的风险调整收入。如果一家公司有两块差别很大的业务，就各用各的倍数，也就是“分部加总”。

**对航天公司来说，分部很重要。** 它的核心业务（发射与航天系统）在三个情景里分别按 4 倍、8 倍、14 倍收入估值；它正在收购的是一家增长较慢的卫星通信运营商，只给 5 倍、6.5 倍、8 倍。如果把所有业务都按“航天公司”的倍数定价，结果会好看得多，也错得多。

### 2. 概率来自事件，而不是感觉

我不直接写“40% / 40% / 20%”，而是先说出区分这几个情景的事件，再给每个事件一个概率：

- *新一代中型火箭能否在 2027 年底前首飞？* 60%
- *如果首飞成功，2028 年能否至少发射 3 次？* 30%

熊市是“第一个事件失败”（40%）；牛市是“两个事件都成功”（60% × 30% = 18%）；其余都是基准（42%）。这比一个光秃秃的百分比更容易讨论，新消息来了也很清楚该改哪个数。

### 3. 现金流检验

倍数是一种捷径，而捷径可能藏着荒谬的假设。所以工具会对每个情景反问一句：*要让这个价值成立，公司需要长期保持多高的自由现金流率？* 计算时增长率在十年内逐步降到 3%，现金流按 10 年期美债收益率加 7 个百分点折现。结果超过 25% 就会警告，因为很少有公司能长期做到。

这个检验从不改变估值，只标出需要再看一眼的假设。

### 4. 价格区间与书面记录

每份估值文件还保存一组价格区间，把股价翻译成大白话：*明显悲观*、*基准区间*、*需要证明*、*牛市定价*、*完全成功*。财报或公告一出来，工具会整理一份“自上次更新以来发生了什么”的简报；我写提案、批准或否决，变更日志保留全部历史。

## 航天公司：几个结果

### 股价落在哪个区间

<figure>
<svg viewBox="0 0 720 380" role="img" aria-label="2026 年每日收盘价（以 12 月 11 日为 100）与估值文件中的价格区间" class="block h-auto w-full" font-size="12"><rect x="48" y="301.3" width="552" height="38.7" fill="var(--raised)"/><text x="610" y="324.7" fill="var(--ink-3)">明显悲观</text><rect x="48" y="262.6" width="552" height="29.0" fill="var(--raised)"/><text x="610" y="281.1" fill="var(--ink-3)">基准区间</text><rect x="48" y="224.0" width="552" height="29.0" fill="var(--accent-soft)"/><text x="610" y="242.5" fill="var(--accent)" font-weight="700">需要证明</text><rect x="48" y="175.6" width="552" height="38.7" fill="var(--raised)"/><text x="610" y="198.9" fill="var(--ink-3)">牛市定价</text><rect x="48" y="16.0" width="552" height="130.6" fill="var(--raised)"/><text x="610" y="85.3" fill="var(--ink-3)">完全成功</text><line x1="48" x2="600" y1="340.0" y2="340.0" stroke="var(--line)"/><text class="figure" x="40" y="344.0" text-anchor="end" fill="var(--ink-3)" font-size="11">0</text><line x1="48" x2="600" y1="286.0" y2="286.0" stroke="var(--line)"/><text class="figure" x="40" y="290.0" text-anchor="end" fill="var(--ink-3)" font-size="11">50</text><line x1="48" x2="600" y1="232.0" y2="232.0" stroke="var(--line)"/><text class="figure" x="40" y="236.0" text-anchor="end" fill="var(--ink-3)" font-size="11">100</text><line x1="48" x2="600" y1="178.0" y2="178.0" stroke="var(--line)"/><text class="figure" x="40" y="182.0" text-anchor="end" fill="var(--ink-3)" font-size="11">150</text><line x1="48" x2="600" y1="124.0" y2="124.0" stroke="var(--line)"/><text class="figure" x="40" y="128.0" text-anchor="end" fill="var(--ink-3)" font-size="11">200</text><line x1="48" x2="600" y1="70.0" y2="70.0" stroke="var(--line)"/><text class="figure" x="40" y="74.0" text-anchor="end" fill="var(--ink-3)" font-size="11">250</text><line x1="48" x2="600" y1="16.0" y2="16.0" stroke="var(--line)"/><text class="figure" x="40" y="20.0" text-anchor="end" fill="var(--ink-3)" font-size="11">300</text><text x="96.3" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">2月</text><text x="141.4" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">3月</text><text x="191.2" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">4月</text><text x="239.5" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">5月</text><text x="289.4" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">6月</text><text x="337.7" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">7月</text><text x="387.6" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">8月</text><text x="437.5" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">9月</text><text x="485.7" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">10月</text><text x="535.6" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">11月</text><text x="583.9" y="360" text-anchor="middle" fill="var(--ink-3)" font-size="11">12月</text><polyline points="48.0,193.0 52.8,188.9 54.4,173.6 56.0,177.4 57.7,179.3 59.3,176.0 64.1,170.0 65.7,172.5 67.3,162.4 68.9,164.5 70.6,153.8 77.0,167.6 78.6,170.2 80.2,169.9 81.8,168.1 86.6,184.4 88.2,171.7 89.9,168.7 91.5,174.3 93.1,185.2 97.9,196.6 99.5,182.8 101.1,198.6 102.8,211.7 104.3,200.2 109.2,193.3 110.8,200.7 112.4,205.4 114.0,212.3 115.6,209.6 122.1,204.9 123.7,196.1 125.2,191.9 126.8,202.9 131.7,204.2 133.3,204.7 134.9,204.2 136.5,199.5 138.1,206.4 143.0,202.7 144.6,204.4 146.1,201.0 147.8,204.6 149.4,204.4 154.3,201.7 155.8,206.7 157.4,200.9 159.0,207.8 160.7,207.7 165.5,202.1 167.1,188.0 168.7,205.7 170.3,200.9 171.9,210.0 176.7,208.5 178.3,212.2 180.0,199.1 181.6,212.4 183.2,222.1 188.0,229.0 189.6,215.8 191.2,213.3 192.9,209.0 199.3,209.1 200.9,211.7 202.5,206.5 204.1,211.0 205.8,208.4 210.5,203.4 212.2,200.4 213.8,197.6 215.4,179.6 217.0,176.1 221.8,167.0 223.4,172.4 225.1,165.9 226.7,176.3 228.2,185.9 233.1,180.9 234.7,188.0 236.3,191.1 237.9,180.5 239.5,187.6 244.4,184.7 246.0,187.7 247.5,176.3 249.1,188.0 250.8,136.0 255.6,113.1 257.2,112.6 258.8,99.9 260.4,83.7 262.0,98.7 266.9,86.3 268.4,93.8 270.1,80.4 271.7,97.4 273.3,77.4 279.7,63.1 281.3,49.5 283.0,53.7 284.6,62.5 289.4,103.3 291.0,101.5 292.6,118.2 294.2,108.0 295.9,127.1 300.6,120.2 302.3,130.7 303.9,136.8 305.5,118.0 307.1,142.0 311.9,128.7 313.5,137.6 315.2,131.1 316.8,132.6 323.2,146.1 324.8,156.1 326.4,174.8 328.1,184.0 329.6,176.5 334.5,150.5 336.1,143.4 337.7,146.4 339.3,145.8 345.7,160.0 347.4,178.7 349.0,178.8 350.5,180.4 352.1,183.3 357.0,191.6 358.6,187.6 360.2,192.6 361.8,209.8 363.4,209.2 368.3,212.8 369.9,206.4 371.4,205.1 373.1,204.7 374.7,216.5 379.6,210.6 381.1,216.5 382.7,226.7 384.3,214.9 386.0,214.4 390.8,203.8 392.4,196.0 394.0,195.3 395.6,193.7 397.2,179.8 402.0,185.2 403.6,185.3 405.3,183.0 406.9,185.1 408.5,184.8 413.3,181.3 414.9,186.9 416.5,193.3 418.2,198.9 419.8,199.7 424.6,207.9 426.2,210.6 427.8,212.0 429.4,209.4 431.0,215.5 435.8,216.4 437.5,219.1 439.1,217.9 440.7,216.6 442.2,215.8 448.7,212.6 450.4,218.0 451.9,220.2 453.5,218.2 458.4,219.0 460.0,217.1 461.6,216.8 463.2,208.8 464.8,215.1 469.7,204.9 471.3,200.8 472.8,204.0 474.4,197.6 476.1,196.9 480.9,200.4 482.5,205.2 484.1,205.3 485.7,203.7 487.3,197.0 492.2,198.8 493.7,194.9 495.4,201.0 497.0,207.7 498.6,208.1 503.4,212.9 505.0,215.8 506.6,225.6 508.3,233.1 509.9,241.7 514.7,240.7 516.3,241.6 517.9,236.2 519.5,241.0 521.2,238.3 525.9,236.0 527.6,227.2 529.2,226.7 530.8,225.7 532.4,234.2 537.2,239.3 538.8,234.7 540.5,238.7 542.1,251.1 543.7,237.3 548.5,226.2 550.1,218.7 551.7,212.0 553.4,216.1 554.9,221.0 559.8,229.1 561.4,233.5 563.0,237.3 564.6,241.4 566.2,252.1 571.0,244.0 572.7,251.1 574.3,249.1 577.4,241.7 582.3,235.1 583.9,227.4 585.5,226.7 587.1,223.7 588.7,231.8 593.6,234.6 595.2,229.5 596.7,227.7 598.4,230.4 600.0,232.0" fill="none" stroke="var(--ink)" stroke-width="1.75" stroke-linejoin="round"/><circle cx="600.0" cy="232.0" r="3.5" fill="var(--ink)" stroke="var(--page)" stroke-width="2"/><text x="590.0" y="262.0" text-anchor="end" fill="var(--ink)">12 月 11 日收盘 = 100</text></svg>
<figcaption>2026 年每日收盘价与估值文件中的价格区间，以 12 月 11 日收盘为 100。数据截至 2026-12-11。</figcaption>
</figure>

航天公司的股价在 2026 年初夏一度涨到约 270（按 12 月 11 日 = 100 计），之后回落。最近一次收盘落在“**需要证明**”区间：市场的定价高于我的基准情景，但还没有到“完全成功”。

### 三个情景与当前股价

<figure>
<svg viewBox="0 0 720 230" role="img" aria-label="三个情景的每股价值，与当前价格对比（当前价格为 100）" class="block h-auto w-full" font-size="12"><text x="52" y="67" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">熊市</text><rect x="64" y="52" width="74.1" height="22" rx="2" fill="var(--accent)" opacity="0.45"/><text class="figure" x="146.1" y="67" fill="var(--ink-2)">17 · 概率 40%</text><text x="52" y="119" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">基准</text><rect x="64" y="104" width="204.4" height="22" rx="2" fill="var(--accent)" opacity="0.65"/><text class="figure" x="282.3" y="119" fill="var(--ink-2)">46 · 概率 42%</text><text x="52" y="171" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">牛市</text><rect x="64" y="156" width="526.8" height="22" rx="2" fill="var(--accent)" opacity="0.85"/><text class="figure" x="598.8" y="171" fill="var(--ink-2)">120 · 概率 18%</text><line x1="274.3" x2="274.3" y1="34" y2="198" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="none"/><text class="figure" x="274.3" y="22" text-anchor="middle" fill="var(--accent)">加权 48</text><line x1="504.0" x2="504.0" y1="34" y2="198" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/><text class="figure" x="504.0" y="22" text-anchor="middle" fill="var(--ink)">当前价格 100</text><line x1="64" x2="64" y1="40" y2="198" stroke="var(--line-strong)"/></svg>
<figcaption>三个情景的每股价值，以当前股价为 100。概率来自两个事件：新火箭首飞（60%），以及首飞后的发射频率（30%）。</figcaption>
</figure>

| | 熊市 | 基准 | 牛市 |
|---|---|---|---|
| 每股价值（当前股价 = 100） | 17 | 46 | 120 |
| 概率 | 40% | 42% | 18% |

按概率加权的价值约为 **48**，不到当前股价的一半。当前股价离牛市情景比离基准情景近得多。换句话说：在这个价格买入，等于押注新火箭按时首飞，*并且*发射频率很快提上来。

### 三个月里我的看法怎么变

<figure>
<svg viewBox="0 0 720 300" role="img" aria-label="每次更新后的基准情景价值与股价（12 月 11 日收盘为 100）" class="block h-auto w-full" font-size="12"><line x1="48" x2="640" y1="250.0" y2="250.0" stroke="var(--line)"/><text class="figure" x="40" y="254.0" text-anchor="end" fill="var(--ink-3)" font-size="11">0</text><line x1="48" x2="640" y1="218.6" y2="218.6" stroke="var(--line)"/><text class="figure" x="40" y="222.6" text-anchor="end" fill="var(--ink-3)" font-size="11">20</text><line x1="48" x2="640" y1="187.1" y2="187.1" stroke="var(--line)"/><text class="figure" x="40" y="191.1" text-anchor="end" fill="var(--ink-3)" font-size="11">40</text><line x1="48" x2="640" y1="155.7" y2="155.7" stroke="var(--line)"/><text class="figure" x="40" y="159.7" text-anchor="end" fill="var(--ink-3)" font-size="11">60</text><line x1="48" x2="640" y1="124.3" y2="124.3" stroke="var(--line)"/><text class="figure" x="40" y="128.3" text-anchor="end" fill="var(--ink-3)" font-size="11">80</text><line x1="48" x2="640" y1="92.9" y2="92.9" stroke="var(--line)"/><text class="figure" x="40" y="96.9" text-anchor="end" fill="var(--ink-3)" font-size="11">100</text><line x1="48" x2="640" y1="61.4" y2="61.4" stroke="var(--line)"/><text class="figure" x="40" y="65.4" text-anchor="end" fill="var(--ink-3)" font-size="11">120</text><line x1="48" x2="640" y1="30.0" y2="30.0" stroke="var(--line)"/><text class="figure" x="40" y="34.0" text-anchor="end" fill="var(--ink-3)" font-size="11">140</text><text x="88.0" y="272" text-anchor="middle" fill="var(--ink-3)" font-size="11">9 月 23 日</text><text x="258.7" y="272" text-anchor="middle" fill="var(--ink-3)" font-size="11">12 月 11 日</text><text x="429.3" y="272" text-anchor="middle" fill="var(--ink-3)" font-size="11">12 月 12 日</text><text x="600.0" y="272" text-anchor="middle" fill="var(--ink-3)" font-size="11">12 月 14 日</text><polyline points="88.0,53.0 258.7,92.9 429.3,92.9 600.0,92.9" fill="none" stroke="var(--bench)" stroke-width="1.5" stroke-dasharray="4 4"/><polyline points="88.0,120.5 258.7,140.2 429.3,165.6 600.0,176.8" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/><circle cx="88.0" cy="53.0" r="3" fill="var(--bench)"/><text class="figure" x="88.0" y="43.0" text-anchor="middle" fill="var(--ink-3)">125</text><circle cx="258.7" cy="92.9" r="3" fill="var(--bench)"/><text class="figure" x="258.7" y="82.9" text-anchor="middle" fill="var(--ink-3)">100</text><circle cx="429.3" cy="92.9" r="3" fill="var(--bench)"/><text class="figure" x="429.3" y="82.9" text-anchor="middle" fill="var(--ink-3)">100</text><circle cx="600.0" cy="92.9" r="3" fill="var(--bench)"/><text class="figure" x="600.0" y="82.9" text-anchor="middle" fill="var(--ink-3)">100</text><circle cx="88.0" cy="120.5" r="3.5" fill="var(--accent)" stroke="var(--page)" stroke-width="2"/><text class="figure" x="88.0" y="140.5" text-anchor="middle" fill="var(--accent)">82</text><circle cx="258.7" cy="140.2" r="3.5" fill="var(--accent)" stroke="var(--page)" stroke-width="2"/><text class="figure" x="258.7" y="160.2" text-anchor="middle" fill="var(--accent)">70</text><circle cx="429.3" cy="165.6" r="3.5" fill="var(--accent)" stroke="var(--page)" stroke-width="2"/><text class="figure" x="429.3" y="185.6" text-anchor="middle" fill="var(--accent)">54</text><circle cx="600.0" cy="176.8" r="3.5" fill="var(--accent)" stroke="var(--page)" stroke-width="2"/><text class="figure" x="600.0" y="196.8" text-anchor="middle" fill="var(--accent)">47</text><line x1="48" x2="68" y1="12" y2="12" stroke="var(--accent)" stroke-width="2"/><text x="76" y="16" fill="var(--ink-2)">基准情景价值</text><line x1="188" x2="208" y1="12" y2="12" stroke="var(--bench)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="216" y="16" fill="var(--ink-2)">股价（更新前最后收盘）</text></svg>
<figcaption>每个点是一次批准的更新。股价取每次更新前的最后收盘价，后三次更新共用 12 月 11 日的收盘价。以 12 月 11 日收盘为 100。</figcaption>
</figure>

这是我觉得最有用的一张图，因为它展示了这套流程在起作用。每个点都是一次批准的更新：

- **9 月 23 日：** 第一份估值，基准情景 82。
- **12 月 11 日：** 新火箭首飞推迟到 2027 年，收购卫星通信运营商要靠增发新股来融资。基准降到 70。
- **12 月 12 日：** 一次方法修正。对照一份外部分析师报告后，我把卫星通信业务单独估值，并把 2028 年的价值折现回今天。基准降到 54。
- **12 月 14 日：** 概率改为由事件树推出，倍数也和现金流检验对齐。基准降到 47。

整个过程中股价一直远高于估值，这个差距就是“需要证明”的溢价。

### 现金流检验怎么说

<figure>
<svg viewBox="0 0 720 250" role="img" aria-label="每个情景需要长期保持的自由现金流率，与过去 12 个月的实际值对比" class="block h-auto w-full" font-size="12"><text class="figure" x="125.6" y="230" text-anchor="middle" fill="var(--ink-3)" font-size="11">-40%</text><text class="figure" x="248.8" y="230" text-anchor="middle" fill="var(--ink-3)" font-size="11">-20%</text><text class="figure" x="372.0" y="230" text-anchor="middle" fill="var(--ink-3)" font-size="11">0%</text><text class="figure" x="495.2" y="230" text-anchor="middle" fill="var(--ink-3)" font-size="11">20%</text><text class="figure" x="618.4" y="230" text-anchor="middle" fill="var(--ink-3)" font-size="11">40%</text><text x="52" y="55" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">熊市</text><rect x="372.0" y="40" width="197.1" height="22" rx="2" fill="var(--accent)" opacity="0.7"/><text class="figure" x="577.1" y="55" text-anchor="start" fill="var(--accent)">32%</text><text x="52" y="99" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">基准</text><rect x="372.0" y="84" width="166.3" height="22" rx="2" fill="var(--accent)" opacity="0.7"/><text class="figure" x="546.3" y="99" text-anchor="start" fill="var(--accent)">27%</text><text x="52" y="143" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">牛市</text><rect x="372.0" y="128" width="258.7" height="22" rx="2" fill="var(--accent)" opacity="0.7"/><text class="figure" x="638.7" y="143" text-anchor="start" fill="var(--accent)">42%</text><text x="52" y="187" text-anchor="end" fill="var(--ink)" font-weight="700" font-size="13">当前</text><rect x="88.6" y="172" width="283.4" height="22" rx="2" fill="var(--neg)" opacity="0.85"/><text class="figure" x="96.6" y="187" text-anchor="start" fill="var(--page)">−46%</text><line x1="372.0" x2="372.0" y1="32" y2="202" stroke="var(--line-strong)"/><line x1="526.0" x2="526.0" y1="26" y2="202" stroke="var(--neg)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="526.0" y="20" text-anchor="middle" fill="var(--neg)">25% 警戒线</text></svg>
<figcaption>每个情景需要长期保持的自由现金流率；“当前”是截至 2026 年 9 月 30 日的过去 12 个月，来自 SEC 公告。这个检验只用来检查，从不计入估值。</figcaption>
</figure>

过去 12 个月（截至 2026 年 9 月 30 日），航天公司的自由现金流率是 **−46%**：它在新火箭上投入很大。即便是熊市情景也需要长期保持 32% 的现金流率，牛市需要 42%，三个情景全部超过 25% 的警戒线。

一个反直觉的细节：熊市需要的现金流率*高于*基准。熊市假设增长更慢，公司用来“长成”这个价值的扩张年份更少，所以每一元收入必须挤出更多现金。

这个检验并不说估值是错的。它说的是：每一个情景，哪怕是悲观的那个，都暗含着这家公司最终会比今天几乎所有公司都更赚钱。在牛市一端买入之前，这一点值得知道。

## 到目前为止学到的

- **把假设写下来，假设就会变。** 第一次之后的每次更新都*降低*了估值，主要是因为把方法写清楚之后，我看到了自己哪里太慷慨。
- **区间胜过单一数字。** “17 到 120，加权约 48”比任何一个目标价都更诚实。
- **检验比模型更重要。** 最有用的反而是最无聊的部分：现金流检验、股数检验、变更日志。

*用 Python、pandas 和 Streamlit 构建，借助 Claude Code 完成。所有数据都是免费的日终数据。再说一次：不构成投资建议。*
