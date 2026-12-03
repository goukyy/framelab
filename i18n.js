/* FrameLab i18n — 简体中文 / 繁體中文 / English
   词典独立成文件，切换语言时静态文案与动态面板一起重渲染。
   新增语言：补主词典 + 各版本增量词条 + DICTS / LOCALES。
   SPDX-License-Identifier: MIT */
(() => {
'use strict';

const ZH = {
  meta: {
    title: 'FrameLab · 取景台',
    titleSuffix: '取景台',
    brandSub: '给内容创作者的拍摄辅助台'
  },
  lang: { label: '语言', zhCN: '简体中文', zhTW: '繁體中文', en: 'English' },
  chip: {
    engine: '本地规则引擎 v0.1',
    engineTip: '画面分析全部在本机完成，不上传任何图像',
    demo: '演示画面', back: '后置摄像头', front: '前置摄像头', sample: '导入样张'
  },
  hud: {
    score: '启发式画面评分', align: '机位对齐度', alignOff: '上传参考图后开始比对',
    level: '水平仪', phase: '当前光线', phasePending: '读取中…',
    scoreTip: '水平 {a}/25 · 构图 {b}/30 · 曝光 {c}/25 · 层次 {d}/20',
    levelOk: '已水平 ✓', levelRight: '右高', levelLeft: '左高', levelPending: '待校准'
  },
  guide: {
    initial: '点「智能扫描」分析画面，或点画面指定主体',
    manual: '已手动指定主体，跟随引导调整机位',
    off: '构图辅助已关闭',
    done: '主体进入目标圈 · 按快门 ✓',
    demoGood: '圈位已对齐 · 开启摄像头后用真人对照目标圈',
    follow: '跟随引导：',
    turnLeft: '手机向左转', turnRight: '手机向右转',
    up: '机位抬高', down: '机位压低',
    closer: '再靠近一点', farther: '退后一点',
    cameraFallback: '未获得摄像头权限，当前是演示画面 · 点「开启摄像头」重试'
  },
  bar: {
    camera: '开启摄像头', cameraOff: '关闭摄像头', demo: '演示画面', sample: '导入样张',
    shuffle: '随机换一个机位，看看引导怎么变', flip: '切换前后摄像头',
    filter: '滤镜', scan: '智能扫描', shutter: '拍下当前画面（不含辅助线）'
  },
  filters: { none:'原片', fuji:'富士 CC', kodak:'柯达金 200', polar:'宝丽来', mono:'黑白 TRI-X', cool:'冷调青' },
  comps: { thirds:'三分法', golden:'黄金分割', center:'中心对称', diagonal:'对角线', spiral:'螺旋', off:'关闭' },
  shot: { recent:'最近成片', save:'存入日志' },
  tabs: { compose:'构图', params:'参数', light:'光线', log:'日志' },
  tag: { overlay:'叠加在取景上', replica:'半透明对齐', local:'本地计算', figure:'圆形目标',
         gyroDemo:'演示滑块', gyroLive:'陀螺仪实时', astro:'纯本地天文算法', equiv:'等效 35mm', localStore:'存本机' },
  compose: {
    laws:'构图法则', grid:'显示辅助网格',
    modes: { thirds:'三分法', golden:'黄金分割', center:'中心对称', diagonal:'对角线', spiral:'螺旋', off:'关闭' },
    figure:'圆形目标圈',
    figureHint:'对着实时取景，把主体挪进圆形目标圈里。可拖动圈改位置、拖滑块改直径，勾选吸附时会自动贴到构图点。',
    figureShow:'显示目标圈', figureSnap:'吸附构图点', figureHeight:'目标圈直径', figureReset:'重置位置',
    replica:'机位复刻',
    replicaHint:'把上次满意的画面传上来，半透明盖在取景上对齐。每期口播、产品图的机位就能保持一致。',
    replicaUpload:'上传参考图', replicaClear:'清除', replicaOpacity:'参考图不透明度',
    replicaAlign:'对齐度', replicaOff:'未启用',
    smart:'智能引导',
    smartHint:'扫描画面找出主体，把主体引导到构图点，并提示手机该往哪挪。也可以直接在取景画面上点一下，手动指定主体。',
    smartScan:'扫一扫，给引导', smartGuide:'引导线', smartStrength:'引导强度',
    strength0:'仅文字', strength1:'标准', strength2:'强引导',
    level:'水平仪',
    levelHint:'手机上会自动读取陀螺仪。桌面没有传感器，用滑块模拟倾斜来试效果。',
    levelTilt:'倾斜角', levelEnable:'启用陀螺仪'
  },
  align: {
    right:'机位向右微调', left:'机位向左微调', up:'略抬高', down:'略压低',
    matched:'机位基本对上了', barOff:'未启用'
  },
  params: {
    noticeTitle:'关于「调光圈」说句实话',
    noticeBody:'手机镜头基本是固定物理光圈，网页也拿不到硬件控制权。这里给的是<b>目标参数与学习卡</b>：外接相机 / 专业模式时照着套，拍完记进日志做复盘。',
    scene:'拍摄题材', table:'建议参数', why:'为什么这么设'
  },
  scenes: {
    portrait: {
      name:'人像 / 口播',
      rows:[['等效焦段','50–85mm (2×–3×)'],['目标光圈','f/1.8–2.8'],['快门','1/125s 以上'],
            ['ISO','100–400'],['机位高度','眼平略低 5°'],['主体位置','三分点 · 视线留白']],
      why:['<b>为什么用 2×–3×：</b>手机的 1× 广角凑近拍人脸会把鼻子放大、脸边缘拉变形。退后两步用 2×，透视立刻正常。',
           '<b>光圈是「目标效果」：</b>手机物理光圈固定，背景虚化靠算法人像模式或后期。真要浅景深，让人离背景至少 2 米。',
           '<b>口播连载的关键：</b>固定机位高度、固定人物在画面里的位置。用「机位复刻」传上一期的成片，比记参数管用。']
    },
    landscape: {
      name:'风光 / 建筑',
      rows:[['等效焦段','24–35mm (0.5× / 1×)'],['目标光圈','f/8–f/11'],['快门','1/250s'],
            ['ISO','100'],['机位高度','视水平线定'],['主体位置','前景 + 引导线']],
      why:['<b>水平线是第一位：</b>风景里 0.5° 的歪斜比曝光错一档更刺眼。先看左下角水平仪变绿再按快门。',
           '<b>找前景：</b>只拍远山会平。在画面下三分之一放一块石头、栏杆或枝条，纵深立刻出来。',
           '<b>黄金时刻：</b>太阳高度 6° 以下时影子拉长、光比柔和。看「光线」页算好时间再去。']
    },
    food: {
      name:'产品 / 静物',
      rows:[['等效焦段','50mm (2×)'],['目标光圈','f/2.8–f/4'],['快门','1/60s'],
            ['ISO','200–400'],['机位高度','45° 俯拍或平视'],['主体位置','中心 / 黄金点']],
      why:['<b>光比镜头重要：</b>靠窗的侧逆光 + 一张白纸补暗面，比换滤镜有效得多。别用头顶直射灯。',
           '<b>平视拍高度，45° 拍摆盘：</b>同一个产品，两种机位讲两件事。连载内容选一种就别来回换。',
           '<b>机位复刻最值钱的场景：</b>产品图每期一致，观众才会形成记忆点。']
    },
    night: {
      name:'夜景 / 弱光',
      rows:[['等效焦段','24–35mm (1×)'],['目标光圈','f/1.8（手机固定）'],['快门','1/10–1/30s'],
            ['ISO','800–1600'],['支撑','靠墙 / 小三脚架'],['主体位置','以光源为锚点']],
      why:['<b>先找光源：</b>霓虹、路灯、橱窗都能当画面里的锚点，纯黑背景加一个亮点就成立。',
           '<b>稳比参数重要：</b>手抖是夜景废片第一原因。靠栏杆、双肘夹紧，按快门后别马上收手。',
           '<b>避开自动提亮：</b>手机会把夜景拉成灰白。点一下画面亮部把测光压下来，夜色才回来。']
    }
  },
  light: {
    location:'位置', locate:'定位', lat:'纬度', lon:'经度',
    hint:'默认时区 UTC+8。算法用 NOAA 简化太阳位置公式，无需联网、不请求任何接口。',
    today:'今天', advice:'拍摄建议',
    cities: { beijing:'北京', shanghai:'上海', guangzhou:'广州', shenzhen:'深圳', jinan:'济南', hangzhou:'杭州', chengdu:'成都' },
    legendBlue:'蓝调时刻', legendGold:'黄金时刻', legendDay:'日光',
    nowPrefix:'此刻：', sunAlt:'太阳高度', local:'当地',
    window:'黄金时刻窗口：', noneToday:'今日无', tomorrow:'明天早上',
    adviceDay:['<b>光比太大：</b>正午顶光会在眼窝和鼻子下压出硬影。找屋檐、树荫，或者把人转到背光侧再用反光补。',
               '<b>别急着拍：</b>今天的黄金时刻是 {win}，差这两小时，画面质感能差一个档。'],
    adviceGold:['<b>现在是最好拍的窗口：</b>太阳低、影子长、色温暖。侧光拍人、逆光拍轮廓都成立。',
                '<b>动作快：</b>黄金时刻通常只有 {mins} 分钟左右，先定机位再按快门。'],
    adviceBlue:['<b>蓝调时刻：</b>天空是饱和的深蓝，城市灯光刚好亮起来。适合拍带灯的街景和建筑轮廓。',
                '<b>要稳：</b>光线已经很弱，靠墙或找个支撑，别让手抖毁掉这个时段。'],
    adviceNight:['<b>暗光：</b>把画面里的光源当主体，别指望把整片黑提亮。',
                 '<b>下一个黄金时刻：</b>{next}，可以先记进拍摄计划。']
  },
  phase: { day:'日光直射', gold:'黄金时刻', blue:'蓝调时刻', night:'夜间 / 暗光' },
  log: {
    title:'拍摄台账', export:'导出 JSON', clear:'清空', records:'记录',
    empty:'还没有记录。<br>按快门后点「存入日志」，就能攒下自己的机位台账。',
    total:'总拍摄', avg:'平均分', top:'常用构图', scoreUnit:'分',
    count:'{n} 条', confirm:'确定清空 {n} 条拍摄记录？此操作不可撤销，建议先导出。'
  },
  foot: { left:'画面不出设备 · 无账号 · 无上传', right:'FrameLab v0.2 · 测试版' },
  install: {
    btn:'装到手机', title:'安装到手机',
    tip:'在线链接本身就是完整 app。iPhone：用 Safari 打开 → 点「分享」→「添加到主屏幕」；Android：用 Chrome 打开 → 右上菜单 →「安装应用 / 添加到主屏幕」。装好后可离线打开，第一次使用需允许摄像头权限。'
  },
  toast: {
    cameraOn:'摄像头已开启，画面只在本机处理',
    cameraNoApi:'这个环境拿不到摄像头，用「导入样张」或演示画面也能体验全部引导',
    cameraFail:'摄像头没打开：{reason}',
    denied:'权限被拒绝',
    demoShuffle:'换了个机位，看引导线怎么变',
    sampleLoaded:'样张已载入，可以试试扫描和机位复刻',
    refLoaded:'参考图已叠加，对齐度开始实时计算',
    saved:'已存入台账，去「日志」页看复盘',
    scanDone:'已识别主体，把主体挪进圆形目标圈',
    subjectSet:'主体已指定；再点「智能扫描」可切回自动识别',
    refCleared:'参考图已移除',
    locating:'正在定位…', located:'已按当前位置重算',
    locateFail:'定位没成功，手动填一下经纬度吧', geoNo:'这台设备不支持定位，手动填经纬度也一样',
    gyroOn:'水平仪已接管陀螺仪', gyroFail:'方向权限没拿到，继续用滑块',
    gyroDenied:'方向权限没给，继续用滑块', gyroNo:'这台设备没有方向传感器，用滑块模拟',
    storageFull:'本机存储满了，建议先导出并清空',
    cleared:'台账已清空',
    figureReset:'目标圈已回到构图点'
  }
};

const TW = {
  meta: { title:'FrameLab · 取景台', titleSuffix:'取景台', brandSub:'給內容創作者的拍攝輔助台' },
  lang: { label:'語言', zhCN:'簡體中文', zhTW:'繁體中文', en:'English' },
  chip: {
    engine:'本機規則引擎 v0.1', engineTip:'畫面分析全部在本機完成，不上傳任何影像',
    demo:'演示畫面', back:'後置相機', front:'前置相機', sample:'導入樣張'
  },
  hud: {
    score:'啟發式畫面評分', align:'機位對齊度', alignOff:'上傳參考圖後開始比對',
    level:'水平儀', phase:'當前光線', phasePending:'讀取中…',
    scoreTip:'水平 {a}/25 · 構圖 {b}/30 · 曝光 {c}/25 · 層次 {d}/20',
    levelOk:'已水平 ✓', levelRight:'右高', levelLeft:'左高', levelPending:'待校準'
  },
  guide: {
    initial:'點「智慧掃描」分析畫面，或點畫面指定主體',
    manual:'已手動指定主體，跟隨引導調整機位', off:'構圖輔助已關閉',
    done:'主體進入目標圈 · 按快門 ✓',
    demoGood:'圈位已對齊 · 開啟攝影機後用真人對照目標圈',
    follow:'跟隨引導：',
    turnLeft:'手機向左轉', turnRight:'手機向右轉', up:'機位抬高', down:'機位壓低',
    closer:'再靠近一點', farther:'退後一點',
    cameraFallback:'未取得相機權限，目前是演示畫面 · 點「開啟相機」重試'
  },
  bar: {
    camera:'開啟相機', cameraOff:'關閉相機', demo:'演示畫面', sample:'導入樣張',
    shuffle:'隨機換一個機位，看看引導怎麼變', flip:'切換前後相機',
    filter:'濾鏡', scan:'智慧掃描', shutter:'拍下當前畫面（不含輔助線）'
  },
  filters: { none:'原片', fuji:'富士 CC', kodak:'柯達金 200', polar:'寶麗來', mono:'黑白 TRI-X', cool:'冷調青' },
  comps: { thirds:'三分法', golden:'黃金分割', center:'中心對稱', diagonal:'對角線', spiral:'螺旋', off:'關閉' },
  shot: { recent:'最近成片', save:'存入日誌' },
  tabs: { compose:'構圖', params:'參數', light:'光線', log:'日誌' },
  tag: { overlay:'疊加在取景上', replica:'半透明對齊', local:'本機計算', figure:'圓形目標',
         gyroDemo:'演示滑桿', gyroLive:'陀螺儀即時', astro:'純本機天文演算法', equiv:'等效 35mm', localStore:'存本機' },
  compose: {
    laws:'構圖法則', grid:'顯示輔助網格',
    modes: { thirds:'三分法', golden:'黃金分割', center:'中心對稱', diagonal:'對角線', spiral:'螺旋', off:'關閉' },
    figure:'圓形目標圈',
    figureHint:'對著即時取景，把主體挪進圓形目標圈裡。可拖動圈改位置、拖滑桿改直徑，勾選吸附時會自動貼到構圖點。',
    figureShow:'顯示目標圈', figureSnap:'吸附構圖點', figureHeight:'目標圈直徑', figureReset:'重設位置',
    replica:'機位復刻',
    replicaHint:'把上次滿意的畫面傳上來，半透明蓋在取景上對齊。每期口播、產品圖的機位就能保持一致。',
    replicaUpload:'上傳參考圖', replicaClear:'清除', replicaOpacity:'參考圖不透明度',
    replicaAlign:'對齊度', replicaOff:'未啟用',
    smart:'智慧引導',
    smartHint:'掃描畫面找出主體，把主體引導到構圖點，並提示手機該往哪挪。也可以直接在取景畫面上點一下，手動指定主體。',
    smartScan:'掃一掃，給引導', smartGuide:'引導線', smartStrength:'引導強度',
    strength0:'僅文字', strength1:'標準', strength2:'強引導',
    level:'水平儀',
    levelHint:'手機上會自動讀取陀螺儀。桌面沒有感測器，用滑桿模擬傾斜來試效果。',
    levelTilt:'傾斜角', levelEnable:'啟用陀螺儀'
  },
  align: { right:'機位向右微調', left:'機位向左微調', up:'略抬高', down:'略壓低', matched:'機位基本對上了', barOff:'未啟用' },
  params: {
    noticeTitle:'關於「調光圈」說句實在話',
    noticeBody:'手機鏡頭基本是固定物理光圈，網頁也拿不到硬體控制權。這裡給的是<b>目標參數與學習卡</b>：外接相機 / 專業模式時照著套，拍完記進日誌做複盤。',
    scene:'拍攝題材', table:'建議參數', why:'為什麼這麼設'
  },
  scenes: {
    portrait: {
      name:'人像 / 口播',
      rows:[['等效焦段','50–85mm (2×–3×)'],['目標光圈','f/1.8–2.8'],['快門','1/125s 以上'],
            ['ISO','100–400'],['機位高度','眼平略低 5°'],['主體位置','三分點 · 視線留白']],
      why:['<b>為什麼用 2×–3×：</b>手機的 1× 廣角湊近拍人臉會把鼻子放大、臉邊緣拉變形。退後兩步用 2×，透視立刻正常。',
           '<b>光圈是「目標效果」：</b>手機物理光圈固定，背景虛化靠演算法人像模式或後期。真要淺景深，讓人離背景至少 2 米。',
           '<b>口播連載的關鍵：</b>固定機位高度、固定人物在畫面裡的位置。用「機位復刻」傳上一期的成片，比記參數管用。']
    },
    landscape: {
      name:'風光 / 建築',
      rows:[['等效焦段','24–35mm (0.5× / 1×)'],['目標光圈','f/8–f/11'],['快門','1/250s'],
            ['ISO','100'],['機位高度','視水平線定'],['主體位置','前景 + 引導線']],
      why:['<b>水平線是第一位：</b>風景裡 0.5° 的歪斜比曝光錯一檔更刺眼。先看左下角水平儀變綠再按快門。',
           '<b>找前景：</b>只拍遠山會平。在畫面下三分之一放一塊石頭、欄杆或枝條，縱深立刻出來。',
           '<b>黃金時刻：</b>太陽高度 6° 以下時影子拉長、光比柔和。看「光線」頁算好時間再去。']
    },
    food: {
      name:'產品 / 靜物',
      rows:[['等效焦段','50mm (2×)'],['目標光圈','f/2.8–f/4'],['快門','1/60s'],
            ['ISO','200–400'],['機位高度','45° 俯拍或平視'],['主體位置','中心 / 黃金點']],
      why:['<b>光比鏡頭重要：</b>靠窗的側逆光 + 一張白紙補暗面，比換濾鏡有效得多。別用頭頂直射燈。',
           '<b>平視拍高度，45° 拍擺盤：</b>同一個產品，兩種機位講兩件事。連載內容選一種就別來回換。',
           '<b>機位復刻最值錢的場景：</b>產品圖每期一致，觀眾才會形成記憶點。']
    },
    night: {
      name:'夜景 / 弱光',
      rows:[['等效焦段','24–35mm (1×)'],['目標光圈','f/1.8（手機固定）'],['快門','1/10–1/30s'],
            ['ISO','800–1600'],['支撐','靠牆 / 小三腳架'],['主體位置','以光源為錨點']],
      why:['<b>先找光源：</b>霓虹、路燈、櫥窗都能當畫面裡的錨點，純黑背景加一個亮點就成立。',
           '<b>穩比參數重要：</b>手抖是夜景廢片第一原因。靠欄杆、雙肘夾緊，按快門後別馬上收手。',
           '<b>避開自動提亮：</b>手機會把夜景拉成灰白。點一下畫面亮部把測光壓下來，夜色才回來。']
    }
  },
  light: {
    location:'位置', locate:'定位', lat:'緯度', lon:'經度',
    hint:'預設時區 UTC+8。演算法用 NOAA 簡化太陽位置公式，無需連網、不請求任何介面。',
    today:'今天', advice:'拍攝建議',
    cities: { beijing:'北京', shanghai:'上海', guangzhou:'廣州', shenzhen:'深圳', jinan:'濟南', hangzhou:'杭州', chengdu:'成都' },
    legendBlue:'藍調時刻', legendGold:'黃金時刻', legendDay:'日光',
    nowPrefix:'此刻：', sunAlt:'太陽高度', local:'當地',
    window:'黃金時刻視窗：', noneToday:'今日無', tomorrow:'明天早上',
    adviceDay:['<b>光比太大：</b>正午頂光會在眼窩和鼻子下壓出硬影。找屋簷、樹蔭，或者把人轉到背光側再用反光補。',
               '<b>別急著拍：</b>今天的黃金時刻是 {win}，差這兩小時，畫面質感能差一個檔。'],
    adviceGold:['<b>現在是最好拍的視窗：</b>太陽低、影子長、色溫暖。側光拍人、逆光拍輪廓都成立。',
                '<b>動作快：</b>黃金時刻通常只有 {mins} 分鐘左右，先定機位再按快門。'],
    adviceBlue:['<b>藍調時刻：</b>天空是飽和的深藍，城市燈光剛好亮起來。適合拍帶燈的街景和建築輪廓。',
                '<b>要穩：</b>光線已經很弱，靠牆或找個支撐，別讓手抖毀掉這個時段。'],
    adviceNight:['<b>暗光：</b>把畫面裡的光源當主體，別指望把整片黑提亮。',
                 '<b>下一個黃金時刻：</b>{next}，可以先記進拍攝計畫。']
  },
  phase: { day:'日光直射', gold:'黃金時刻', blue:'藍調時刻', night:'夜間 / 暗光' },
  log: {
    title:'拍攝台帳', export:'匯出 JSON', clear:'清空', records:'紀錄',
    empty:'還沒有紀錄。<br>按快門後點「存入日誌」，就能攢下自己的機位台帳。',
    total:'總拍攝', avg:'平均分', top:'常用構圖', scoreUnit:'分',
    count:'{n} 筆', confirm:'確定清空 {n} 筆拍攝紀錄？此動作無法復原，建議先匯出。'
  },
  foot: { left:'畫面不離裝置 · 無帳號 · 不上傳', right:'FrameLab v0.2 · 測試版' },
  install: {
    btn:'裝到手機', title:'安裝到手機',
    tip:'線上連結本身就是完整 app。iPhone：用 Safari 開啟 → 點「分享」→「加入主畫面」；Android：用 Chrome 開啟 → 右上選單 →「安裝應用程式 / 加入主畫面」。裝好後可離線開啟，第一次使用需允許相機權限。'
  },
  toast: {
    cameraOn:'相機已開啟，畫面只在本機處理',
    cameraNoApi:'這個環境拿不到相機，用「導入樣張」或演示畫面也能體驗全部引導',
    cameraFail:'相機沒打開：{reason}', denied:'權限被拒絕',
    demoShuffle:'換了個機位，看引導線怎麼變',
    sampleLoaded:'樣張已載入，可以試試掃描和機位復刻',
    refLoaded:'參考圖已疊加，對齊度開始即時計算',
    saved:'已存入台帳，去「日誌」頁看複盤',
    scanDone:'已辨識主體，把主體挪進圓形目標圈',
    subjectSet:'主體已指定；再點「智慧掃描」可切回自動辨識',
    refCleared:'參考圖已移除',
    locating:'正在定位…', located:'已按目前位置重算',
    locateFail:'定位沒成功，手動填一下經緯度吧', geoNo:'這台裝置不支援定位，手動填經緯度也一樣',
    gyroOn:'水平儀已接管陀螺儀', gyroFail:'方向權限沒拿到，繼續用滑桿',
    gyroDenied:'方向權限沒給，繼續用滑桿', gyroNo:'這台裝置沒有方向感測器，用滑桿模擬',
    storageFull:'本機儲存滿了，建議先匯出並清空', cleared:'台帳已清空',
    figureReset:'目標圈已回到構圖點'
  }
};

const EN = {
  meta: { title:'FrameLab · Viewfinder', titleSuffix:'Viewfinder', brandSub:'A shooting assistant for creators' },
  lang: { label:'Language', zhCN:'简体中文', zhTW:'繁體中文', en:'English' },
  chip: {
    engine:'On-device rules v0.1', engineTip:'All image analysis runs locally. Nothing is uploaded.',
    demo:'Demo view', back:'Rear camera', front:'Front camera', sample:'Imported photo'
  },
  hud: {
    score:'Heuristic score', align:'Framing match', alignOff:'Add a reference photo to compare',
    level:'Level', phase:'Light now', phasePending:'Reading…',
    scoreTip:'Level {a}/25 · Composition {b}/30 · Exposure {c}/25 · Tonal range {d}/20',
    levelOk:'Level ✓', levelRight:'Right high', levelLeft:'Left high', levelPending:'Not set'
  },
  guide: {
    initial:'Tap Smart Scan to analyse, or tap the viewfinder to set the subject',
    manual:'Subject pinned manually — follow the guide', off:'Composition guide is off',
    done:'Subject inside the target ring · shoot ✓',
    demoGood:'Ring aligned — start the camera to place a real subject inside it',
    follow:'Follow the guide: ',
    turnLeft:'Pan phone left', turnRight:'Pan phone right', up:'Raise the phone', down:'Lower the phone',
    closer:'Move closer', farther:'Step back',
    cameraFallback:'No camera permission — showing demo view. Tap Start Camera to retry'
  },
  bar: {
    camera:'Start camera', cameraOff:'Stop camera', demo:'Demo view', sample:'Import photo',
    shuffle:'Shuffle the demo framing', flip:'Switch front / rear camera',
    filter:'Film', scan:'Smart Scan', shutter:'Capture current frame (without guides)'
  },
  filters: { none:'Original', fuji:'Fuji CC', kodak:'Kodak Gold 200', polar:'Polaroid', mono:'B&W TRI-X', cool:'Cool teal' },
  comps: { thirds:'Rule of thirds', golden:'Golden ratio', center:'Center', diagonal:'Diagonals', spiral:'Spiral', off:'Off' },
  shot: { recent:'Latest shot', save:'Save to log' },
  tabs: { compose:'Compose', params:'Settings', light:'Light', log:'Log' },
  tag: { overlay:'Overlaid on viewfinder', replica:'Overlay align', local:'On-device', figure:'Circular target',
         gyroDemo:'Demo slider', gyroLive:'Live gyroscope', astro:'Local astronomy', equiv:'35mm equiv.', localStore:'On device' },
  compose: {
    laws:'Composition rule', grid:'Show grid',
    modes: { thirds:'Thirds', golden:'Golden', center:'Center', diagonal:'Diagonals', spiral:'Spiral', off:'Off' },
    figure:'Circular target ring',
    figureHint:'Point at the live view and move the subject into the circular target ring. Drag the ring to reposition, use the slider for its diameter, or enable Snap to lock it to a composition point.',
    figureShow:'Show target ring', figureSnap:'Snap to composition point', figureHeight:'Target ring diameter', figureReset:'Reset position',
    replica:'Framing replay',
    replicaHint:'Upload a frame you liked, overlay it semi-transparently and line up the new shot. Keeps every episode and product shot consistent.',
    replicaUpload:'Upload reference', replicaClear:'Clear', replicaOpacity:'Reference opacity',
    replicaAlign:'Alignment', replicaOff:'Not active',
    smart:'Smart guide',
    smartHint:'Scans the frame for the subject, guides it to a composition point and tells you how to move the phone. You can also tap anywhere to pin the subject manually.',
    smartScan:'Scan & guide', smartGuide:'Guide arrows', smartStrength:'Guide level',
    strength0:'Text only', strength1:'Standard', strength2:'Strong',
    level:'Level',
    levelHint:'Reads the gyroscope on a phone. Desktops have no sensor — use the slider to simulate tilt.',
    levelTilt:'Tilt', levelEnable:'Enable gyroscope'
  },
  align: { right:'Nudge camera right', left:'Nudge camera left', up:'Raise slightly', down:'Lower slightly', matched:'Framing lines up', barOff:'Not active' },
  params: {
    noticeTitle:'An honest note about aperture',
    noticeBody:'Phone lenses have a fixed physical aperture and a web page cannot control the hardware. What you see here is a <b>target setting and learning card</b>: apply it on an external camera or in Pro mode, then log the shot for review.',
    scene:'Subject', table:'Suggested settings', why:'Why these settings'
  },
  scenes: {
    portrait: {
      name:'Portrait / Talking head',
      rows:[['Focal length','50–85mm (2×–3×)'],['Target aperture','f/1.8–2.8'],['Shutter','1/125s or faster'],
            ['ISO','100–400'],['Camera height','Slightly below eye level'],['Subject position','Third point · looking room']],
      why:['<b>Why 2×–3×:</b> Shooting a face up close on the 1× wide lens exaggerates the nose and stretches the face. Step back two paces and switch to 2× for natural perspective.',
           '<b>Aperture is a target look:</b> Phone aperture is fixed; background blur comes from computational portrait mode or editing. For real separation, keep the subject at least 2 m from the background.',
           '<b>For episodic content:</b> Lock camera height and where the person sits in the frame. Framing Replay with last episode’s shot beats memorising settings.']
    },
    landscape: {
      name:'Landscape / Architecture',
      rows:[['Focal length','24–35mm (0.5× / 1×)'],['Target aperture','f/8–f/11'],['Shutter','1/250s'],
            ['ISO','100'],['Camera height','Set by horizon'],['Subject position','Foreground + leading lines']],
      why:['<b>Level first:</b> A 0.5° tilt hurts a landscape more than a stop of exposure error. Wait for the level indicator to turn green.',
           '<b>Find a foreground:</b> Distant hills alone look flat. Put a rock, railing or branch in the bottom third to build depth.',
           '<b>Golden hour:</b> Below 6° solar altitude the shadows stretch and contrast softens. Check the Light tab before heading out.']
    },
    food: {
      name:'Product / Still life',
      rows:[['Focal length','50mm (2×)'],['Target aperture','f/2.8–f/4'],['Shutter','1/60s'],
            ['ISO','200–400'],['Camera height','45° overhead or eye level'],['Subject position','Center / golden point']],
      why:['<b>Light beats glass:</b> Window side-backlight plus a white card to fill shadows does more than any filter. Avoid overhead direct light.',
           '<b>Eye level shows height, 45° shows layout:</b> Two angles tell two different stories. For a series, pick one and stick with it.',
           '<b>Where Framing Replay pays off:</b> Consistent product shots are what make a series recognisable.']
    },
    night: {
      name:'Night / Low light',
      rows:[['Focal length','24–35mm (1×)'],['Target aperture','f/1.8 (fixed on phones)'],['Shutter','1/10–1/30s'],
            ['ISO','800–1600'],['Support','Wall or small tripod'],['Subject position','Anchor on a light source']],
      why:['<b>Find a light source:</b> Neon, street lamps and shop windows all make good anchors — a single bright point against black is enough.',
           '<b>Stability beats settings:</b> Hand shake is the number one cause of bad night shots. Brace against a rail, tuck your elbows in, and hold still after the shutter.',
           '<b>Avoid auto-brightening:</b> Phones push night scenes to grey. Tap a bright area to pull the metering down and get the night back.']
    }
  },
  light: {
    location:'Location', locate:'Locate', lat:'Latitude', lon:'Longitude',
    hint:'Default time zone UTC+8. Uses a simplified NOAA solar position formula — works offline, calls no API.',
    today:'Today', advice:'Shooting advice',
    cities: { beijing:'Beijing', shanghai:'Shanghai', guangzhou:'Guangzhou', shenzhen:'Shenzhen', jinan:'Jinan', hangzhou:'Hangzhou', chengdu:'Chengdu' },
    legendBlue:'Blue hour', legendGold:'Golden hour', legendDay:'Daylight',
    nowPrefix:'Right now: ', sunAlt:'Solar altitude', local:'Local',
    window:'Golden hour window: ', noneToday:'None today', tomorrow:'tomorrow morning',
    adviceDay:['<b>Contrast is harsh:</b> Midday overhead light carves hard shadows under the eyes and nose. Find eaves or shade, or turn the subject into backlight and fill it.',
               '<b>Worth waiting:</b> Golden hour today is {win}. Those two hours can change the whole look.'],
    adviceGold:['<b>Best window of the day:</b> Low sun, long shadows, warm colour. Side light for portraits, backlight for silhouettes.',
                '<b>Move fast:</b> Golden hour usually lasts only {mins} minutes. Set the framing first, then shoot.'],
    adviceBlue:['<b>Blue hour:</b> The sky turns deep saturated blue just as city lights come on. Great for lit streets and building silhouettes.',
                '<b>Stay steady:</b> Light is already low — brace against a wall so shake does not waste the window.'],
    adviceNight:['<b>Low light:</b> Make the light source your subject instead of trying to lift the whole black frame.',
                 '<b>Next golden hour:</b> {next}. Put it in the shooting plan now.']
  },
  phase: { day:'Direct daylight', gold:'Golden hour', blue:'Blue hour', night:'Night / low light' },
  log: {
    title:'Shooting log', export:'Export JSON', clear:'Clear', records:'Entries',
    empty:'No entries yet.<br>Take a shot, then tap Save to log to build your own framing record.',
    total:'Shots', avg:'Avg. score', top:'Top rule', scoreUnit:'pts',
    count:'{n} entries', confirm:'Delete {n} shooting entries? This cannot be undone — export first.'
  },
  foot: { left:'Frames stay on device · No account · No uploads', right:'FrameLab v0.2 · Test build' },
  install: {
    btn:'Install', title:'Install on your phone',
    tip:'The online link is already the full app. iPhone: open in Safari → Share → Add to Home Screen. Android: open in Chrome → menu → Install app / Add to Home Screen. Once installed it works offline; allow camera access on first use.'
  },
  toast: {
    cameraOn:'Camera is live — frames stay on this device',
    cameraNoApi:'No camera available here. Import a photo or use the demo view to try every guide',
    cameraFail:'Could not start camera: {reason}', denied:'permission denied',
    demoShuffle:'Framing shuffled — watch the guide react',
    sampleLoaded:'Photo loaded — try Scan and Framing Replay',
    refLoaded:'Reference overlaid — alignment is now live',
    saved:'Saved to the log. Open the Log tab to review',
    scanDone:'Subject found — move it into the target ring',
    subjectSet:'Subject pinned. Tap Smart Scan to return to auto detection',
    refCleared:'Reference removed',
    locating:'Locating…', located:'Recalculated for your location',
    locateFail:'Location failed — enter latitude and longitude manually', geoNo:'No geolocation on this device — manual coordinates work fine',
    gyroOn:'Level now reads the gyroscope', gyroFail:'Motion permission unavailable — keeping the slider',
    gyroDenied:'Motion permission denied — keeping the slider', gyroNo:'No orientation sensor here — using the slider',
    storageFull:'Local storage is full — export and clear first',
    cleared:'Shooting log cleared',
    figureReset:'Target ring reset to the composition point'
  }
};

/* ===========================================================================
 * v0.3 设备能力层词条（简体 / 繁體 / English）
 * 增量词条按语言分组，深合并进上方主词典：新增语言时只需在这里补一份 DEVICE_EXT。
 * 这样「机型适配」相关的翻译集中在一处，开源后贡献者改起来不会翻遍整个文件。
 * =========================================================================== */
const DEVICE_EXT = {
  'zh-CN': {
    tabs: { device: '设备' },
    tag: { probe: '能力探测', matrix: '实测', privacy: '本机生成' },
    bar: { torch: '闪光灯：关闭 / 常亮 / 拍摄瞬间（循环切换）' },
    foot: { right: 'FrameLab v0.3 · 测试版 · 开源就绪' },
    device: {
      noticeTitle: '关于「安卓机型适配」说句实话',
      noticeBody: '网页只能通过标准 API <b>请求</b>画质、补光和变焦，能不能给取决于机型、ROM 和浏览器内核。这里的做法是<b>先探测能力、再显示控件</b>：不支持的置灰并说明原因，请求 4K 只拿到 1080P 也会如实显示。所有探测留在本机，诊断报告由你手动导出。',
      camera: '摄像头', cameraPick: '选择镜头', cameraAuto: '自动 / 系统默认',
      cameraHint: '多摄机型会列出多个逻辑镜头；部分国产 ROM 的 label 为空，切换后以实际画面为准。授权后才会显示镜头名称。',
      quality: '画质档', qualityHint: '请求值用 ideal 下发，浏览器会协商到这台机器能稳定输出的档位；切档会重新申请摄像头。',
      presets: { auto: '自动', uhd: '4K', fhd: '1080P', hd: '720P', smooth: '720P 60帧', lite: '省电' },
      negotiated: '实际协商', noCamera: '开启摄像头后显示', req: '请求', actual: '实际',
      downgraded: '已自动降级', fpsUnit: '帧/秒',
      output: '成片输出',
      jpeg: { std: '标准 75', high: '高 92', max: '最高 100' },
      hiRes: '优先原生高分辨率成片',
      outputHint: '勾选后优先用 ImageCapture 取传感器原生分辨率（部分安卓支持），失败自动降级为 Canvas 抓预览帧；滤镜与裁切两条路径保持一致。',
      torch: '闪光灯 / 补光',
      torchOff: '关闭', torchOn: '常亮', torchShutter: '拍摄瞬间',
      torchHint: '网页控制的是「常亮补光」，不是相机硬件的闪光同步。仅 Chromium 系 + 后置主摄常见支持；iOS Safari、微信 / 厂商内置 WebView 大多不支持，此时开关会置灰。',
      statusNo: '未开启', statusUnsupported: '不支持', statusOn: '常亮中', statusOff: '已关闭', statusShutter: '快门补光',
      lens: '镜头 / 曝光', zoom: '变焦', ev: '曝光补偿',
      lensNo: '这台设备没有暴露变焦 / 曝光补偿能力。多数安卓网页拿不到光学变焦，退后两步换机位更实际。',
      caps: '能力矩阵', capsHint: '由 getCapabilities() 实测得出。空对象或报错会在这里标出来，提 issue 时附上诊断报告即可。',
      capNames: { torch: '补光灯', zoom: '变焦', exposureCompensation: '曝光补偿', focusMode: '对焦模式', pointsOfInterest: '点测光/对焦', whiteBalanceMode: '白平衡', colorTemperature: '色温', iso: 'ISO', brightness: '亮度', contrast: '对比度', saturation: '饱和度', sharpness: '锐度', frameRate: '帧率', width: '宽度', height: '高度', facingMode: '前后置', resizeMode: '裁切模式' },
      diag: '机型诊断', diagCopy: '复制诊断', diagDownload: '导出 JSON', diagRefresh: '重新探测',
      diagHint: '报告含 UA、可用 API、协商结果与能力矩阵，deviceId 已脱敏；只在点「复制 / 导出」时生成，不会自动上传。发 issue 时贴上来能省掉来回问机型。',
      quirks: '已知机型差异',
      summary: { api: '标准 API', cameras: '摄像头数', secure: '安全上下文', engine: '浏览器内核', none: '未开启', yes: '是', no: '否', capsEmpty: '能力对象为空' }
    },
    toast: {
      torchOn: '补光灯已开启（部分机型无法验证硬件是否点亮）',
      torchOff: '补光灯已关闭',
      torchUnsupported: '这台设备没有暴露补光灯能力，开关已禁用',
      torchFailed: '补光灯调用失败：{reason}；已自动禁用',
      qualityChanged: '已切到 {name}，实际输出 {actual}',
      qualityFallback: '约束被降级，实际使用 {actual}',
      deviceSelected: '已切到 {name}',
      diagCopied: '诊断报告已复制，粘贴到 issue 即可',
      diagDownloaded: '诊断 JSON 已导出',
      diagFail: '复制失败，请改用「导出 JSON」',
      hiresFail: '高分辨率成片不可用，已降级为预览帧抓图',
      trackEnded: '摄像头被系统释放，点「开启摄像头」重连'
    }
  },

  'zh-TW': {
    tabs: { device: '裝置' },
    tag: { probe: '能力偵測', matrix: '實測', privacy: '本機產生' },
    bar: { torch: '閃光燈：關閉 / 常亮 / 拍攝瞬間（循環切換）' },
    foot: { right: 'FrameLab v0.3 · 測試版 · 開源就緒' },
    device: {
      noticeTitle: '關於「安卓機型适配」說句實在話',
      noticeBody: '網頁只能透過標準 API <b>請求</b>畫質、補光和變焦，能不能給取決於機型、ROM 和瀏覽器核心。這裡的做法是<b>先偵測能力、再顯示控制項</b>：不支援的置灰並說明原因，請求 4K 只拿到 1080P 也會如實顯示。所有偵測留在本機，診斷報告由你手動匯出。',
      camera: '相機', cameraPick: '選擇鏡頭', cameraAuto: '自動 / 系統預設',
      cameraHint: '多攝機型會列出多個邏輯鏡頭；部分國產 ROM 的 label 為空，切換後以實際畫面為準。授權後才會顯示鏡頭名稱。',
      quality: '畫質檔', qualityHint: '請求值用 ideal 下發，瀏覽器會協商到這台機器能穩定輸出的檔位；切檔會重新申請相機。',
      presets: { auto: '自動', uhd: '4K', fhd: '1080P', hd: '720P', smooth: '720P 60幀', lite: '省電' },
      negotiated: '實際協商', noCamera: '開啟相機後顯示', req: '請求', actual: '實際',
      downgraded: '已自動降級', fpsUnit: '幀/秒',
      output: '成片輸出',
      jpeg: { std: '標準 75', high: '高 92', max: '最高 100' },
      hiRes: '優先原生高解析度成片',
      outputHint: '勾選後優先使用 ImageCapture 取感光元件原生解析度（部分安卓支援），失敗自動降級為 Canvas 抓預覽幀；濾鏡與裁切兩條路徑保持一致。',
      torch: '閃光燈 / 補光',
      torchOff: '關閉', torchOn: '常亮', torchShutter: '拍攝瞬間',
      torchHint: '網頁控制的是「常亮補光」，不是相機硬體的閃光同步。僅 Chromium 系 + 後置主攝常見支援；iOS Safari、微信 / 廠商內建 WebView 大多不支援，此時開關會置灰。',
      statusNo: '未開啟', statusUnsupported: '不支援', statusOn: '常亮中', statusOff: '已關閉', statusShutter: '快門補光',
      lens: '鏡頭 / 曝光', zoom: '變焦', ev: '曝光補償',
      lensNo: '這台裝置沒有暴露變焦 / 曝光補償能力。多數安卓網頁拿不到光學變焦，退後兩步換機位更實際。',
      caps: '能力矩陣', capsHint: '由 getCapabilities() 實測得出。空物件或報錯會在這裡標出來，提 issue 時附上診斷報告即可。',
      capNames: { torch: '補光燈', zoom: '變焦', exposureCompensation: '曝光補償', focusMode: '對焦模式', pointsOfInterest: '點測光/對焦', whiteBalanceMode: '白平衡', colorTemperature: '色溫', iso: 'ISO', brightness: '亮度', contrast: '對比度', saturation: '飽和度', sharpness: '銳度', frameRate: '幀率', width: '寬度', height: '高度', facingMode: '前後置', resizeMode: '裁切模式' },
      diag: '機型診斷', diagCopy: '複製診斷', diagDownload: '匯出 JSON', diagRefresh: '重新偵測',
      diagHint: '報告含 UA、可用 API、協商結果與能力矩陣，deviceId 已去識別化；只在點「複製 / 匯出」時產生，不會自動上傳。發 issue 時貼上來能省掉來回問機型。',
      quirks: '已知機型差異',
      summary: { api: '標準 API', cameras: '相機數', secure: '安全內容', engine: '瀏覽器核心', none: '未開啟', yes: '是', no: '否', capsEmpty: '能力物件為空' }
    },
    toast: {
      torchOn: '補光燈已開啟（部分機型無法驗證硬體是否點亮）',
      torchOff: '補光燈已關閉',
      torchUnsupported: '這台裝置沒有暴露補光燈能力，開關已停用',
      torchFailed: '補光燈呼叫失敗：{reason}；已自動停用',
      qualityChanged: '已切到 {name}，實際輸出 {actual}',
      qualityFallback: '約束被降級，實際使用 {actual}',
      deviceSelected: '已切到 {name}',
      diagCopied: '診斷報告已複製，貼到 issue 即可',
      diagDownloaded: '診斷 JSON 已匯出',
      diagFail: '複製失敗，請改用「匯出 JSON」',
      hiresFail: '高解析度成片不可用，已降級為預覽幀抓圖',
      trackEnded: '相機被系統釋放，點「開啟相機」重連'
    }
  },

  en: {
    tabs: { device: 'Device' },
    tag: { probe: 'Capability probe', matrix: 'Measured', privacy: 'On-device' },
    bar: { torch: 'Torch: off / always on / on shutter (cycle)' },
    foot: { right: 'FrameLab v0.3 · Test build · Open-source ready' },
    device: {
      noticeTitle: 'An honest note about Android fragmentation',
      noticeBody: 'A web page can only <b>request</b> resolution, fill light and zoom through standard APIs — whether they are granted depends on the device, ROM and browser engine. This app <b>probes capabilities before showing controls</b>: unsupported ones are disabled with a reason, and a 4K request that negotiates down to 1080p is reported honestly. Probing stays on-device; diagnostics are exported only when you ask for them.',
      camera: 'Camera', cameraPick: 'Select lens', cameraAuto: 'Auto / system default',
      cameraHint: 'Multi-camera phones expose several logical lenses; some vendor ROMs return an empty label, so trust the actual preview. Labels appear only after permission is granted.',
      quality: 'Quality preset', qualityHint: 'Requests use ideal values so the browser negotiates the best stable mode for this device. Switching presets reopens the camera.',
      presets: { auto: 'Auto', uhd: '4K', fhd: '1080p', hd: '720p', smooth: '720p 60fps', lite: 'Battery saver' },
      negotiated: 'Negotiated', noCamera: 'Start the camera to see this', req: 'Requested', actual: 'Actual',
      downgraded: 'Auto-downgraded', fpsUnit: 'fps',
      output: 'Output',
      jpeg: { std: 'Standard 75', high: 'High 92', max: 'Max 100' },
      hiRes: 'Prefer native-resolution capture',
      outputHint: 'When enabled, ImageCapture.takePhoto() grabs a sensor-resolution still where supported; failures silently fall back to a Canvas capture of the preview. Filter and crop are identical on both paths.',
      torch: 'Torch / fill light',
      torchOff: 'Off', torchOn: 'Always on', torchShutter: 'On shutter',
      torchHint: 'The web API controls a continuous fill light, not hardware flash sync. It is mostly available on Chromium-based browsers with the rear main camera; iOS Safari, WeChat and vendor WebViews generally lack it, and the control is disabled there.',
      statusNo: 'Not active', statusUnsupported: 'Unsupported', statusOn: 'On', statusOff: 'Off', statusShutter: 'Shutter fill',
      lens: 'Lens / exposure', zoom: 'Zoom', ev: 'Exposure compensation',
      lensNo: 'This device exposes no zoom or exposure-compensation capability. Most Android browsers cannot access optical zoom — stepping back two paces is the practical fix.',
      caps: 'Capability matrix', capsHint: 'Read live from getCapabilities(). An empty object or an error is flagged here; attach the diagnostic report when filing an issue.',
      capNames: { torch: 'Torch', zoom: 'Zoom', exposureCompensation: 'Exposure comp.', focusMode: 'Focus mode', pointsOfInterest: 'Tap AF/AE', whiteBalanceMode: 'White balance', colorTemperature: 'Colour temp.', iso: 'ISO', brightness: 'Brightness', contrast: 'Contrast', saturation: 'Saturation', sharpness: 'Sharpness', frameRate: 'Frame rate', width: 'Width', height: 'Height', facingMode: 'Facing', resizeMode: 'Resize mode' },
      diag: 'Device diagnostics', diagCopy: 'Copy report', diagDownload: 'Export JSON', diagRefresh: 'Re-probe',
      diagHint: 'The report contains UA, available APIs, negotiated values and the capability matrix, with deviceId hashed. It is generated only when you tap Copy / Export and is never uploaded. Paste it into an issue to skip the usual device questions.',
      quirks: 'Known device quirks',
      summary: { api: 'Standard APIs', cameras: 'Cameras', secure: 'Secure context', engine: 'Browser engine', none: 'Not active', yes: 'Yes', no: 'No', capsEmpty: 'Empty capabilities object' }
    },
    toast: {
      torchOn: 'Fill light on (some devices cannot verify the hardware state)',
      torchOff: 'Fill light off',
      torchUnsupported: 'No torch capability exposed — control disabled',
      torchFailed: 'Torch failed: {reason}. Disabled automatically',
      qualityChanged: 'Switched to {name}, actual output {actual}',
      qualityFallback: 'Constraints downgraded, using {actual}',
      deviceSelected: 'Switched to {name}',
      diagCopied: 'Diagnostic report copied — paste it into an issue',
      diagDownloaded: 'Diagnostic JSON exported',
      diagFail: 'Copy failed — use Export JSON instead',
      hiresFail: 'Native-resolution capture unavailable, fell back to a preview frame',
      trackEnded: 'Camera was released by the system — tap Start camera to reconnect'
    }
  }
};

/* ===========================================================================
 * v0.4 词条：取景轮廓（v0.7 起改为圆形目标圈）、画面文字提示、操作说明 / FAQ、首次使用引导。
 * 后合并，会覆盖 DEVICE_EXT 里的版本号与构图文案。
 * =========================================================================== */
const HELP_EXT = {
  'zh-CN': {
    tabs: { help: '说明' },
    chip: { engine: '本地规则引擎' },
    install: { tip: '安卓 Chrome：菜单 →「安装应用」；iPhone Safari：分享 →「添加到主屏幕」。若「安装」显示无法安装，改选菜单里的「创建快捷方式」，功能完全一样。测试期链接带访问码，正式发布到公开 HTTPS 地址后即可正常安装。' },
    tag: { howto: '上手指南', figure: '圆形目标', textTip: '画面内提示' },
    foot: { right: 'FrameLab v0.4 · 测试版 · 开源就绪' },
    compose: {
      figure: '圆形目标圈',
      figureHint: '取景里那个圆是主体该落的位置：把主体挪进圈里、对准圆心即可。可拖动圈改位置、拖滑块改直径、勾「吸附构图点」自动贴到三分点或黄金点。',
      figureShow: '显示目标圈', figureHeight: '目标圈直径',
      guideText: '引导线旁显示文字提示'
    },
    guide: {
      done: '主体进入目标圈 · 按快门 ✓',
      demoGood: '目标圈已对齐 · 开启摄像头后用真人对照',
      bubbleTitle: '调整机位', bubbleOk: '构图到位 · 按快门',
      bubbleLevel: '把画面摆水平'
    },
    help: {
      introTitle: '一分钟上手',
      introBody: 'FrameLab 帮你<b>把机位摆对、把每期画面拍得一致</b>。分析全在本机完成，画面不上传；引导由本地视觉规则生成。',
      stepsTitle: '操作说明',
      stepList: [
        { t: '1 · 开启实时取景', b: '默认是专注取景页：只有取景框、圆形目标圈和快门。点顶部「调整」或从顶部下滑可打开全部功能，点「完整面板」回到带侧栏的完整视图。打开页面会自动请求后置摄像头，允许即可。权限没给、切后台被系统释放或重开 app 后画面停住，都会自动重连；也可点「开启摄像头」手动重建，连续失败会显示重连条。摄像头要求 HTTPS 或 localhost。' },
        { t: '2 · 对准圆形目标圈', b: '取景里的圆形目标圈是主体该落的位置。在「构图」页拖动它改位置、拖「目标圈直径」改大小，勾「吸附构图点」会自动贴到三分点 / 黄金点。' },
        { t: '3 · 扫一扫，找主体', b: '点「智能扫描」让规则引擎找画面主体；也可以直接在取景画面上点一下手动指定。扫描后会出现黄色引导箭头。' },
        { t: '4 · 跟着文字挪机位', b: '引导线旁的气泡会写明「手机向左转 / 机位抬高 / 退后一点」等，逐条照做即可；构图线、水平仪与左上角评分会同步变化。不想看可在「构图」页关掉「引导线旁显示文字提示」。' },
        { t: '5 · 对齐后按快门', b: '主体进目标圈、水平仪显示「已水平」、箭头收起时按快门。成片不含辅助线，会自动保存到手机「下载」目录（相册通常收录），也可「存入日志」；iPhone 上还能长按左侧成片存入照片。' },
        { t: '6 · 复刻上一期机位', b: '在「构图」页上传上次满意的成片，半透明叠在取景上，看「机位对齐度」把画面挪回同一个位置。适合连载口播、产品图。' },
        { t: '7 · 参数、光线与设备', b: '「参数」是学习卡（手机光圈物理固定，给的是目标值与原因）；「光线」按经纬度算黄金 / 蓝调时刻；「设备」按机型实测画质档、补光灯、变焦能力，不支持的会置灰。' },
        { t: '8 · 台账与导出', b: '「日志」统计拍摄次数与平均评分，可导出 JSON。台账只存本机，切换语言后旧记录也会跟着翻译。' }
      ],
      faqTitle: '常见问题',
      faqList: [
        { q: '安卓上「安装」显示无法安装此应用？', a: '当前测试链接带访问码鉴权，浏览器做安装校验时请求不到清单和首页，就会判定不可安装。图标已补齐 192 / 512 PNG，发布到公开 HTTPS 地址（如 GitHub Pages）后可正常安装。测试期先用菜单里的「创建快捷方式」，功能一样，只是没有独立窗口。' },
        { q: '为什么没有光圈、快门速度调节？', a: '手机摄像头基本是固定物理光圈，网页也没有标准 API 控制。参数页给的是等效目标值和「为什么」，用来学构图与用光。' },
        { q: '闪光灯为什么点不动？', a: '网页只能请求「常亮补光」（torch），而且多数只在 Chromium 系 + 后置主摄暴露。能力缺失时开关自动置灰，去「设备」页看能力矩阵与诊断报告。' },
        { q: 'iOS 有什么限制？', a: 'Safari 不支持 torch 常亮补光；陀螺仪要手动点「启用水平仪」授权；添加到主屏幕请用 Safari 的「分享 → 添加到主屏幕」。' },
        { q: '数据会上传吗？', a: '不会。取景、评分、成片、台账全留在本机浏览器；诊断报告只在手动点「复制 / 导出」时生成，deviceId 已脱敏。' },
        { q: '「AI」是大模型吗？', a: '不是。第一版是本地视觉规则引擎（亮度 / 对比 / 显著性启发式），接口已留好，后续可替换成 TF.js 或 MediaPipe。' }
      ],
      installTitle: '装到手机 / 装不上怎么办',
      installBody: '安卓 Chrome：菜单 →「安装应用」；iPhone Safari：分享 →「添加到主屏幕」。若「安装」置灰或提示无法安装，先选菜单里的<b>「创建快捷方式」</b>——一样能全屏外使用、一样离线可用，只是以浏览器标签打开。测试期链接带访问码，PWA 安装校验容易失败；正式发布到公开 HTTPS 地址后即可正常安装。',
      firstTitle: '第一次用 FrameLab？',
      firstBody: '先花一分钟看操作说明：对准目标圈 → 扫一扫 → 跟文字提示挪机位 → 按快门。默认只有取景框，功能都在顶部下拉「调整」里；右上角「?」随时可以再打开。',
      firstBtn: '看操作说明', firstLater: '先自己试试',
      open: '打开操作说明'
    }
  },

  'zh-TW': {
    tabs: { help: '說明' },
    chip: { engine: '本機規則引擎' },
    install: { tip: '安卓 Chrome：選單 →「安裝應用程式」；iPhone Safari：分享 →「加入主畫面」。若「安裝」顯示無法安裝，改選選單裡的「建立捷徑」，功能完全一樣。測試期連結帶訪問碼，正式發布到公開 HTTPS 位址後即可正常安裝。' },
    tag: { howto: '上手指南', figure: '圓形目標', textTip: '畫面內提示' },
    foot: { right: 'FrameLab v0.4 · 測試版 · 開源就緒' },
    compose: {
      figure: '圓形目標圈',
      figureHint: '取景裡那個圓是主體該落的位置：把主體挪進圈裡、對準圓心即可。可拖動圈改位置、拖滑桿改直徑、勾「吸附構圖點」自動貼到三分點或黃金點。',
      figureShow: '顯示目標圈', figureHeight: '目標圈直徑',
      guideText: '引導線旁顯示文字提示'
    },
    guide: {
      done: '主體進入目標圈 · 按快門 ✓',
      demoGood: '目標圈已對齊 · 開啟攝影機後用真人對照',
      bubbleTitle: '調整機位', bubbleOk: '構圖到位 · 按快門',
      bubbleLevel: '把畫面擺水平'
    },
    help: {
      introTitle: '一分鐘上手',
      introBody: 'FrameLab 幫你<b>把機位擺對、把每期畫面拍得一致</b>。分析全在本機完成，畫面不上傳；引導由本機視覺規則產生。',
      stepsTitle: '操作說明',
      stepList: [
        { t: '1 · 開啟即時取景', b: '預設是專注取景頁：只有取景框、圓形目標圈和快門。點頂部「調整」或從頂部下滑可開啟全部功能，點「完整面板」回到帶側欄的完整視圖。開啟頁面會自動請求後置攝影機，允許即可。權限沒給、切背景被系統釋放或重開 app 後畫面停住，都會自動重連；也可點「開啟攝影機」手動重建，連續失敗會顯示重連條。攝影機要求 HTTPS 或 localhost。' },
        { t: '2 · 對準圓形目標圈', b: '取景裡的圓形目標圈是主體該落的位置。在「構圖」頁拖動它改位置、拖「目標圈直徑」改大小，勾「吸附構圖點」會自動貼到三分點 / 黃金點。' },
        { t: '3 · 掃一掃，找主體', b: '點「智慧掃描」讓規則引擎找畫面主體；也可以直接在取景畫面上點一下手動指定。掃描後會出現黃色引導箭頭。' },
        { t: '4 · 跟著文字挪機位', b: '引導線旁的氣泡會寫明「手機向左轉 / 機位抬高 / 退後一點」等，逐條照做即可；構圖線、水平儀與左上角評分會同步變化。不想看可在「構圖」頁關掉「引導線旁顯示文字提示」。' },
        { t: '5 · 對齊後按快門', b: '主體進目標圈、水平儀顯示「已水平」、箭頭收起時按快門。成片不含輔助線，會自動儲存到手機「下載」目錄（相簿通常會收錄），也可「存入日誌」；iPhone 上還能長按左側成片存入照片。' },
        { t: '6 · 復刻上一期機位', b: '在「構圖」頁上傳上次滿意的成片，半透明疊在取景上，看「機位對齊度」把畫面挪回同一個位置。適合連載口播、產品圖。' },
        { t: '7 · 參數、光線與裝置', b: '「參數」是學習卡（手機光圈物理固定，給的是目標值與原因）；「光線」按經緯度算黃金 / 藍調時刻；「裝置」按機型實測畫質檔、補光燈、變焦能力，不支援的會置灰。' },
        { t: '8 · 台帳與匯出', b: '「日誌」統計拍攝次數與平均評分，可匯出 JSON。台帳只存本機，切換語言後舊記錄也會跟著翻譯。' }
      ],
      faqTitle: '常見問題',
      faqList: [
        { q: '安卓上「安裝」顯示無法安裝此應用？', a: '目前測試連結帶訪問碼驗證，瀏覽器做安裝校驗時請求不到清單和首頁，就會判定不可安裝。圖示已補齊 192 / 512 PNG，發布到公開 HTTPS 位址（如 GitHub Pages）後可正常安裝。測試期先用選單裡的「建立捷徑」，功能一樣，只是沒有獨立視窗。' },
        { q: '為什麼沒有光圈、快門速度調整？', a: '手機攝影機基本是固定物理光圈，網頁也沒有標準 API 控制。參數頁給的是等效目標值和「為什麼」，用來學構圖與用光。' },
        { q: '閃光燈為什麼點不動？', a: '網頁只能請求「常亮補光」（torch），而且多數只在 Chromium 系 + 後置主攝暴露。能力缺失時開關自動置灰，去「裝置」頁看能力矩陣與診斷報告。' },
        { q: 'iOS 有什麼限制？', a: 'Safari 不支援 torch 常亮補光；陀螺儀要手動點「啟用水平儀」授權；加到主畫面請用 Safari 的「分享 → 加入主畫面」。' },
        { q: '資料會上傳嗎？', a: '不會。取景、評分、成片、台帳全留在本機瀏覽器；診斷報告只在手動點「複製 / 匯出」時產生，deviceId 已去識別。' },
        { q: '「AI」是大型模型嗎？', a: '不是。第一版是本機視覺規則引擎（亮度 / 對比 / 顯著性啟發式），介面已留好，後續可換成 TF.js 或 MediaPipe。' }
      ],
      installTitle: '裝到手機 / 裝不上怎麼辦',
      installBody: '安卓 Chrome：選單 →「安裝應用程式」；iPhone Safari：分享 →「加入主畫面」。若「安裝」置灰或提示無法安裝，先選選單裡的<b>「建立捷徑」</b>——一樣能全螢幕外使用、一樣離線可用，只是以瀏覽器分頁開啟。測試期連結帶訪問碼，PWA 安裝校驗容易失敗；正式發布到公開 HTTPS 位址後即可正常安裝。',
      firstTitle: '第一次用 FrameLab？',
      firstBody: '先花一分鐘看操作說明：對準目標圈 → 掃一掃 → 跟文字提示挪機位 → 按快門。預設只有取景框，功能都在頂部下拉「調整」裡；右上角「?」隨時可以再打開。',
      firstBtn: '看操作說明', firstLater: '先自己試試',
      open: '打開操作說明'
    }
  },

  en: {
    tabs: { help: 'Guide' },
    chip: { engine: 'Local rules' },
    install: { tip: "Android Chrome: menu → Install app; iPhone Safari: Share → Add to Home Screen. If Install fails, choose Create shortcut instead — identical features. The test link is share-code protected; a public HTTPS release installs normally." },
    tag: { howto: 'Quick start', figure: 'Circular target', textTip: 'On-screen tips' },
    foot: { right: 'FrameLab v0.4 · Test build · Open-source ready' },
    compose: {
      figure: 'Circular target ring',
      figureHint: "The circle in the viewfinder marks where the subject should land: move it into the ring and line it up with the centre. Drag it to move, use the slider for its diameter, or enable snapping to lock onto a rule-of-thirds / golden point.",
      figureShow: 'Show target ring', figureHeight: 'Target ring diameter',
      guideText: 'Text tips next to guide lines'
    },
    guide: {
      done: 'Subject inside the target ring · shoot ✓',
      demoGood: 'Target ring aligned · start the camera to match a real subject',
      bubbleTitle: 'Adjust your position', bubbleOk: 'Framing looks good · shoot',
      bubbleLevel: 'Level the horizon'
    },
    help: {
      introTitle: 'Get started in one minute',
      introBody: "FrameLab helps you <b>place the camera correctly and keep every episode consistent</b>. All analysis runs on device, no frames are uploaded, and the guidance comes from local visual rules.",
      stepsTitle: 'How to use',
      stepList: [
        { t: '1 · Start the live view', b: "The default Focus view shows only the viewfinder, target ring and shutter. Tap Adjust at the top or swipe down from the top edge to open every control; Full panel restores the sidebar layout. The rear camera is requested automatically when the page opens. If permission is missing, the system releases the camera when you switch away, or the frame freezes after reopening the app, it reconnects automatically. Tap Start camera to force a rebuild; a persistent reconnect bar appears after repeated failures. Camera access needs HTTPS or localhost." },
        { t: '2 · Place the target ring', b: "The circular target ring is where the subject should land. Drag it in the Compose tab, resize with Target ring diameter, or switch on snapping to lock it to a rule-of-thirds / golden point." },
        { t: '3 · Scan for the subject', b: "Tap Smart scan to let the local rule engine find the subject, or tap anywhere in the viewfinder to set it manually. A yellow guide arrow appears afterwards." },
        { t: '4 · Follow the on-screen text', b: 'A bubble next to the guide line spells out what to do — turn left, raise the camera, step back. Grid, level and score update live. Turn off "Text tips next to guide lines" in Compose if you prefer a clean view.' },
        { t: '5 · Align, then shoot', b: "When the subject is inside the target ring, the level reads OK and the arrow disappears, press the shutter. The photo has no overlays and is saved automatically to the system Downloads folder (usually indexed by the gallery); you can also add it to the log. On iPhone, long-press the preview to save it to Photos." },
        { t: '6 · Recreate a previous shot', b: "Upload a frame you liked in the Compose tab. It overlays the live view semi-transparently; match the alignment score to return to the same camera position — ideal for recurring talking-head or product shots." },
        { t: '7 · Settings, light and device', b: "Settings is a learning card (phone apertures are physically fixed, so you get target values and the reasoning behind them); Light computes golden / blue hour from coordinates; Device probes real quality presets, torch and zoom, disabling anything unsupported." },
        { t: '8 · Log and export', b: "Log shows shot count and average score, and exports JSON. Everything stays on this device; older entries follow the current language too." }
      ],
      faqTitle: 'FAQ',
      faqList: [
        { q: 'Android says "Cannot install this app"?', a: "The current test link is gated by a share code, so the browser's installability check cannot fetch the manifest and start URL. 192 / 512 PNG icons are now included; publishing to a public HTTPS URL (e.g. GitHub Pages) makes installation work. For now use Create shortcut in the menu — same features and offline support, just opens as a browser tab." },
        { q: 'Why no aperture or shutter controls?', a: "Phone cameras have a fixed physical aperture and the web has no standard API to change it. The Settings tab gives equivalent target values and the reasoning behind them — a learning aid for composition and light." },
        { q: 'Why is the torch disabled?', a: "Web pages can only request a continuous torch, and it is mostly exposed on Chromium with the rear main camera. Unsupported switches are greyed out automatically; check the capability matrix and diagnostic report in Device." },
        { q: 'What about iOS?', a: "Safari does not expose the torch; the gyroscope needs an explicit Enable level tap; add to home screen via Share → Add to Home Screen." },
        { q: 'Is anything uploaded?', a: "No. Preview, scoring, photos and logs stay in this browser. A diagnostic report is only built when you tap Copy / Export, and deviceIds are hashed." },
        { q: 'Is the "AI" a model?', a: "No. It uses a local rule engine (luminance / contrast / saliency heuristics). The integration point is ready for TF.js or MediaPipe later." }
      ],
      installTitle: 'Install on a phone / if install fails',
      installBody: 'Android Chrome: menu → Install app. iPhone Safari: Share → Add to Home Screen. If Install is greyed out or fails, choose <b>Create shortcut</b> instead — same features and offline support, it just opens in a browser tab. The test link is share-code protected, which breaks PWA installability checks; a public HTTPS release installs normally.',
      firstTitle: 'New to FrameLab?',
      firstBody: "One minute is enough: align the target ring → scan → follow the on-screen tips → shoot. The default view is clean; all controls live in the Adjust drawer. The ? button top-right reopens this guide anytime.",
      firstBtn: 'Read the guide', firstLater: 'Let me try',
      open: 'Open the guide'
    }
  }
};

/* ===========================================================================
 * v0.5 词条：摄像头会话恢复、安装态隐藏按钮、成片自动保存。
 * 最后合并，覆盖前面增量里的版本号与相关说明。
 * =========================================================================== */
const V05_EXT = {
  'zh-CN': {
    foot: { right: 'FrameLab v0.5 · 测试版 · 开源就绪' },
    chip: { connecting: '正在重连' },
    install: {
      tip: '仅浏览器里需要这一步：安卓 Chrome 菜单 →「安装应用」；iPhone Safari 分享 →「添加到主屏幕」。装好后右上角的「装到手机」按钮会自动消失，应用内不再提示安装。若「安装」显示无法安装，改选「创建快捷方式」，功能一样。测试期链接带访问码，正式发布到公开 HTTPS 地址后即可正常安装。'
    },
    shot: {
      saveState: '已自动保存 · {where}',
      whereAndroid: '系统「下载」目录，相册通常自动收录',
      whereIOS: '「文件」App 下载项，也可长按成片存入照片',
      whereDesktop: '系统下载目录'
    },
    camera: {
      lost: '实时取景已中断，正在自动重连…',
      blocked: '暂时拿不到摄像头（{reason}），点「重新连接」重试',
      reconnect: '重新连接摄像头'
    },
    toast: {
      autoSaved: '成片已自动保存，也可「存入日志」',
      saveFail: '自动保存没成功，可长按左侧成片保存',
      cameraRetrying: '正在重新连接摄像头…',
      installed: '已装到手机，安装入口已隐藏'
    },
    help: {
      installBody: '仅在浏览器里打开时右上角才有「装到手机」按钮：安卓 Chrome 菜单 →「安装应用」；iPhone Safari 分享 →「添加到主屏幕」。装到手机后按钮与这段说明都会自动隐藏，应用内不再出现安装提示。若「安装」置灰或提示无法安装，先选菜单里的<b>「创建快捷方式」</b>——一样能离线打开，只是以浏览器标签运行。测试期链接带访问码，PWA 安装校验容易失败；正式发布到公开 HTTPS 地址后即可正常安装。',
      faqSave: {
        q: '成片会存到哪里？能直接进手机相册吗？',
        a: '按快门即自动保存。安卓 APK 版由原生层写入系统相册的「FrameLab」相簿，和原生相机一样直接可见；网页 / PWA 版触发 JPG 下载：安卓 Chrome 存到「下载」目录，多数相册会收录该目录，iOS 存到「文件」App 的下载项，也可长按取景区左下方的成片选「存储到照片」。网页没有写入系统相册的标准接口，只有 APK 版能静默写入。'
      },
      faqCamera: {
        q: '装到手机后重开，画面变成演示图 / 摄像头点不开？',
        a: '切后台或重开时，安卓常把摄像头挂起或释放，页面却不会重新加载。应用会持久化「想用实时取景」的意图，回前台自动 play() 并检查 track 与视频状态，不健康就重建整条流并按退避重试；手动点「开启摄像头」一律强制重建。连续失败会出现顶部重连条，点「重新连接摄像头」再试，同时确认系统已允许该应用的摄像头权限。'
      }
    }
  },

  'zh-TW': {
    foot: { right: 'FrameLab v0.5 · 測試版 · 開源就緒' },
    chip: { connecting: '正在重連' },
    install: {
      tip: '僅在瀏覽器裡需要這一步：安卓 Chrome 選單 →「安裝應用程式」；iPhone Safari 分享 →「加入主畫面」。裝好後右上角的「裝到手機」按鈕會自動消失，應用內不再提示安裝。若「安裝」顯示無法安裝，改選「建立捷徑」，功能一樣。測試期連結帶訪問碼，正式發布到公開 HTTPS 位址後即可正常安裝。'
    },
    shot: {
      saveState: '已自動儲存 · {where}',
      whereAndroid: '系統「下載」目錄，相簿通常自動收錄',
      whereIOS: '「檔案」App 下載項目，也可長按成片存入照片',
      whereDesktop: '系統下載目錄'
    },
    camera: {
      lost: '即時取景已中斷，正在自動重連…',
      blocked: '暫時拿不到攝影機（{reason}），點「重新連接」重試',
      reconnect: '重新連接攝影機'
    },
    toast: {
      autoSaved: '成片已自動儲存，也可「存入日誌」',
      saveFail: '自動儲存沒成功，可長按左側成片儲存',
      cameraRetrying: '正在重新連接攝影機…',
      installed: '已裝到手機，安裝入口已隱藏'
    },
    help: {
      installBody: '僅在瀏覽器裡開啟時右上角才有「裝到手機」按鈕：安卓 Chrome 選單 →「安裝應用程式」；iPhone Safari 分享 →「加入主畫面」。裝到手機後按鈕與這段說明都會自動隱藏，應用內不再出現安裝提示。若「安裝」置灰或提示無法安裝，先選選單裡的<b>「建立捷徑」</b>——一樣能離線開啟，只是以瀏覽器分頁執行。測試期連結帶訪問碼，PWA 安裝校驗容易失敗；正式發布到公開 HTTPS 位址後即可正常安裝。',
      faqSave: {
        q: '成片會存到哪裡？能直接進手機相簿嗎？',
        a: '按快門即自動儲存。安卓 APK 版由原生層寫入系統相簿的「FrameLab」相簿，和原生相機一樣直接可見；網頁 / PWA 版觸發 JPG 下載：安卓 Chrome 存到「下載」目錄，多數相簿會收錄該目錄，iOS 存到「檔案」App 的下載項目，也可長按取景區左下方的成片選「儲存到照片」。網頁沒有寫入系統相簿的標準介面，只有 APK 版能靜默寫入。'
      },
      faqCamera: {
        q: '裝到手機後重開，畫面變成示範圖 / 攝影機點不開？',
        a: '切背景或重開時，安卓常把攝影機掛起或釋放，頁面卻不會重新載入。應用會持久化「想用即時取景」的意圖，回前景自動 play() 並檢查 track 與影片狀態，不健康就重建整條流並按退避重試；手動點「開啟攝影機」一律強制重建。連續失敗會出現頂部重連條，點「重新連接攝影機」再試，同時確認系統已允許該應用的攝影機權限。'
      }
    }
  },

  en: {
    foot: { right: 'FrameLab v0.5 · Test build · Open-source ready' },
    chip: { connecting: 'Reconnecting' },
    install: {
      tip: 'Only needed in a browser: Android Chrome → menu → Install app; iPhone Safari → Share → Add to Home Screen. Once installed, the Install button at the top right disappears and no install prompt is shown inside the app. If Install fails, choose Create shortcut instead — identical features. The test link is share-code protected; a public HTTPS release installs normally.'
    },
    shot: {
      saveState: 'Saved automatically · {where}',
      whereAndroid: 'system Downloads folder, usually indexed by the gallery',
      whereIOS: 'Downloads in the Files app; long-press the photo to save to Photos',
      whereDesktop: 'system Downloads folder'
    },
    camera: {
      lost: 'Live view was interrupted — reconnecting automatically…',
      blocked: 'Camera unavailable ({reason}) — tap Reconnect to retry',
      reconnect: 'Reconnect camera'
    },
    toast: {
      autoSaved: 'Photo saved automatically — you can also add it to the log',
      saveFail: 'Auto-save failed — long-press the preview to save it',
      cameraRetrying: 'Reconnecting camera…',
      installed: 'Installed on this phone — install button hidden'
    },
    help: {
      installBody: 'The Install button at the top right only appears in a browser: Android Chrome → menu → Install app; iPhone Safari → Share → Add to Home Screen. Once installed, both the button and this section are hidden and no install prompt remains inside the app. If Install is greyed out or fails, choose <b>Create shortcut</b> instead — same offline support, it just runs in a browser tab. The test link is share-code protected, which breaks PWA installability checks; a public HTTPS release installs normally.',
      faqSave: {
        q: 'Where are photos saved? Can they go straight to the gallery?',
        a: 'Every shot is saved automatically. The Android APK writes straight into the FrameLab album in the system gallery through its native layer, just like the stock camera app. The web / PWA build triggers a JPG download instead: Android Chrome saves to Downloads (which most gallery apps index), iOS saves to Downloads in the Files app, and you can long-press the preview to save it to Photos. The web has no standard API for writing into the system gallery — only the APK can do that silently.'
      },
      faqCamera: {
        q: 'After reopening the installed app, the view turns into the demo scene and the camera button does nothing?',
        a: 'When you switch away or reopen the app, Android often suspends or releases the camera while the page itself is never reloaded. The app persists your intent to use the live view, calls play() on resume, checks track and video readiness, rebuilds the whole stream when unhealthy, and retries with backoff. Tapping Start camera always forces a rebuild. After repeated failures a reconnect bar appears at the top — tap Reconnect camera and make sure the system has granted camera permission to the app.'
      }
    }
  }
};

/* ===========================================================================
 * v0.6 词条：安卓 APK 原生壳（相册写入、免 Chrome 安装、无网络权限）。
 * 只在 APK 的 WebView 里生效的文案单独走 shot.whereGallery / help.faqApk；
 * 浏览器里这些键不会被读到，PWA 文案保持原样。
 * =========================================================================== */
const V06_EXT = {
  'zh-CN': {
    foot: { right: 'FrameLab v0.6 · 测试版 · 开源就绪' },
    shot: {
      whereGallery: '手机相册 · FrameLab 相簿',
      whereAndroid: '系统「下载」目录，相册通常自动收录'
    },
    toast: {
      gallerySaved: '成片已存入手机相册，也可「存入日志」',
      permDenied: '系统未授予摄像头权限，请在 设置 → 应用 → FrameLab → 权限 中开启'
    },
    help: {
      faqSave: {
        q: '成片会存到哪里？能直接进手机相册吗？',
        a: '按快门即自动保存。安卓 APK 版由原生层写入系统相册的「FrameLab」相簿，和原生相机一样直接可见；网页 / PWA 版触发 JPG 下载：安卓 Chrome 存到「下载」目录，多数相册会收录该目录，iOS 存到「文件」App 的下载项，也可长按取景区左下方的成片选「存储到照片」。网页没有写入系统相册的标准接口，只有 APK 版能静默写入。'
      },
      faqApk: {
        q: 'APK 版和网页版有什么不同？',
        a: 'APK 版把整份网页资源打包在应用里，靠系统自带的 Android System WebView 运行，不需要安装 Chrome，也不需要联网：应用未申请网络权限。首启允许摄像头权限后即可实时取景，成片自动写入系统相册的「FrameLab」相簿，右上角不再显示安装按钮。功能与网页版一致（三语、构图引导、设备适配、台账）。安装包是自签名的测试版，安装时需要在系统里允许「未知来源」；后续升级请使用同一个签名密钥，否则需要先卸载旧版。若系统 WebView 版本过旧导致取景打不开，请在应用商店更新「Android System WebView」。'
      }
    }
  },

  'zh-TW': {
    foot: { right: 'FrameLab v0.6 · 測試版 · 開源就緒' },
    shot: {
      whereGallery: '手機相簿 · FrameLab 相簿',
      whereAndroid: '系統「下載」目錄，相簿通常自動收錄'
    },
    toast: {
      gallerySaved: '成片已存入手機相簿，也可「存入日誌」',
      permDenied: '系統未授予攝影機權限，請在 設定 → 應用程式 → FrameLab → 權限 中開啟'
    },
    help: {
      faqSave: {
        q: '成片會存到哪裡？能直接進手機相簿嗎？',
        a: '按快門即自動儲存。安卓 APK 版由原生層寫入系統相簿的「FrameLab」相簿，和原生相機一樣直接可見；網頁 / PWA 版觸發 JPG 下載：安卓 Chrome 存到「下載」目錄，多數相簿會收錄該目錄，iOS 存到「檔案」App 的下載項目，也可長按取景區左下方的成片選「儲存到照片」。網頁沒有寫入系統相簿的標準介面，只有 APK 版能靜默寫入。'
      },
      faqApk: {
        q: 'APK 版和網頁版有什麼不同？',
        a: 'APK 版把整份網頁資源打包在應用程式裡，靠系統內建的 Android System WebView 執行，不需要安裝 Chrome，也不需要連網：應用程式未申請網路權限。首次啟動允許攝影機權限後即可即時取景，成片自動寫入系統相簿的「FrameLab」相簿，右上角不再顯示安裝按鈕。功能與網頁版一致（三語、構圖引導、裝置相容、日誌）。安裝包是自簽名的測試版，安裝時需在系統允許「未知來源」；後續升級請使用同一把簽名金鑰，否則需先移除舊版。若系統 WebView 版本過舊導致取景打不開，請到應用程式商店更新「Android System WebView」。'
      }
    }
  },

  en: {
    foot: { right: 'FrameLab v0.6 · Test build · Open-source ready' },
    shot: {
      whereGallery: 'system gallery · FrameLab album',
      whereAndroid: 'system Downloads folder, usually indexed by the gallery'
    },
    toast: {
      gallerySaved: 'Photo saved to the gallery — you can also add it to the log',
      permDenied: 'Camera permission was denied. Enable it in Settings → Apps → FrameLab → Permissions'
    },
    help: {
      faqSave: {
        q: 'Where are photos saved? Can they go straight to the gallery?',
        a: 'Every shot is saved automatically. The Android APK writes straight into the FrameLab album in the system gallery through its native layer, just like the stock camera app. The web / PWA build triggers a JPG download instead: Android Chrome saves to Downloads (which most gallery apps index), iOS saves to Downloads in the Files app, and you can long-press the preview to save it to Photos. The web has no standard API for writing into the system gallery — only the APK can do that silently.'
      },
      faqApk: {
        q: 'How is the APK different from the web version?',
        a: 'The APK bundles the whole web app inside the package and runs on the Android System WebView that ships with the phone. It does not need Chrome and does not need a network connection — the app declares no Internet permission at all. Grant camera access on first launch and the live view works; every shot goes into the FrameLab album in the system gallery, and the Install button is hidden. All features match the web build (three languages, guides, device adaptation, journal). The package is self-signed for testing, so Android will ask you to allow installs from unknown sources. Reuse the same signing key for updates, otherwise the old build must be uninstalled first. If the live view fails on an old device, update Android System WebView from the app store.'
      }
    }
  }
};

/* ===========================================================================
 * v0.7 词条：专注取景 / 下拉调整抽屉 / 圆形目标圈。
 * 最后合并，覆盖前面增量里的版本号。
 * =========================================================================== */
const V07_EXT = {
  'zh-CN': {
    foot: { right: 'FrameLab v0.7 · 测试版 · 开源就绪' },
    focus: {
      tools: '调整 ⌄', close: '收起 ⌃', drawerTitle: '调整',
      full: '完整面板', enter: '专注取景',
      hint: '默认只看取景框与目标圈。点顶部「调整」或从顶部下滑，打开全部功能。'
    },
    toast: {
      focusOn: '已切到专注取景，功能都在下拉「调整」里',
      focusOff: '已切回完整面板，全部辅助恢复'
    },
    help: {
      faqFocus: {
        q: '默认页面是不是把功能删掉了？',
        a: '没有删。默认「专注取景」只把干扰收起来：画面保留实时取景、圆形目标圈和快门，评分、辅助网格、引导箭头、文字气泡、六个功能页与全部参数开关都原样保留。点顶部「调整」或从顶部下滑打开下拉抽屉即可使用；想一次看全，点抽屉里的「完整面板」回到带侧栏的完整视图，再点「专注取景」收起。偏好会被记住。相机、滤镜、画质、构图法则、自动保存与台账在两种模式下行为完全一致。'
      }
    }
  },
  'zh-TW': {
    foot: { right: 'FrameLab v0.7 · 測試版 · 開源就緒' },
    focus: {
      tools: '調整 ⌄', close: '收起 ⌃', drawerTitle: '調整',
      full: '完整面板', enter: '專注取景',
      hint: '預設只看取景框與目標圈。點頂部「調整」或從頂部下滑，開啟全部功能。'
    },
    toast: {
      focusOn: '已切到專注取景，功能都在下拉「調整」裡',
      focusOff: '已切回完整面板，全部輔助恢復'
    },
    help: {
      faqFocus: {
        q: '預設頁面是不是把功能刪掉了？',
        a: '沒有刪。預設「專注取景」只把干擾收起來：畫面保留即時取景、圓形目標圈和快門，評分、輔助網格、引導箭頭、文字氣泡、六個功能頁與全部參數開關都原樣保留。點頂部「調整」或從頂部下滑開啟下拉抽屜即可使用；想一次看全，點抽屜裡的「完整面板」回到帶側欄的完整視圖，再點「專注取景」收起。偏好會被記住。相機、濾鏡、畫質、構圖法則、自動儲存與日誌在兩種模式下行為完全一致。'
      }
    }
  },
  en: {
    foot: { right: 'FrameLab v0.7 · Test build · Open-source ready' },
    focus: {
      tools: 'Adjust ⌄', close: 'Close ⌃', drawerTitle: 'Adjust',
      full: 'Full panel', enter: 'Focus view',
      hint: 'Only the viewfinder and target ring by default. Tap Adjust at the top or swipe down to open every control.'
    },
    toast: {
      focusOn: 'Focus view on — every control lives in the Adjust drawer',
      focusOff: 'Full panel restored — all overlays are back'
    },
    help: {
      faqFocus: {
        q: 'Did the clean default screen remove any features?',
        a: 'No. Focus view only hides clutter: the live view, circular target ring and shutter stay on screen, while scoring, grids, guide arrows, text bubbles, all six tabs and every setting remain exactly as before. Tap Adjust at the top or swipe down from the top edge to open the drawer; choose Full panel there to return to the sidebar layout, then Focus view to hide it again. Your choice is remembered. Camera, filters, quality presets, composition rules, auto-save and the journal behave identically in both modes.'
      }
    }
  }
};

/* ===========================================================================
 * v0.8 词条：场景化引导 / 智能-人工模式 / 自拍构图 / 推荐理由。
 * 最后合并，覆盖前面增量里的版本号。
 * =========================================================================== */
const V08_EXT = {
  'zh-CN': {
    foot: { right: 'FrameLab v0.8.1 · 测试版 · 开源就绪' },
    meta: { workspace: '取景与调整工作区' },
    guide: {
      smartMode: '智能引导', manualMode: '人工指定', pickSubject: '指定主体',
      reasonPrefix: '{scene} · {comp}：{why}',
      scene: {
        people: '人物', scenery: '景物', animals: '动植物',
        buildings: '建筑物', motion: '动态场景', wide: '广角', selfie: '自拍'
      },
      why: {
        people: '黄金分割把眼睛放在上三分点，视线方向留出空白，人像更耐看',
        scenery: '三分法把水平线压在下三分，天空与前景各占一份，画面才有纵深',
        animals: '把眼睛放在上三分点，头顶留一点呼吸空间，动物才不会显得被裁切',
        buildings: '中心对称突出建筑的中轴线，垂直线条保持正直，画面更稳重',
        motion: '对角线让运动方向贯穿整张画面，速度感更强',
        wide: '广角把地平线放在下三分，前景留住引导线，避免天空占满画面',
        selfie: '自拍把脸放在画面上三分之一，留出背景与手臂空间，脸也不会被拉变形'
      },
      tip: {
        people: '让眼睛落在圈心，视线方向留白',
        scenery: '水平线对准圈的下沿，前景放到下三分',
        animals: '对准眼睛，头顶留一点空间',
        buildings: '中轴线对准圈心，保持竖直',
        motion: '让运动方向沿对角线穿过圈',
        wide: '下三分放前景，后退两步再拍',
        selfie: '手臂伸直，脸对准圈心，背景留在上方'
      }
    },
    bar: { flipFront: '切到前置自拍', flipBack: '切回后置镜头' },
    compose: {
      smartHint: '智能模式把目标圈固定在场景推荐点，箭头只负责把主体带进圈；点画面任意位置或拖动圈，就切到人工指定，圈只跟着你的手走。想回到推荐点，点顶部「智能引导」。'
    },
    focus: {
      hint: '默认只看取景框与目标圈。顶部可切智能／人工与前后置；点画面任意位置移动目标圈，点「调整」打开全部功能。'
    },
    toast: {
      guideSmart: '已回到智能引导：目标圈固定在场景推荐点',
      guideManual: '人工指定：目标圈只跟着你的手走，不再自动跳',
      sceneApplied: '已按「{name}」调整构图与圈位，仍可手动改',
      pickSubject: '点一下画面指定主体，这一次目标圈不会跟着移动',
      pickCancel: '已取消指定主体，点画面即可移动目标圈'
    },
    help: {
      faqGuide: {
        q: '目标圈有时候会自己换位置，有时候又不动，怎么区分？',
        a: 'v0.8 起明确分成两种模式。顶部胶囊显示「智能引导」时，圈固定在该场景的推荐构图点，不会随主体每帧跳动，箭头负责把主体带进圈，理由就写在圈上方。点画面任意位置或拖动圈，立刻切到「人工指定」，圈只跟着你的手走。再点顶部胶囊即可切回智能。切换场景会按题材重设构图、目标点和圈径，但随时都能手动改；「指定主体」是独立按钮，不再和移动目标圈抢手势。'
      }
    }
  },
  'zh-TW': {
    foot: { right: 'FrameLab v0.8.1 · 測試版 · 開源就緒' },
    meta: { workspace: '取景與調整工作區' },
    guide: {
      smartMode: '智慧引導', manualMode: '人工指定', pickSubject: '指定主體',
      reasonPrefix: '{scene} · {comp}：{why}',
      scene: {
        people: '人物', scenery: '景物', animals: '動植物',
        buildings: '建築物', motion: '動態場景', wide: '廣角', selfie: '自拍'
      },
      why: {
        people: '黃金分割把眼睛放在上三分點，視線方向留出空白，人像更耐看',
        scenery: '三分法把水平線壓在下三分，天空與前景各佔一份，畫面才有縱深',
        animals: '把眼睛放在上三分點，頭頂留一點呼吸空間，動物才不會顯得被裁切',
        buildings: '中心對稱突出建築的中軸線，垂直線條保持正直，畫面更穩重',
        motion: '對角線讓運動方向貫穿整張畫面，速度感更強',
        wide: '廣角把地平線放在下三分，前景留住引導線，避免天空佔滿畫面',
        selfie: '自拍把臉放在畫面上三分之一，留出背景與手臂空間，臉也不會被拉變形'
      },
      tip: {
        people: '讓眼睛落在圈心，視線方向留白',
        scenery: '水平線對準圈的下沿，前景放到下三分',
        animals: '對準眼睛，頭頂留一點空間',
        buildings: '中軸線對準圈心，保持豎直',
        motion: '讓運動方向沿對角線穿過圈',
        wide: '下三分放前景，後退兩步再拍',
        selfie: '手臂伸直，臉對準圈心，背景留在上方'
      }
    },
    bar: { flipFront: '切到前置自拍', flipBack: '切回後置鏡頭' },
    compose: {
      smartHint: '智慧模式把目標圈固定在場景推薦點，箭頭只負責把主體帶進圈；點畫面任意位置或拖動圈，就切到人工指定，圈只跟著你的手走。想回到推薦點，點頂部「智慧引導」。'
    },
    focus: {
      hint: '預設只看取景框與目標圈。頂部可切智慧／人工與前後置；點畫面任意位置移動目標圈，點「調整」開啟全部功能。'
    },
    toast: {
      guideSmart: '已回到智慧引導：目標圈固定在場景推薦點',
      guideManual: '人工指定：目標圈只跟著你的手走，不再自動跳',
      sceneApplied: '已按「{name}」調整構圖與圈位，仍可手動改',
      pickSubject: '點一下畫面指定主體，這一次目標圈不會跟著移動',
      pickCancel: '已取消指定主體，點畫面即可移動目標圈'
    },
    help: {
      faqGuide: {
        q: '目標圈有時候會自己換位置，有時候又不動，怎麼區分？',
        a: 'v0.8 起明確分成兩種模式。頂部膠囊顯示「智慧引導」時，圈固定在該場景的推薦構圖點，不會隨主體每幀跳動，箭頭負責把主體帶進圈，理由就寫在圈上方。點畫面任意位置或拖動圈，立刻切到「人工指定」，圈只跟著你的手走。再點頂部膠囊即可切回智慧。切換場景會依照題材重設構圖、目標點與圈徑，但隨時都能手動改；「指定主體」是獨立按鈕，不再和移動目標圈搶手勢。'
      }
    }
  },
  en: {
    foot: { right: 'FrameLab v0.8.1 · Test build · Open-source ready' },
    meta: { workspace: 'Viewfinder and controls' },
    guide: {
      smartMode: 'Smart guide', manualMode: 'Manual aim', pickSubject: 'Pick subject',
      reasonPrefix: '{scene} · {comp}: {why}',
      scene: {
        people: 'People', scenery: 'Scenery', animals: 'Animals & nature',
        buildings: 'Architecture', motion: 'Action', wide: 'Wide angle', selfie: 'Selfie'
      },
      why: {
        people: 'The golden point puts the eyes on the upper third and leaves space to look into, so portraits breathe',
        scenery: 'Thirds keep the horizon low, giving sky and foreground their own share and a sense of depth',
        animals: 'Eyes on the upper third with a little headroom keeps the animal from feeling cropped',
        buildings: 'Center symmetry emphasises the axis and keeps vertical lines looking solid',
        motion: 'A diagonal carries the direction of movement across the frame and reads faster',
        wide: 'A low horizon keeps a foreground leading line instead of filling the frame with sky',
        selfie: 'Placing the face in the upper third leaves room for background and arm extension without distortion'
      },
      tip: {
        people: 'Put the eyes at the ring centre and leave room to look into',
        scenery: 'Set the horizon near the ring bottom, foreground in the lower third',
        animals: 'Aim at the eye and leave a little headroom',
        buildings: 'Align the central axis with the ring and keep it vertical',
        motion: 'Let the movement cross the ring along a diagonal',
        wide: 'Put something in the lower third and step back',
        selfie: 'Straighten your arm, face the ring centre, keep the background above'
      }
    },
    bar: { flipFront: 'Switch to front camera', flipBack: 'Switch to rear camera' },
    compose: {
      smartHint: 'Smart guide pins the target ring to the recommended point for the scene; the arrow only tells you how to move the subject into it. Tap anywhere in the frame or drag the ring to switch to manual aim, where the ring follows your finger only. Tap Smart guide at the top to return to the recommendation.'
    },
    focus: {
      hint: 'Only the viewfinder and target ring by default. The top row switches smart/manual and front/rear; tap anywhere to move the ring, or open Adjust for every control.'
    },
    toast: {
      guideSmart: 'Smart guide on: the ring stays at the recommended point',
      guideManual: 'Manual aim: the ring follows your finger and will not jump',
      sceneApplied: 'Composition and ring set for {name} — still fully adjustable',
      pickSubject: 'Tap the frame to pick a subject; the ring will not move this time',
      pickCancel: 'Subject picking cancelled — tap the frame to move the ring'
    },
    help: {
      faqGuide: {
        q: 'Why does the ring sometimes move on its own and sometimes stay put?',
        a: 'From v0.8 there are two explicit modes. With Smart guide on the top chip, the ring is pinned to the recommended composition point for the chosen scene and never jumps with the subject; the arrow brings the subject to the ring, and the reason is printed above it. Tapping anywhere in the frame or dragging the ring switches to Manual aim, where it only follows your finger. Tap the top chip to go back. Changing scene resets the composition, target point and ring size for that subject, but you can still adjust everything by hand. Picking a subject is a separate button now, so it no longer competes with moving the ring.'
      }
    }
  }
};

/* 深合并：只覆盖增量词条里出现的键，主词典其余内容保持不动 */
function mergeDeep(dst, src) {
  Object.keys(src).forEach(function (k) {
    const v = src[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (!dst[k] || typeof dst[k] !== 'object') dst[k] = {};
      mergeDeep(dst[k], v);
    } else dst[k] = v;
  });
}
const DICTS = { 'zh-CN': ZH, 'zh-TW': TW, en: EN };
const LOCALES = { 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', en: 'en-US' };
Object.keys(DEVICE_EXT).forEach(function (k) { mergeDeep(DICTS[k], DEVICE_EXT[k]); });
Object.keys(HELP_EXT).forEach(function (k) { mergeDeep(DICTS[k], HELP_EXT[k]); });
Object.keys(V05_EXT).forEach(function (k) { mergeDeep(DICTS[k], V05_EXT[k]); });
Object.keys(V06_EXT).forEach(function (k) { mergeDeep(DICTS[k], V06_EXT[k]); });
Object.keys(V07_EXT).forEach(function (k) { mergeDeep(DICTS[k], V07_EXT[k]); });
Object.keys(V08_EXT).forEach(function (k) { mergeDeep(DICTS[k], V08_EXT[k]); });
let lang = 'zh-CN';
try {
  const saved = localStorage.getItem('framelab.lang');
  if (saved && DICTS[saved]) lang = saved;
  else if (navigator.language && /^zh-(TW|HK|MO)/i.test(navigator.language)) lang = 'zh-TW';
  else if (navigator.language && /^en/i.test(navigator.language)) lang = 'en';
} catch (_) {}

function lookup(dict, key) {
  let v = dict;
  for (const part of key.split('.')) { if (v == null) return undefined; v = v[part]; }
  return v;
}
function interpolate(s, vars) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
}
function t(key, vars) {
  let v = lookup(DICTS[lang], key);
  if (typeof v !== 'string') v = lookup(ZH, key);
  return interpolate(typeof v === 'string' ? v : key, vars);
}
function d(key) {
  let v = lookup(DICTS[lang], key);
  if (v === undefined) v = lookup(ZH, key);
  return v;
}
function apply() {
  document.documentElement.lang = lang === 'en' ? 'en' : lang;
  document.title = t('meta.title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
}
function setLang(next) {
  if (!DICTS[next] || next === lang) return;
  lang = next;
  try { localStorage.setItem('framelab.lang', lang); } catch (_) {}
  apply();
  document.dispatchEvent(new CustomEvent('framelab:langchange', { detail: { lang } }));
}

window.I18N = {
  t, d, apply, setLang,
  get lang() { return lang; },
  get locale() { return LOCALES[lang]; },
  get languages() { return ['zh-CN', 'zh-TW', 'en']; }
};
})();
