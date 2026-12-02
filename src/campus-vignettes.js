/**
 * Cohesive Poster-Matched Light-Wash Winter Campus Vignettes (轻上色日系淡彩手绘风).
 *
 * Uses the exact dusty slate-indigo, muted snow-lavender, warm amber lamp glow,
 * wet-road reflection, and fine charcoal ink-line palette of the main bench couple poster
 * to paint bespoke winter-night keepsake illustrations for all 4 campus NPCs and 3 cats.
 *
 * Also cleanly supports overriding any id with an external raster artwork URL in the future.
 */

const VIGNETTE_CACHE = new Map()

/**
 * Bespoke AI-illustrated dusty slate-indigo watercolor light-wash keepsakes (轻上色淡彩手绘)
 * painted to match Jasper & Cynthia's bench poster palette 1-to-1.
 */
const STATIC_VIGNETTE_URLS = Object.freeze({
  mochi: './art/vignette_cat_mochi.webp?v=1',
  marmalade: './art/vignette_cat_marmalade.webp?v=1',
  sooty: './art/vignette_cat_sooty.webp?v=1',
  lab_researcher: './art/vignette_npc_lab.webp?v=1',
  grad_jobhunter: './art/vignette_npc_job.webp?v=1',
  yanzi_walker: './art/vignette_npc_yanzi.webp?v=1',
  sketch_senior: './art/vignette_npc_sketch.webp?v=1',
  win_coding: './art/win_dorm_coding.webp?v=2',
  win_408_math: './art/win_dorm_408_math.webp?v=2',
  win_fitness: './art/win_dorm_fitness.webp?v=2',
  win_english_bunk: './art/win_dorm_english_bunk.webp?v=2',
  win_study_night: './art/win_dorm_study_night.webp?v=2',
  win_balcony_break: './art/win_dorm_balcony_break.webp?v=2',
  win_bbq_feast: './art/win_dorm_bbq_feast.webp?v=1',
  win_squad_gaming: './art/win_dorm_squad_gaming.webp?v=1',
  win_poker_cards: './art/win_dorm_poker_cards.webp?v=1'
})

const WINDOW_ART_ROTATION = [
  './art/win_dorm_coding.webp?v=2',
  './art/win_dorm_408_math.webp?v=2',
  './art/win_dorm_fitness.webp?v=2',
  './art/win_dorm_english_bunk.webp?v=2',
  './art/win_dorm_study_night.webp?v=2',
  './art/win_dorm_balcony_break.webp?v=2',
  './art/win_dorm_bbq_feast.webp?v=1',
  './art/win_dorm_squad_gaming.webp?v=1',
  './art/win_dorm_poker_cards.webp?v=1'
]

/**
 * Build flat slice compatibility array from a rich multi-act story graph.
 * @param {string} rootNodeId
 * @param {Record<string, any>} nodes
 */
function flattenGraphSlices(rootNodeId, nodes) {
  const ordered = [nodes[rootNodeId]]
  for (const [k, v] of Object.entries(nodes)) {
    if (k !== rootNodeId) ordered.push(v)
  }
  return ordered.filter(Boolean).map(n => ({
    id: n.id,
    subtitle: n.subtitle,
    askMore: (n.choices && n.choices[0] && n.choices[0].label) || '往下看看',
    text: n.text
  }))
}

function makeGraphTheme({ key, artUrl, nodes }) {
  return {
    key,
    artUrl,
    rootNodeId: 'root',
    nodes,
    items: flattenGraphSlices('root', nodes)
  }
}

/**
 * Nine grounded contemporary Chinese university dormitory multi-act story graphs.
 * Every window builds atmosphere first, then branches into contrasting paths
 * (logical/warm/funny vs unexpected twist/bittersweet/oppressive/cathartic).
 */
export const WINDOW_SCENE_THEMES = [
  makeGraphTheme({
    key: 'coding',
    artUrl: './art/win_dorm_coding.webp?v=2',
    nodes: {
      root: {
        id: 'w_coding_root',
        subtitle: '测试全绿推上仓库的零点十分',
        moodTag: '初见 · 零点桌前',
        text: '台灯把木桌面烤得发暖，终端最后一行绿色 PASS 跳出来时，程宇重重吁出一口闷气，顺手敲下 git push。磨了两天两夜的并发死锁终于咽了气，他端起彻底凉透的白开水喝了一口，瞥见屏幕右下角的时间——00:10，明早八点还有节全勤实验课全凭一口仙气硬撑。',
        choices: [
          { label: '点开右下角刚跳出来的邮箱红点', nextId: 'tense_a', mood: 'twist' },
          { label: '在寝室小群发个「下班」表情包', nextId: 'warm_a', mood: 'natural' }
        ]
      },
      tense_a: {
        id: 'w_coding_tense_a',
        subtitle: '凌晨准点自动投递的「感谢信」',
        moodTag: '反差 · 现实',
        artUrl: './art/win_seq_coding_tense.webp?v=1',
        artPrompt: 'Dark late-night dorm desk lit only by dim blue laptop screen showing a polite rejection email icon, empty cold mug beside mechanical keyboard, protagonist sitting still in slate-indigo shadows.',
        text: '鬼使神差顺手点了一次刷新。收件箱最上方立刻多出一封主题无比礼貌的邮件——投递两个月、硬过完两轮技术面还连肝三晚笔试项目的公司，赶在零点整准时群发回复：「经综合评估，本次岗位暂未能与您进一步推进，简历已纳入我司人才库。」空调正吹出干冷的白噪风，他盯着「综合评估」四个字足足发了两分钟呆，连风扇散热声都忽然显得刺耳。',
        choices: [
          { label: '关掉这页邮箱前，他最后又点了哪里', nextId: 'tense_b', mood: 'sad' }
        ]
      },
      tense_b: {
        id: 'w_coding_tense_b',
        subtitle: '把筛选条件调宽一格再爬上床',
        moodTag: '尾声 · 成年人的体面',
        artUrl: './art/win_seq_coding_tense.webp?v=1',
        artPrompt: 'Same upper-lower bunk dorm almost completely dark now, tiny phone screen faintly glowing under the upper bunk railing before locking.',
        text: '没人能替他重写简历，也没什么奇迹般的反转电话。程宇吸了口气点下归档，一口咽干杯底冷水，顺手切到招聘软件把预期城市从「只看一线」改成了「不限」，又记下明天上午十点那家小公司的一面提醒。合盖，关灯，顺着冰脚的铁梯往上爬——难受大概只批了两分钟，剩下还得靠明早醒来接着面。',
        endTag: '夜深微凉 · 明早十点还有一面'
      },
      warm_a: {
        id: 'w_coding_warm_a',
        subtitle: '门把手上挂着半份温热的烤冷面',
        moodTag: '顺理成章 · 暖意',
        artUrl: './art/win_seq_coding_warm.webp?v=1',
        artPrompt: 'Slightly ajar dorm security door showing a plastic insulated bag hanging cleanly on the inner door handle under warm corridor light strip.',
        text: '群里刚甩出去一只瘫软小猫表情包，上铺床帘后立刻传出老四闷在被窝里的嗓门：「就知道你小子还在死磕那破项目，下床往防盗门把手上瞧一眼。」程宇摸过去拧开锁，里侧果然勾着个小保温袋，里面是一份加双蛋火腿的烤冷面——外头裹着两层锡纸，摸起来居然还有温度。',
        choices: [
          { label: '他往上铺探头问「这大半夜哪来的」', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_coding_warm_b',
        subtitle: '「快炫了吧，下周脚本我还指望你捞我！」',
        moodTag: '尾声 · 宿舍义气',
        artUrl: './art/win_seq_coding_warm.webp?v=1',
        artPrompt: 'Guy sitting cheerfully on dorm chair holding chopsticks over steaming folded grilled noodle snack at desk, smiling up toward upper bunk rail.',
        text: '上铺露出一截毛茸茸的脑袋理直气壮：「十点下晚自习顺路带了两份，怕放外头凉透刚才特地在暖气片旁烤着等你。别感动啊，后天大作业压测脚本我还指望抱你大腿！」程宇笑着狠咬一大口微甜带辣的烤冷面，回了一句「明儿给你写全套中文注释」。',
        endTag: '胃里热乎 · 冬天没那么冷了'
      }
    }
  }),
  makeGraphTheme({
    key: 'math_408',
    artUrl: './art/win_dorm_408_math.webp?v=2',
    nodes: {
      root: {
        id: 'w_408_root',
        subtitle: '写穿第十张草稿纸的 PV 原语',
        moodTag: '初见 · 刷题深夜',
        text: '小夹灯罩着半桌真题与写得密密麻麻的草稿。阿铭卡了整晚的操作系统多生产者同步总算画顺信号量流转，黑笔啪嗒一声搁上书页，银色保温杯也刚好见了底。看着旁边叠得快能垫桌脚的 A4 草稿，心里难得冒出点实打实的底气。',
        choices: [
          { label: '扫一眼考研百人群突然弹出的截图', nextId: 'tense_a', mood: 'twist' },
          { label: '接住对面桌面突然抛过来的一盒东西', nextId: 'warm_a', mood: 'natural' }
        ]
      },
      tense_a: {
        id: 'w_408_tense_a',
        subtitle: '考研交流群半夜刷屏的「缩招公示」',
        moodTag: '反差 · 压抑',
        artUrl: './art/win_seq_408_tense.webp?v=1',
        artPrompt: 'Close-up atmosphere of the dorm desk illuminated by harsh phone white glow reading an unsettling chart while textbook lies open under amber lamp, tense slumped posture.',
        text: '刚抓起手机想调闹钟，那个考研信息群忽然被一张刚流出的院系推免公示表炸醒——目标专业推免生比去年暴涨一倍，统考名额直接砍成了个位数。群里瞬间刷出满屏「鼠了」「快跑」「大晚上能不能让人安生睡觉」。阿铭盯着那个缩到一巴掌数得过来的名额看了五分钟，握在指间忘记按回笔帽的中性笔，在刚算完的大题纸角悄悄阴出了一团黑。',
        choices: [
          { label: '盯着桌上一大摞旧资料，他最后怎么选', nextId: 'tense_b', mood: 'sad' }
        ]
      },
      tense_b: {
        id: 'w_408_tense_b',
        subtitle: '把千人大群折叠，只把闹钟调早十分钟',
        moodTag: '尾声 · 硬扛',
        artUrl: './art/win_seq_408_tense.webp?v=1',
        artPrompt: 'Quiet empty chair and neatly stacked tall pile of 408 and calculus notebooks under warm small clip lamp, alarm clock set beside mug.',
        text: '确实难，确实概率又往下掉了一截；可真题已经刷过两轮、笔记攒了三大本，这时候把笔摔了明天难道就不找工作了吗？阿铭长吐一口气，顺手把那个制造焦虑的群点成「折叠并免打扰」，撕掉被墨洇花的那角纸，把明早闹钟往前提了十分钟：「行了，刷到这儿谁退谁亏，按自己节奏接着啃吧。」',
        endTag: '关掉群聊 · 只管自己往前走'
      },
      warm_a: {
        id: 'w_408_warm_a',
        subtitle: '隔着一米过道精准扔来的替芯与黑巧',
        moodTag: '顺理成章 · 战友',
        artUrl: './art/win_seq_408_warm.webp?v=1',
        artPrompt: 'Two roommates across the dorm aisle tossing stationery and chocolate under warm glowing desk lights, relaxed tired grins.',
        text: '对面一直闷头对答案的大磊头也没抬，顺手朝他这边丢来两根拆封的 0.5 黑笔芯和半板黑巧克力：「听你从九点半起叹了七口气了，高数压轴反常积分卡住了？歇五分钟，要不咱们摸去走廊尽头吹口冷风醒醒神。」',
        choices: [
          { label: '两人披着外套真摸出房门了吗？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_408_warm_b',
        subtitle: '贴着走廊暖气片对完半道压轴大题',
        moodTag: '尾声 · 默契',
        artUrl: './art/win_seq_408_warm.webp?v=1',
        artPrompt: 'Two hoodie-clad students leaning against a winter dormitory hallway radiator with thermoses chatting quietly under dim corridor light.',
        text: '怕惊动楼下宿管大爷到底没下楼，两个穿加绒睡衣的家伙抱着保温杯贴在走廊安全门边的暖气片上站了五分钟，借着安全出口绿光争完一种简便放缩法，哈哈一乐回屋躺下——这晚上居然比吃褪黑素睡得还沉。',
        endTag: '有人搭腔 · 长夜就不会太难熬'
      }
    }
  }),
  makeGraphTheme({
    key: 'fitness',
    artUrl: './art/win_dorm_fitness.webp?v=2',
    nodes: {
      root: {
        id: 'w_fit_root',
        subtitle: '瓷砖过道上的三组弯举与摇摇杯',
        moodTag: '初见 · 过道加练',
        text: '连写了三个小时代码腰快断成两截，阿野干脆在过道铺上瑜伽垫拎起一对黑哑铃。斜靠在左床铁梯上的室友阿涛晃着蛋白粉摇摇杯充当人形节拍器：「十七、十八——哎别借腰甩啊，最后两下起不来我明早帮你发校园墙公开处刑！」',
        choices: [
          { label: '咬牙做完二十下后，听见他们怎么打赌', nextId: 'warm_a', mood: 'natural' },
          { label: '擦汗低头看了一眼手机余额，笑意慢慢收住', nextId: 'sad_a', mood: 'twist' }
        ]
      },
      warm_a: {
        id: 'w_fit_warm_a',
        subtitle: '一拍脑袋约下的明晨五公里和灌汤包',
        moodTag: '顺理成章 · 明朗',
        artUrl: './art/win_seq_fit_warm.webp?v=1',
        artPrompt: 'Two roommates grinning and bumping fists beside dorm desk and gym mat after finishing sets.',
        text: '练完背心微潮，闷坐一整天涨痛的太阳穴一下散了个七七八八。阿涛把卷起来的防滑垫靠墙塞稳当，顺嘴激了一句：「明早没早八，敢不敢六点半爬起来跟我去西操场刷五公里？跑完直接冲一食堂头锅肉沫粉丝！」两个家伙原地击了次掌。',
        choices: [
          { label: '结果第二天六点半的闹钟叫醒谁了？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_fit_warm_b',
        subtitle: '七点二十才并排溜达在操场跑道边',
        moodTag: '尾声 · 真实快乐',
        artUrl: './art/win_seq_fit_warm.webp?v=1',
        artPrompt: 'Morning winter campus light outside dorm balcony window as two sneakers stand neatly lined up inside warm dorm doorway.',
        text: '事实再次验证六点半闹钟对当代大学生基本无效——两人在被窝相互敷衍按停三次响铃，硬拖到七点二十才顶着鸡窝头套羽绒服冲下楼，绕西操场边跑边喘凑够三公里，照样神清气爽抢空了一笼热腾腾的灌汤包。',
        endTag: '三公里也是跑 · 灌汤包真香'
      },
      sad_a: {
        id: 'w_fit_sad_a',
        subtitle: '不是卷身材，只是得把自己累到能睡着',
        moodTag: '反差 · 隐忍压力',
        artUrl: './art/win_seq_fit_sad.webp?v=1',
        artPrompt: 'Boy sitting quietly on the edge of the lower wooden chair holding towel with head slightly bowed while roommate is unaware in background.',
        text: '阿涛拿毛巾扔他打趣：「天天这么狠练，小心明天拿笔写字手都在抖。」阿野笑着抹了把额头没往下解释——上个月家里的小门面遇到退租赔款一下子背了不少账，他这学期生活费全靠周末连赶三家初三数学家教硬凑；最近一躺平闭眼脑子就自动算开支根本睡不着，只能赶在熄灯前把自己胳膊练酸练透，好歹钻被窝能倒头晕过去。',
        choices: [
          { label: '熄灯钻进被窝后，枕边手机忽然震了一声', nextId: 'sad_b', mood: 'warm' }
        ]
      },
      sad_b: {
        id: 'w_fit_sad_b',
        subtitle: '「这个月孩子数学多考十五分，老师辛苦啦」',
        moodTag: '尾声 · 喘息微光',
        artUrl: './art/win_seq_fit_sad.webp?v=1',
        artPrompt: 'Warm tiny amber glow from phone notification inside dark upper bunk bed rail showing quiet relief.',
        text: '黑灯十分钟后，枕边微信忽然震了这晚最后一下。是家教学生家长发来一笔提前结清的当月课时费，零头直接凑成整数，附带一行语音转文字：「阿野老师早点休息哈，这次月考孩子刚说有十来分都是你押中的题型，下周六还老时间！」他悄悄收款截好账本，呼出一口长气翻身裹紧棉被——今晚不用硬撑，也能睡个整觉了。',
        endTag: '黑夜里攒下的体面 · 这晚终于踏实'
      }
    }
  }),
  makeGraphTheme({
    key: 'english_bunk',
    artUrl: './art/win_dorm_english_bunk.webp?v=2',
    nodes: {
      root: {
        id: 'w_eng_root',
        subtitle: '贴近天花板的那一小块暖光',
        moodTag: '初见 · 上铺角落',
        text: '光着脚踩上冰凉铁梯爬回上铺，拉严实遮光帘一半再打开夹灯。头戴耳机里正 1.25 倍速循环阅读外刊精讲，平板生词本上还剩最后十九个眼熟又老拼混的长难词。窗外冷风吹过阳台纱窗轻响，衬得这方一米宽小床铺安静得像台太空舱。',
        choices: [
          { label: '最后一个词刚划完绿勾，下铺床板轻轻叩了两下', nextId: 'warm_a', mood: 'natural' },
          { label: '摘下耳机那一秒，底下全熄了灯的寂静涌上来', nextId: 'sad_a', mood: 'twist' }
        ]
      },
      warm_a: {
        id: 'w_eng_warm_a',
        subtitle: '属于整间屋子的三下「关灯暗号」',
        moodTag: '顺理成章 · 默契',
        artUrl: './art/win_seq_eng_warm.webp?v=1',
        artPrompt: 'Soft glance peeking over upper wooden bedrail down toward lower desk warm mug cleanly framed in cozy dorm ink watercolor.',
        text: '下方床板被人用指关节清脆地笃笃敲了三下——那是屋里默认的「晚安协议」：水壶烧好最后一轮，问问楼上还有谁要下去接温水，或者大家一起倒数三秒熄夹灯睡觉。小宇朝梯子探出半个头比了个大大的 OK，赶紧喝两口温水爬回来缩进厚棉被里。',
        choices: [
          { label: '第二天早读翻开平板壳，发现张叠好的纸条', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_eng_warm_b',
        subtitle: '「桌角鸡蛋灌饼放保温袋里了，早自习带走」',
        moodTag: '尾声 · 日常温柔',
        artUrl: './art/win_seq_eng_warm.webp?v=1',
        artPrompt: 'Handwritten folded sticky note tucked nicely beside closed tablet and thermos on sunny morning dorm desk edge.',
        text: '早上六点四十摸黑下床穿外套，发现生词本封面下压着下铺室友留的便利贴——原来人家五点多起来去赶校车实习，顺手在楼下买多了一张现烙肉蛋灌饼用报纸包着捂进他桌角保温袋里：「昨晚顺路多买了一张，别空着胃上早读！」',
        endTag: '素昧平生的照顾变成自家人'
      },
      sad_a: {
        id: 'w_eng_sad_a',
        subtitle: '背到第 142 天打卡时突然的自我怀疑',
        moodTag: '反差 · 孤独怀疑',
        artUrl: './art/win_seq_eng_sad.webp?v=1',
        artPrompt: 'Boy crouched in upper bunk looking quietly toward dark glass balcony night snow with open tablet light reflecting dimly.',
        text: '摘掉头戴耳机那刻，耳畔静得连楼道老旧水表走字声都能听清。全寝另外三个人里一个保研上岸每晚十点半秒睡，一个秋招签完三方在被窝刷剧发笑，还有一个早已定好留学路子；整间屋只剩下自己头顶倔强悬着一团孤单小黄灯。盯着「连续背词第 142 天」的数字，一个最讨厌却怎么都按不下去的念头冒出来：「万一年底线压根没过……现在挨的这半年冻算什么呢？」',
        choices: [
          { label: '他趴上蓝色护栏，掀开半角玻璃窗帘往对面楼看去', nextId: 'sad_b', mood: 'warm' }
        ]
      },
      sad_b: {
        id: 'w_eng_sad_b',
        subtitle: '对面楼层里还有二十几扇没关的灯',
        moodTag: '尾声 · 静默同行',
        artUrl: './art/win_seq_eng_sad.webp?v=1',
        artPrompt: 'View looking through snowy dorm balcony window out across courtyard toward neighboring dorm facade dotted with warm lonely lit windows.',
        text: '隔着飘碎雪的寒夜校园，对面那栋研究生宿舍与南区教学楼玻璃幕墙里，居然也稀稀落落亮着一排排同样固执没灭的小灯。看不清那边是写代码还是刷真题，可莫名其妙心里那股憋得喘不过气的孤立感一下散开半截。他把手机明天六点的闹钟划亮确认绿灯：「行吧，先不用想年底，先把明早这页单词过了再说。」',
        endTag: '不是一个人 · 这夜熄灯安心睡'
      }
    }
  }),
  makeGraphTheme({
    key: 'girl_study',
    artUrl: './art/win_dorm_study_night.webp?v=2',
    nodes: {
      root: {
        id: 'w_study_root',
        subtitle: '书格边排成一列的彩色便利贴',
        moodTag: '初见 · 台灯夜读',
        text: '暖灯铺在摊开的英语阅读真题卷上，右手木书格贴满红蓝黄三色易错提醒，水杯还冒着一丝温白热气。林溪把刚拆顺结构的长难句用红笔标好斜杠，瞄了眼桌面电子钟——23:42，写完最后两道完形填空正好赶去冷水房接水擦洗休息。',
        choices: [
          { label: '刚写完最后一句，微信跳出妈妈连着两条又撤回的语音', nextId: 'sad_a', mood: 'twist' },
          { label: '刚伸了个懒腰，对面床上突然垂下一只手里握着的东西', nextId: 'warm_a', mood: 'natural' }
        ]
      },
      sad_a: {
        id: 'w_study_sad_a',
        subtitle: '凌晨一点先撤回语音、再输入半天的那行字',
        moodTag: '反差 · 破防瞬间',
        artUrl: './art/win_seq_study_sad.webp?v=1',
        artPrompt: 'Girl sitting frozen at desk holding phone screen close while red-marked practice exam papers stay spread under the warm desk lamp.',
        text: '都快零点了，桌面手机屏忽然连着亮了三下——妈妈先后发来两条只有四秒的微信语音，林溪指尖还没点上去就被立刻显示成「对方已撤回一条消息」。随后顶部足足亮了将近一分钟「对方正在输入…」，最后蹦出来的只有淡淡一行：「闺女没睡着啊？妈刚看天气预报说你们那下冻雪了，实在累了咱就不拼那个破证了，回来考个家里单位也体体面面。」握着中性笔的右手忽然一僵，眼眶一下子红透——她前阵子报喜不报忧说「特轻松」，原来全被一眼看穿了。',
        choices: [
          { label: '擦掉眼角后，她最后给妈妈拍过去一张什么照片？', nextId: 'sad_b', mood: 'sad' }
        ]
      },
      sad_b: {
        id: 'w_study_sad_b',
        subtitle: '把红笔真题拨出镜头外，只拍了一角暖台灯和杯子',
        moodTag: '尾声 · 报喜不报忧',
        artUrl: './art/win_seq_study_sad.webp?v=1',
        artPrompt: 'Carefully angled phone photo frame focusing only on a steaming warm mug and cozy lamp edge while cluttered notes are pushed outside the frame.',
        text: '林溪深吸一口气拿出湿巾按掉眼泪，悄悄拿手肘把摊得满桌的红字改错卷全部拨到手机摄像头角落外，只对准冒热气的保温杯和一盏鹅黄色小台灯咔嚓拍一张发过去：「妈您快睡吧！寝室暖气给得超级足，我早就不考太难的那个方向啦，刚才刚涂完润肤露正上床呢！」按完发送，她才把歪斜的草稿纸慢慢叠进书袋里。',
        endTag: '山海相隔的懂事 · 把委屈留给夜晚'
      },
      warm_a: {
        id: 'w_study_warm_a',
        subtitle: '从对面铁梯缝里偷偷降下来的冰糖橘',
        moodTag: '顺理成章 · 姐妹治愈',
        artUrl: './art/win_seq_study_warm.webp?v=1',
        artPrompt: 'Roommate leaning cheerfully down from opposite upper bunk handing a peeled tangerine over to smiling girl at study desk.',
        text: '对面床帘哗啦一响掀开半角，室友小唐半个身子探在蓝护栏边缘冲她挑眉笑：「大小姐，听你翻真题哗啦哗啦跟打机关枪似的，嘴里发不发苦啊？张嘴接投喂——昨天拼团买一箱的脆蜜橘超甜！」一颗剥得干干净净连白丝都去掉的整橘瞬间精准落进她摊开的左手心里。',
        choices: [
          { label: '关灯躺回各自被窝后，两人悄悄聊起什么约定了？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_study_warm_b',
        subtitle: '盘算考完试冲去校外吃的第一顿大锅部队锅',
        moodTag: '尾声 · 青春轻快',
        artUrl: './art/win_seq_study_warm.webp?v=1',
        artPrompt: 'Two dark cozy bunk curtains glowing slightly inside sleepy dorm night room while moon snow dots balcony glass.',
        text: '橘子的清甜汁水直接冲走一脑门发昏的阅读长难句。熄大灯躺上去之后，两个人隔着黑乎乎一米走道用气音盘点下个月收官当天的大餐清单——先去哪家抢靠窗座位、谁点两份芝士拉面、顺路拍几张不修原图的合照，说着说着差点把早睡的隔壁姐妹逗笑醒。',
        endTag: '一颗糖橘的电量 · 熬到下个月吃大餐'
      }
    }
  }),
  makeGraphTheme({
    key: 'balcony_break',
    artUrl: './art/win_dorm_balcony_break.webp?v=2',
    nodes: {
      root: {
        id: 'w_balc_root',
        subtitle: '推开半扇阳台玻璃门的清冷呼吸',
        moodTag: '初见 · 阳台透气',
        text: '左桌电脑总算跑通最后一轮实验批处理停住轰鸣，墙角哑铃和水桶也顺手码进了固定点。两个穿着厚卫衣与羽绒马甲的室友同时推开半扇阳台推拉门探进头去，吸一大口冷冽带雪味的空气进肺。挂在铁晾杆上的棉服被吹得微微摇晃，看着楼下零星亮着的路灯，俩人不约而同吐了口气。',
        choices: [
          { label: '刚要回身卡上门锁，隔壁阳台隔板后却响起声压低的呜咽', nextId: 'sad_a', mood: 'twist' },
          { label: '打个寒颤关严门后，立刻把明晨早饭安排上日程', nextId: 'warm_a', mood: 'natural' }
        ]
      },
      sad_a: {
        id: 'w_balc_sad_a',
        subtitle: '一墙磨砂隔断背后蹲着的陌生背影',
        moodTag: '反差 · 体面的善意',
        artUrl: './art/win_seq_balc_sad.webp?v=1',
        artPrompt: 'Two boys quietly pausing at the open dorm balcony door staring gently toward a frosted glass divider where faint winter shadow sits crouched.',
        text: '夜风停的那一秒，隔壁只隔了一道半透明磨砂玻璃的阳台上，传来极力咬着袖口却仍有点断续发抖的压低抽气声，像是正打完一通没敢当着屋里室友接的电话：「……嗯，我知道了爸，复试差了两分……没事儿我挺好的，先把毕设改出来再打算。」两个站门边原本打算大声打趣的男生瞬间收回半截话头，谁也没有冒失地探头过去乱安慰让人难堪，只是轻手轻脚掩好玻璃门插销，把这方角落还给那个陌生邻舍自己慢慢缓过来。',
        choices: [
          { label: '第二天一早出门去水房，他们做了个什么不言而喻的小举动？', nextId: 'sad_b', mood: 'warm' }
        ]
      },
      sad_b: {
        id: 'w_balc_sad_b',
        subtitle: '门口隔断外台沿悄悄放下的暖宝宝与两颗奶糖',
        moodTag: '尾声 · 无声互助',
        artUrl: './art/win_seq_balc_sad.webp?v=1',
        artPrompt: 'Two unopened winter hand-warmer packets and milk candies placed silently along frosted balcony divider ledge under dawn snow light.',
        text: '昨晚进屋前阿宇拉住门把手，顺手把书桌抽屉里全新的两片撕开热贴和两颗大白兔奶糖从阳台隔板缝底悄悄推进了相邻角；早晨七点拿漱口杯出门时外头静悄悄空了，只在公共晾衣架这头的门框把手上，端端正正多出了一罐没拆封的热乌龙茶。',
        endTag: '不用照面的温柔 · 大家都体面体谅着'
      },
      warm_a: {
        id: 'w_balc_warm_a',
        subtitle: '赌上全天占座权的清晨灌饼军令状',
        moodTag: '顺理成章 · 鲜活',
        artUrl: './art/win_seq_balc_warm.webp?v=1',
        artPrompt: 'Boy locking balcony door bolt shivering playfully while pointing at roommate leaning over bunk ladder smiling.',
        text: '「嘶——外面得零下两度了吧快拉上！再站两分钟我嗓子直接报废成破锣！」两人哆嗦着咔嗒反锁插销，一边踢掉棉鞋准备各回各窝，一边敲定明晨日程：「七点二十闹钟响了谁起不来谁包全场早饭，直接冲二食堂头一锅现炸加里脊灌饼！」屋里大灯应声灭掉。',
        choices: [
          { label: '第二天那把不锈钢晾衣杆最后到底起作用了吗？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_balc_warm_b',
        subtitle: '七点二十一分的上铺床板精准「三连敲」',
        moodTag: '尾声 · 满血复活',
        artUrl: './art/win_seq_balc_warm.webp?v=1',
        artPrompt: 'Bright cold dawn stream over dorm tiles with empty slippers kicked neatly beside steel ladder as boys rush out.',
        text: '作用奇大——七点二十一分，一根不锈钢晾衣杆准确且富有节奏地对着上铺木板三连敲，直接把某人从「四级准考证丢了」噩梦里震回人间，五分钟后两颗裹得跟黑面包一样的羽绒服冲进门外飞雪，怀里分别揣着一个烫手酥脆灌饼笑成了傻子。',
        endTag: '哪怕冷到缩脖子 · 早饭一定要吃热乎的'
      }
    }
  }),
  makeGraphTheme({
    key: 'bbq_feast',
    artUrl: './art/win_dorm_bbq_feast.webp?v=1',
    nodes: {
      root: {
        id: 'w_bbq_root',
        subtitle: '冬夜过道里支起来的烧烤局',
        moodTag: '初见 · 热腾腾烟火',
        text: '十一点半外头正下雪粒子，宿舍过道硬是被四条壮汉挤出一张晃悠悠的小折叠桌。三大盒锡纸外卖掀盖瞬间，炭烤五花肉和孜然味直接飘满天花板。老周举着吸管可乐当酒杯，在热气腾腾中一嗓子吼出局规：「今晚严禁提毕设、严禁提绩效排名，谁嘴欠自罚三瓣生烤蒜！」一屋子哈哈哈哈震天响。',
        choices: [
          { label: '刚抢到最后那两根焦脆鸡翅，门口传来手电筒晃过的脚步声', nextId: 'warm_a', mood: 'natural' },
          { label: '等大伙终于散场爬上铺睡稳，只有老周独自没睡还在下面蹲着', nextId: 'sad_a', mood: 'twist' }
        ]
      },
      warm_a: {
        id: 'w_bbq_warm_a',
        subtitle: '宿管阿姨上楼巡视的三秒战时疏散',
        moodTag: '顺理成章 · 爆笑',
        artUrl: './art/win_seq_bbq_warm.webp?v=1',
        artPrompt: 'Comic lively moment of boys hastily folding small table and hiding snack bags near wardrobes under warm light with whispered giggles.',
        text: '楼道尽头熟悉的那把光束晃上台阶！老周瞬间切进气声战时频道：「阿姨查到四楼口了！吊扇最大档、阳台推条缝散香！」三秒内全屋完成战区清理：塑料盒盖扣死套两层黑垃圾袋，木签统统塞进喝空的大号冰红茶瓶，老三直接缩进大木衣柜转角一边嚼鸡脆骨一边屏气。等门外手电晃了一圈飘过去，衣柜里传来一句「真香差点没憋住」。',
        choices: [
          { label: '最后到底是谁猜拳输掉踩雪下楼扔这三大袋签子的？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_bbq_warm_b',
        subtitle: '扔完垃圾还顺路带回每人一罐热玉米汁',
        moodTag: '尾声 · 不散的饭搭子',
        artUrl: './art/win_seq_bbq_warm.webp?v=1',
        artPrompt: 'Warm happy table cleared and wiped clean under dorm floor tiles with three warm canned corn drinks lined up by doorway.',
        text: '猜拳连续出三轮「剪刀」败北的老二套着厚羽绒服踩雪下楼扔签子，回来居然还自掏腰包在宿管楼底自动贩卖机给每人拎回来一罐滚烫甜玉米汁。那晚四人小群置顶了一句话，后来一直挂到大四离开：「谁以后先年薪三十万，必须原地找回折叠桌请这顿。」',
        endTag: '青春就是半夜敢一起挨骂干串'
      },
      sad_a: {
        id: 'w_bbq_sad_a',
        subtitle: '两点半蹲在桌边擦油渍的人与那句「我这周可开心了」',
        moodTag: '反差 · 悲伤克制',
        artUrl: './art/win_seq_bbq_sad.webp?v=1',
        artPrompt: 'After everyone else climbed asleep into dark upper bunks, one boy squats alone under dim desk glow wiping oil spots on floor with phone screen faintly lit.',
        text: '刚才拿着冰可乐吼笑得比谁都欢、还不停给大家往盒里分肥瘦烤串的是老周——可谁都不知道，其实上周五他签了一整年的三方公司刚刚正式发函毁约，原本打算拿实习工资贴补家里下学期学费全打了水漂；十点妈刚微信问「春招是不是定下心了，什么时候放假」。凌晨两点半，所有人爬上铺睡匀之后，他独自蹲在瓷砖地边拿纸一遍遍擦净桌板辣油怕明天弄脏别人早八裤脚，对着手机屏幕上妈妈那句消息敲完发送：「妈放心，我挺顺的，刚还喊室友在屋里撸大串呢！」',
        choices: [
          { label: '正往塑料袋打结时，旁边铁梯忽然滑下来半件东西', nextId: 'sad_b', mood: 'sad' }
        ]
      },
      sad_b: {
        id: 'w_bbq_sad_b',
        subtitle: '没开灯的黑暗里，床帘外递出来一张便签与微信私聊',
        moodTag: '尾声 · 没说破的撑腰',
        artUrl: './art/win_seq_bbq_sad.webp?v=1',
        artPrompt: 'Dark shadowy silhouette reaching softly out from lower bunk rail dropping a small note on the corner of the desk.',
        text: '左边上铺床帘悄无声息滑开一条缝，黑灯瞎火没人说话也没打开刺眼大灯，只伸下一只手往桌面角啪嗒放了一板刚撕下来的铝箔胃药——两秒后老周口袋里微信亮了一条仅自己可见的私信，发件人正是平时最不爱多废话的大磊：「刚才你在阳台上接电话我全听见了，别搁那一个人死扛着擦桌子。我前天退出的那个大厂后端外包直推名额还在有效期内，一天三百五现结，明儿早上起床发你简历改两行直接先递上去救急，不缺你那口面子。」老周蹲在垃圾袋旁边死死咬住后槽牙半天，鼻尖到底还是没忍住湿透一圈。',
        endTag: '难熬时候 · 室友永远悄悄站在背后'
      }
    }
  }),
  makeGraphTheme({
    key: 'squad_gaming',
    artUrl: './art/win_dorm_squad_gaming.webp?v=1',
    nodes: {
      root: {
        id: 'w_gaming_root',
        subtitle: '「左翼包抄保大核！这把翻了！！」',
        moodTag: '初见 · 高燃四排',
        text: '两点差十分大灯早息了，四台笔记本外加炫彩背光把瓷砖过道闪得跟电竞网吧似的。阿哲耳麦扣得严实键盘咔哒乱飞，旁边老杨干脆直接趴上椅子背拿手指戳屏幕指挥站位：「放线别管高地！奶妈捏死大招跟上输出——卧槽漂亮！！这波真一波推掉高地了！」桌角奶茶差点被震飞。',
        choices: [
          { label: '大大的「VICTORY」弹满屏幕后，四个人摘下耳机互喷起来', nextId: 'warm_a', mood: 'natural' },
          { label: '退回大厅组队房间时，队形底端露出个空了两个月的灰头像', nextId: 'sad_a', mood: 'twist' }
        ]
      },
      warm_a: {
        id: 'w_gaming_warm_a',
        subtitle: '喊了六句「最后一把赢了就睡」后的三点半',
        moodTag: '顺理成章 · 爆笑沙雕',
        artUrl: './art/win_seq_gaming_warm.webp?v=1',
        artPrompt: 'Boys laughing and pointing fingers jokingly across desks with messy snack cups after victory screen dims.',
        text: '结算 MVP 一公布全寝甩锅模式秒开：打野埋怨中单刚才绕野区蹭掉两条兵，射手嘶吼「没我最后极限走 A 你们仨全得坐牢一百年」。争完三分钟谁也懒得算账，眼光一碰立刻异口同声点下「再来一把赢完收工」。结果毫无悬念连吃两场惨败滑向凌晨三点四十，四个熊猫眼排一字长队站在阳台刷牙，谁也不敢承认自己定了个早八全勤奖。',
        choices: [
          { label: '于是第二天高数早八第一排现场长什么样？', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_gaming_warm_b',
        subtitle: '后排靠窗四个同步猛点头的「人形打桩机」',
        moodTag: '尾声 · 集体社死',
        artUrl: './art/win_seq_gaming_warm.webp?v=1',
        artPrompt: 'Dorm corridor bathed in early morning pale blue light with four messy winter sneakers tossed hastily near door.',
        text: '早八讲台上教授写微分写一半突然搁下粉笔回头乐：「最后一排穿灰卫衣那四个男生啊，昨晚是不是一起去通宵推水晶了？那磕桌子的节奏齐得能拿学院大合唱金奖！」全阶梯教室憋笑到爆炸时，半睡半醒的老杨还下意识举起半只手喊了一句「到！」，彻底把寝室四条汉子钉进年度名场面。',
        endTag: '菜得整齐 · 快乐得震天响'
      },
      sad_a: {
        id: 'w_gaming_sad_a',
        subtitle: '斜对面空了六十三天的一张空铁床',
        moodTag: '反差 · 沉重真实',
        artUrl: './art/win_seq_gaming_sad.webp?v=1',
        artPrompt: 'One empty upper-lower bunk across the dorm cleanly stripped to bare wooden planks and a lonely baseball cap hanging on the cold grey steel rail in dark slate shadows.',
        text: '外人看着刚才那声「一波推掉了」疯得像群没长大的傻小子，只有这屋子自己心里清楚——阿哲右斜对面的 4 号床位，从十月中旬起就一直空到现在，铁栏杆上孤零零挂着一只没人寄走的鸭舌帽。原本整支队伍最会玩指挥的永远是他，直到老家电话打来说母亲突然重病倒下需要陪床休学，临拖箱子出门那天大伙在底下坐着抽光一包薄荷糖，他笑着讲「先卸载游戏一阵子，等明年我回来带你们接着冲王者」。刚才开房间前屏幕悄悄跳出系统提示【您的挚友已连续 63 天未登录】，阿哲面无表情飞快叉掉弹窗，转头喊了一嗓子「缺一开吗，今天我玩他位置！」。',
        choices: [
          { label: '推完水晶大家摘下耳麦时，群里安静地弹了一张图', nextId: 'sad_b', mood: 'sad' }
        ]
      },
      sad_b: {
        id: 'w_gaming_sad_b',
        subtitle: '「替你打回来了。」和十分钟后亮起的大拇指',
        moodTag: '尾声 · 不用催的牵挂',
        artUrl: './art/win_seq_gaming_sad.webp?v=1',
        artPrompt: 'Dorm screens dark now; faint small notification bubble glowing gently on dark oak desk surface beside folded headset.',
        text: '推完基地后老杨沉默两秒按了截屏发进四人群里，没有打一句安慰鸡汤，只写上五个字：「替你打回来了。」没有人艾特那个人免得他夜里分心，直到十二分钟后医院陪护廊灯熄下来，屏幕安静回过来一个暗色大拇指。窗外雪越下越密，屋里三个大小伙同时沉默着摘掉耳麦，谁也没多开一句玩笑去洗漱睡下了。',
        endTag: '位置一直留着 · 我们等你回来'
      }
    }
  }),
  makeGraphTheme({
    key: 'dorm_poker',
    artUrl: './art/win_dorm_poker_cards.webp?v=1',
    nodes: {
      root: {
        id: 'w_poker_root',
        subtitle: '几乎掀翻楼板的最后一手王炸',
        moodTag: '初见 · 牌局高潮',
        text: '折叠小桌占满寝室正中空隙，两支冰红茶配半包锅巴是今晚全屋唯一物资。靠右蓝塑料凳上的小陈熬了两圈终于等来翻身一刻，「啪」地把一对大小王连带四个二直接举过脑袋甩出去，两眼笑成一条缝：「行行好各位，今天到此打住——明早楼下顺道帮取四个快递外带双倍热豆浆，准时到货哈！」',
        choices: [
          { label: '对家三个人同时捂脸哀嚎，开始拿手里纸条往输家脸上糊', nextId: 'warm_a', mood: 'natural' },
          { label: '大家笑着把牌一张张收到铁盒里时，小高眼光扫到门边角落', nextId: 'sad_a', mood: 'twist' }
        ]
      },
      warm_a: {
        id: 'w_poker_warm_a',
        subtitle: '糊成猫胡子还要强硬约战下一圈的倔强',
        moodTag: '顺理成章 · 撒欢',
        artUrl: './art/win_seq_poker_warm.webp?v=1',
        artPrompt: 'Comic lively dormitory poker table with funny paper slips taped gently to losing roommate cheek while friends crack up.',
        text: '头号怨种小高鼻梁到下巴贴满白便签，嘴硬到最后一秒还在拿手中半拉剩牌拍桌子：「作弊！绝对串货了！！刚那手单K明明我算数只剩一张怎么在三号位里蹦出来！」气冲冲逼着重洗三把反而接连吃瘪糊成圣诞树，拎两个空塑料水壶出去接热水前还不忘放狠话：「都别睡啊！明晚洗完澡再来战三百回合！」',
        choices: [
          { label: '等他两手拎着沉水壶咚咚回来撞门时……', nextId: 'warm_b', mood: 'warm' }
        ]
      },
      warm_b: {
        id: 'w_poker_warm_b',
        subtitle: '走廊里站着两眼懵掉的「0 胜战神」',
        moodTag: '尾声 · 青春混战',
        artUrl: './art/win_seq_poker_warm.webp?v=1',
        artPrompt: 'Slightly open dormitory hallway door backlit brightly while friends laugh inside pulling back the door.',
        text: '刚抓着两把沉水壶一屁股顶开宿舍门，屋里三个老六不知何时把电闸一按集体装死潜伏十秒，等他骂骂咧咧找开关时唰啦一声开灯齐吼「恭迎零胜大将军回朝！」，差点逼得小高直接拎着暖壶满三楼追打一遍。',
        endTag: '鸡飞狗跳 · 也就这几年这样闹过'
      },
      sad_a: {
        id: 'w_poker_sad_a',
        subtitle: '铁牌盒合扣上之后，谁也没先提的那两只蛇皮袋',
        moodTag: '反差 · 毕业前夕的安静',
        artUrl: './art/win_seq_poker_sad.webp?v=1',
        artPrompt: 'Two bulging woven luggage bags wrapped in packing tape leaning silently beside the blue dorm door as the poker cards rest untouched inside their tin box.',
        text: '闹完这把顺手把泛起毛边的扑克挨张叠回盒子里时，原本叽叽喳喳的小屋一下莫名冷场了十秒。门边靠着两只拿快递黄胶带捆得结实的编织袋——老周签在南方总部那家企业要求下周先去提前报到实习，早上刚把厚的秋冬季棉被和电脑配件封进去一大半。小高抬手撕掉糊在眉骨上的白纸条，试着笑了笑问句「哎，过完元宵你还回校照毕业相吧」，小陈低头拿指甲抠了抠黑桃 3 发毛的边角，嗓音明显放低了八度：「说是春招项目最吃紧那阵……应该赶得回来一趟吧，到时候咱四号桌再补。」',
        choices: [
          { label: '最后那副打了一千多把、差点磨秃角的扑克牌归谁收走了？', nextId: 'sad_b', mood: 'sad' }
        ]
      },
      sad_b: {
        id: 'w_poker_sad_b',
        subtitle: '留在黑桃 A 背面的四个歪斜签名',
        moodTag: '尾声 · 各自奔赴前',
        artUrl: './art/win_seq_poker_sad.webp?v=1',
        artPrompt: 'Close-up calm dorm table at dawn light with an open metal card tin showing a worn Ace card signed by four black markers next to quiet empty stools.',
        text: '没人再装作轻松讲搞笑烂梗了。老周找出一支粗头记号笔，在那张被折过无数次的黑桃 A 背面签了个鬼画符，接着四个人挨个蹲桌边签上各自丑丑的大名。「好了，谁最后拎箱子离开这间屋子，谁负责先保管着，等哪天大家各自混出个样、哪怕头发都全秃了也得再拎副新扑克凑齐补这一局！」那晚黑了灯很久，屋里再没响起平时必有的打呼和笑声。',
        endTag: '大学快翻到末页 · 总还舍不得合书'
      }
    }
  })
]

export const WINDOW_VIGNETTE_POOL = WINDOW_SCENE_THEMES.flatMap((theme, tIdx) =>
  theme.items.map(item => ({
    id: item.id,
    roomId: [302, 304, 301, 205, 203, 406, 105, 402, 504][tIdx] || 302,
    title: item.subtitle,
    artUrl: theme.artUrl,
    askMore: item.askMore,
    text: item.text
  }))
)

/** Dedicated Main-Story illustration map (strictly separate from Hub `!` windows & encounters). */
export const MAIN_STORY_ART_URLS = Object.freeze({
  102: './art/story_102_duty.webp?v=1',
  203: './art/story_203_easel.webp?v=1',
  205: './art/story_205_radio.webp?v=1',
  301: './art/story_301_hotpot.webp?v=1',
  304: './art/story_304_cat_study.webp?v=1',
  406: './art/story_406_geek.webp?v=1'
})

/** Dedicated Random-Encounter / Surprise-Event illustration map (strictly separate from Main Story & Hub). */
export const ENCOUNTER_ART_URLS = Object.freeze({
  resonance: './art/enc_resonance.webp?v=1',
  star_birds: './art/enc_star_birds.webp?v=1',
  lanterns: './art/enc_lanterns.webp?v=1',
  rooftop_cat: './art/enc_rooftop_cat.webp?v=1',
  patrol: './art/enc_campus_patrol.webp?v=1'
})

/**
 * Resolve dedicated Main-Story scene artwork for a core resident room (never reuses encounter or Hub window art).
 * @param {number|string} [roomId]
 * @returns {string}
 */
export function getMainStoryArtForRoom(roomId) {
  const r = Number(roomId) || 0
  if (MAIN_STORY_ART_URLS[r]) return MAIN_STORY_ART_URLS[r]
  const fallback = Object.values(MAIN_STORY_ART_URLS)
  return fallback[Math.abs(r) % fallback.length]
}

/**
 * Resolve dedicated Encounter / Surprise-Event scene artwork (never reuses Main-Story or Hub window art).
 * @param {string} [eventKey]
 * @returns {string}
 */
export function getEncounterArt(eventKey = '') {
  const k = String(eventKey || '').toLowerCase()
  if (k === 'golden' || k === 'chain' || k.includes('resonance') || k.includes('共振') || k.includes('金窗')) {
    return ENCOUNTER_ART_URLS.resonance
  }
  if (k === 'star' || k === 'evt_snow_birds' || k === 'evt_meteor_wish' || k === 'evt_sketch_note' || k.includes('流星') || k.includes('夜鸟')) {
    return ENCOUNTER_ART_URLS.star_birds
  }
  if (k === 'lanterns' || k === 'evt_radio_bgm' || k.includes('灯') && k.includes('湖')) {
    return ENCOUNTER_ART_URLS.lanterns
  }
  if (k === 'cat' || k === 'evt_cat_window' || k === 'evt_bench_cat' || k.includes('猫') || k.includes('橘')) {
    return ENCOUNTER_ART_URLS.rooftop_cat
  }
  return ENCOUNTER_ART_URLS.patrol
}

/**
 * Resolve a cohesive light-wash Chinese dormitory artwork URL for any roomId or speakerId.
 * @param {number|string} [roomId]
 * @param {string} [speakerId]
 * @returns {string}
 */
export function getWindowArtForRoom(roomId, speakerId = '') {
  const r = Number(roomId) || 0
  if (r === 304 || speakerId === 'zhixia') return STATIC_VIGNETTE_URLS.win_408_math
  if (r === 406 || r === 302 || speakerId === 'xingye') return STATIC_VIGNETTE_URLS.win_coding
  if (r === 205 || speakerId === 'ache') return STATIC_VIGNETTE_URLS.win_english_bunk
  if (r === 301 || speakerId === 'aman') return STATIC_VIGNETTE_URLS.win_fitness
  if (r === 203 || speakerId === 'xiaohe') return STATIC_VIGNETTE_URLS.win_study_night
  if (r === 102) return STATIC_VIGNETTE_URLS.win_balcony_break
  if (r === 105 || r === 206) return STATIC_VIGNETTE_URLS.win_bbq_feast
  if (r === 402 || r === 502) return STATIC_VIGNETTE_URLS.win_squad_gaming
  if (r === 305 || r === 504) return STATIC_VIGNETTE_URLS.win_poker_cards
  const idx = Math.abs(r * 7 + speakerId.length * 3) % WINDOW_ART_ROTATION.length
  return WINDOW_ART_ROTATION[idx]
}

function resolveWindowThemeIndex(r, themeIdxOverride = null) {
  const roomDefaultIdx = {
    302: 0,
    406: 0,
    304: 1,
    301: 2,
    205: 3,
    203: 4,
    102: 5,
    105: 6,
    206: 6,
    402: 7,
    502: 7,
    305: 8,
    504: 8
  }[r]
  return (typeof themeIdxOverride === 'number' && themeIdxOverride >= 0)
    ? (themeIdxOverride % WINDOW_SCENE_THEMES.length)
    : (typeof roomDefaultIdx === 'number' ? roomDefaultIdx : (Math.abs(r * 5) % WINDOW_SCENE_THEMES.length))
}

/**
 * Retrieve a full multi-act branching node (`root`, `warm_a`/`warm_b`, `sad_a`/`sad_b`, etc.)
 * for an illuminated `!` dormitory window.
 * @param {number} roomId
 * @param {string} [nodeId='root']
 * @param {number|null} [themeIdxOverride=null]
 */
export function getWindowStoryNode(roomId, nodeId = 'root', themeIdxOverride = null) {
  const r = Number(roomId) || 0
  const themeIdx = resolveWindowThemeIndex(r, themeIdxOverride)
  const theme = WINDOW_SCENE_THEMES[themeIdx]
  const node = (theme.nodes && theme.nodes[nodeId]) || (theme.nodes && theme.nodes.root)
  const prefix = r > 0 ? `${r} 寝室 · ` : ''
  const choices = Array.isArray(node.choices) ? node.choices : []
  const preloadUrls = [...new Set(
    choices
      .map(ch => theme.nodes && theme.nodes[ch.nextId] && theme.nodes[ch.nextId].artUrl)
      .filter(u => u && u !== (node.artUrl || theme.artUrl))
  )]
  return {
    id: node.id,
    nodeId: nodeId in (theme.nodes || {}) ? nodeId : 'root',
    isRoot: (nodeId === 'root' || !(nodeId in (theme.nodes || {}))),
    roomId: r,
    themeKey: theme.key,
    themeIdx,
    title: `${prefix}${node.subtitle}`,
    artUrl: node.artUrl || theme.artUrl,
    preloadUrls,
    artPrompt: node.artPrompt || '',
    moodTag: node.moodTag || '',
    text: node.text,
    choices,
    askMore: (choices[0] && choices[0].label) || '',
    endTag: node.endTag || ''
  }
}

/**
 * Pick a refreshable authentic Chinese dormitory slice-of-life vignette for a clicked `!` window.
 * @param {number} roomId
 * @param {number} [step=0]
 * @param {number|null} [themeIdxOverride]
 */
export function getWindowEventVignette(roomId, step = 0, themeIdxOverride = null) {
  const r = Number(roomId) || 0
  const themeIdx = resolveWindowThemeIndex(r, themeIdxOverride)
  const theme = WINDOW_SCENE_THEMES[themeIdx]
  const slice = theme.items[Math.abs(step) % theme.items.length]
  const prefix = r > 0 ? `${r} 寝室 · ` : ''
  return {
    id: slice.id,
    roomId: r,
    themeKey: theme.key,
    themeIdx,
    title: `${prefix}${slice.subtitle}`,
    artUrl: theme.artUrl,
    askMore: slice.askMore,
    text: slice.text
  }
}

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Paint shared dusty slate-indigo winter night sky, subtle moon, drifting snow & wet road backdrop. */
function paintBackdrop(g, W, H, rand, { moonX = 0.28, moonY = 0.22, horizonY = 0.72, warmLampX = 0.26, warmLampY = 0.44, showMoon = true } = {}) {
  const sky = g.createLinearGradient(0, 0, 0, H * horizonY)
  sky.addColorStop(0, '#1c2030')
  sky.addColorStop(0.55, '#2b3044')
  sky.addColorStop(1, '#3d4258')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)

  // Soft smoky watercolor cloud washes
  for (let i = 0; i < 8; i++) {
    const cx = rand() * W
    const cy = rand() * H * 0.45
    const rx = 90 + rand() * 160
    const ry = 22 + rand() * 36
    const gr = g.createRadialGradient(cx, cy, 4, cx, cy, rx)
    gr.addColorStop(0, 'rgba(130,136,164,0.12)')
    gr.addColorStop(1, 'rgba(130,136,164,0)')
    g.save()
    g.translate(cx, cy)
    g.scale(1, ry / rx)
    g.fillStyle = gr
    g.beginPath()
    g.arc(0, 0, rx, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }

  // Luminous pale winter moon
  if (showMoon) {
    const mx = W * moonX
    const my = H * moonY
    const mh = g.createRadialGradient(mx, my, 4, mx, my, 92)
    mh.addColorStop(0, 'rgba(232,236,246,0.55)')
    mh.addColorStop(0.28, 'rgba(190,200,224,0.22)')
    mh.addColorStop(1, 'rgba(140,152,188,0)')
    g.fillStyle = mh
    g.beginPath()
    g.arc(mx, my, 92, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = 'rgba(236,238,244,0.92)'
    g.beginPath()
    g.arc(mx, my, 15, 0, Math.PI * 2)
    g.fill()
  }

  // Ground snow sidewalk + damp asphalt road
  const hy = H * horizonY
  const sideGrad = g.createLinearGradient(0, hy, 0, hy + 46)
  sideGrad.addColorStop(0, '#696e84')
  sideGrad.addColorStop(1, '#585d73')
  g.fillStyle = sideGrad
  g.fillRect(0, hy, W, 46)

  const roadGrad = g.createLinearGradient(0, hy + 44, 0, H)
  roadGrad.addColorStop(0, '#454a60')
  roadGrad.addColorStop(0.5, '#3b4055')
  roadGrad.addColorStop(1, '#2c3144')
  g.fillStyle = roadGrad
  g.fillRect(0, hy + 44, W, H - hy - 44)

  // Curb ink line + dusting of snow
  g.strokeStyle = 'rgba(38,38,52,0.72)'
  g.lineWidth = 1.6
  g.beginPath()
  g.moveTo(0, hy + 44)
  g.lineTo(W, hy + 44)
  g.stroke()

  // Warm wet-road reflection column beneath streetlamp
  if (warmLampX !== null) {
    const lx = W * warmLampX
    const ly = H * warmLampY
    const pool = g.createRadialGradient(lx, hy + 26, 6, lx, hy + 36, 125)
    pool.addColorStop(0, 'rgba(255,214,142,0.44)')
    pool.addColorStop(0.5, 'rgba(242,188,112,0.16)')
    pool.addColorStop(1, 'rgba(242,188,112,0)')
    g.fillStyle = pool
    g.beginPath()
    g.ellipse(lx, hy + 34, 125, 34, 0, 0, Math.PI * 2)
    g.fill()

    // Vertical shimmering streetlamp reflection on damp road
    for (let k = 0; k < 5; k++) {
      const rw = 26 - k * 3.5
      const ry0 = hy + 46 + k * 14
      g.fillStyle = `rgba(255, 212, 138, ${0.22 - k * 0.032})`
      g.fillRect(lx - rw * 0.5 + (rand() - 0.5) * 4, ry0, rw, 11)
    }

    // Soft volumetric Tyndall light cone from streetlamp
    const cone = g.createLinearGradient(lx, ly, lx, hy + 32)
    cone.addColorStop(0, 'rgba(255,222,158,0.28)')
    cone.addColorStop(0.65, 'rgba(255,208,136,0.10)')
    cone.addColorStop(1, 'rgba(255,204,132,0)')
    g.fillStyle = cone
    g.beginPath()
    g.moveTo(lx - 8, ly + 8)
    g.lineTo(lx + 8, ly + 8)
    g.lineTo(lx + 72, hy + 34)
    g.lineTo(lx - 72, hy + 34)
    g.closePath()
    g.fill()
  }
}

/** Paint distant poster-style brick dormitory facade with warm & cool multi-pane windows. */
function paintDormBackdrop(g, x0, y0, w, h, rows, cols, litSet) {
  g.fillStyle = '#3b3e50'
  g.fillRect(x0, y0, w, h)
  g.strokeStyle = 'rgba(34,34,46,0.72)'
  g.lineWidth = 1.6
  g.strokeRect(x0, y0, w, h)

  const cellW = w / cols
  const cellH = h / rows
  for (let r = 0; r < rows; r++) {
    const by = y0 + (r + 1) * cellH - 6
    // Balcony snow ledge
    g.fillStyle = '#585c70'
    g.fillRect(x0 - 2, by, w + 4, 6)
    g.fillStyle = 'rgba(182,184,198,0.72)'
    g.fillRect(x0 - 2, by - 2, w + 4, 2.5)
    for (let c = 0; c < cols; c++) {
      const wx = x0 + c * cellW + cellW * 0.22
      const wy = y0 + r * cellH + cellH * 0.16
      const ww = cellW * 0.56
      const wh = cellH * 0.58
      const lit = litSet.has(`${r}_${c}`)
      if (lit) {
        const wg = g.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, 2, wx + ww * 0.5, wy + wh * 0.5, ww * 0.9)
        wg.addColorStop(0, '#ffe4a2')
        wg.addColorStop(0.65, '#d29f64')
        wg.addColorStop(1, '#7a5842')
        g.fillStyle = wg
        g.fillRect(wx, wy, ww, wh)
        // Soft warm spill halo
        const hl = g.createRadialGradient(wx + ww * 0.5, wy + wh * 0.5, ww * 0.3, wx + ww * 0.5, wy + wh * 0.5, ww * 1.3)
        hl.addColorStop(0, 'rgba(255,214,140,0.22)')
        hl.addColorStop(1, 'rgba(255,214,140,0)')
        g.fillStyle = hl
        g.fillRect(wx - ww * 0.6, wy - wh * 0.5, ww * 2.2, wh * 2.0)
      } else {
        g.fillStyle = '#2d374e'
        g.fillRect(wx, wy, ww, wh)
      }
      g.strokeStyle = 'rgba(34,36,48,0.84)'
      g.lineWidth = 1.4
      g.strokeRect(wx, wy, ww, wh)
      g.beginPath()
      g.moveTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.5, wy + wh)
      g.moveTo(wx, wy + wh * 0.52); g.lineTo(wx + ww, wy + wh * 0.52)
      g.stroke()
    }
  }
}

/** Paint a poster-style soft snow-capped cloud tree silhouette. */
function paintSnowTree(g, cx, baseY, s = 1.0) {
  g.fillStyle = '#474046'
  g.strokeStyle = 'rgba(36,34,44,0.82)'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(cx - 5 * s, baseY)
  g.lineTo(cx - 3.5 * s, baseY - 54 * s)
  g.lineTo(cx + 3.5 * s, baseY - 54 * s)
  g.lineTo(cx + 5 * s, baseY)
  g.closePath()
  g.fill()
  g.stroke()

  const lobes = [
    [-22, -62, 24], [22, -60, 23], [0, -72, 28],
    [-16, -86, 22], [15, -84, 21], [0, -100, 20]
  ]
  for (const [ox, oy, r] of lobes) {
    const x = cx + ox * s
    const y = baseY + oy * s
    const rad = r * s
    const lg = g.createLinearGradient(x, y - rad, x, y + rad)
    lg.addColorStop(0, '#b9becf')
    lg.addColorStop(0.45, '#727990')
    lg.addColorStop(1, '#484f65')
    g.fillStyle = lg
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = 'rgba(38,40,54,0.58)'
    g.lineWidth = 1.3
    g.stroke()
  }
}

/** Paint classic campus wrought-iron streetlamp. */
function paintStreetlamp(g, x, baseY, topY) {
  g.strokeStyle = '#2d3040'
  g.lineWidth = 4.2
  g.beginPath()
  g.moveTo(x, baseY)
  g.lineTo(x, topY + 12)
  g.stroke()
  g.fillStyle = '#2d3040'
  g.fillRect(x - 6, baseY - 12, 12, 12)
  // Warm glass lantern housing
  const glow = g.createRadialGradient(x, topY + 5, 2, x, topY + 5, 36)
  glow.addColorStop(0, 'rgba(255,238,186,0.92)')
  glow.addColorStop(0.35, 'rgba(255,204,126,0.34)')
  glow.addColorStop(1, 'rgba(255,196,118,0)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(x, topY + 5, 36, 0, Math.PI * 2)
  g.fill()

  g.fillStyle = '#ffe6a8'
  g.strokeStyle = '#2a2c3c'
  g.lineWidth = 1.5
  g.beginPath()
  g.moveTo(x - 7, topY)
  g.lineTo(x + 7, topY)
  g.lineTo(x + 5, topY + 13)
  g.lineTo(x - 5, topY + 13)
  g.closePath()
  g.fill()
  g.stroke()
  // Snow-dusted roof cap
  g.fillStyle = '#313446'
  g.beginPath()
  g.moveTo(x - 11, topY)
  g.lineTo(x, topY - 9)
  g.lineTo(x + 11, topY)
  g.closePath()
  g.fill()
  g.fillStyle = 'rgba(204,208,220,0.82)'
  g.beginPath()
  g.moveTo(x - 8, topY - 2)
  g.lineTo(x, topY - 9)
  g.lineTo(x + 8, topY - 2)
  g.closePath()
  g.fill()
}

/** Paint delicate falling snow motes & subtle watercolor paper grain overlay. */
function finishWatercolorPolish(g, W, H, rand, count = 95) {
  for (let i = 0; i < count; i++) {
    const sx = rand() * W
    const sy = rand() * H
    const r = rand() < 0.72 ? (0.8 + rand() * 1.2) : (2.0 + rand() * 1.8)
    const a = 0.25 + rand() * 0.55
    g.fillStyle = `rgba(232,235,244,${a.toFixed(2)})`
    g.beginPath()
    g.arc(sx, sy, r, 0, Math.PI * 2)
    g.fill()
  }
  // Subtle dreamy film vignette
  const vig = g.createRadialGradient(W * 0.5, H * 0.48, W * 0.28, W * 0.5, H * 0.5, W * 0.68)
  vig.addColorStop(0, 'rgba(18,22,36,0)')
  vig.addColorStop(1, 'rgba(12,15,26,0.42)')
  g.fillStyle = vig
  g.fillRect(0, 0, W, H)
}

/** Draw an understated hand-inked anime winter student figure in light-wash style (no over-detailed face). */
function paintAnimeStudent(g, x, footY, opts) {
  const {
    coat = '#46546e', scarf = '#b8bcc8', pants = '#2a2e3e', hair = '#262430',
    female = false, hat = false, prop = 'folder', scale = 1.0, facing = 1
  } = opts
  g.save()
  g.translate(x, footY)
  g.scale(scale * facing, scale)

  // Soft ground shadow
  g.fillStyle = 'rgba(18,20,34,0.45)'
  g.beginPath()
  g.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2)
  g.fill()

  const ink = '#242330'
  g.strokeStyle = ink
  g.lineWidth = 1.8
  g.lineJoin = 'round'
  g.lineCap = 'round'

  // Legs & winter boots
  g.fillStyle = pants
  g.fillRect(-10, -48, 8, 42)
  g.fillRect(2, -48, 8, 42)
  g.strokeRect(-10, -48, 8, 42)
  g.strokeRect(2, -48, 8, 42)
  g.fillStyle = '#332b2d'
  g.beginPath()
  g.roundRect(-12, -12, 13, 12, 3)
  g.roundRect(1, -12, 14, 12, 3)
  g.fill()
  g.stroke()

  // Pleated winter skirt for female students
  if (female) {
    g.fillStyle = '#474c60'
    g.beginPath()
    g.moveTo(-14, -56)
    g.lineTo(14, -56)
    g.lineTo(19, -30)
    g.lineTo(-19, -30)
    g.closePath()
    g.fill()
    g.stroke()
  }

  // Winter overcoat
  g.fillStyle = coat
  g.beginPath()
  g.moveTo(-16, -104)
  g.quadraticCurveTo(0, -109, 16, -104)
  g.lineTo(20, female ? -44 : -42)
  g.lineTo(-20, female ? -44 : -42)
  g.closePath()
  g.fill()
  g.stroke()

  // Coat lapel & subtle vertical seam
  g.beginPath()
  g.moveTo(0, -94)
  g.lineTo(0, -44)
  g.stroke()

  // Backpack or slung portfolio
  if (prop === 'folder') {
    // White lab binder hugged to chest
    g.fillStyle = '#d8dce6'
    g.beginPath()
    g.roundRect(4, -92, 18, 25, 2)
    g.fill()
    g.stroke()
  } else if (prop === 'milktea') {
    // Warm milk-tea cup held in both hands with soft steam wisps
    g.fillStyle = '#ebd4b4'
    g.beginPath()
    g.moveTo(8, -82); g.lineTo(19, -82); g.lineTo(17, -68); g.lineTo(10, -68)
    g.closePath()
    g.fill()
    g.stroke()
    g.strokeStyle = 'rgba(235,238,248,0.55)'
    g.lineWidth = 1.4
    g.beginPath()
    g.moveTo(13, -86); g.quadraticCurveTo(10, -94, 15, -100)
    g.moveTo(17, -87); g.quadraticCurveTo(20, -95, 16, -102)
    g.stroke()
    g.strokeStyle = ink; g.lineWidth = 1.8
  } else if (prop === 'phone') {
    // Soft glowing phone screen lighting face subtly
    const ph = g.createRadialGradient(18, -86, 2, 18, -86, 28)
    ph.addColorStop(0, 'rgba(180,214,255,0.45)')
    ph.addColorStop(1, 'rgba(140,180,255,0)')
    g.fillStyle = ph
    g.beginPath()
    g.arc(18, -86, 28, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = '#cfe4ff'
    g.fillRect(15, -90, 6, 10)
    g.strokeRect(15, -90, 6, 10)
  } else if (prop === 'sketchbook') {
    // Wooden art portfolio board tucked under arm
    g.fillStyle = '#9e7d62'
    g.beginPath()
    g.roundRect(-24, -94, 24, 34, 2)
    g.fill()
    g.stroke()
    g.fillStyle = '#e5ded2'
    g.fillRect(-20, -90, 16, 26)
  }

  // Cozy knitted scarf wrapped around neck + swaying tail
  g.fillStyle = scarf
  g.beginPath()
  g.roundRect(-14, -110, 28, 14, 6)
  g.fill()
  g.stroke()
  g.beginPath()
  g.moveTo(-6, -98); g.quadraticCurveTo(-12, -80, -16, -68)
  g.lineTo(-6, -66); g.quadraticCurveTo(-1, -78, 3, -96)
  g.closePath()
  g.fill()
  g.stroke()

  // Head + understated anime hair & soft profile
  g.fillStyle = '#ead9cd'
  g.beginPath()
  g.arc(1, -124, 13.5, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Minimal serene closed/soft gaze eye hint (intentionally poetic, not over-detailed)
  g.strokeStyle = '#332f3d'
  g.lineWidth = 1.4
  g.beginPath()
  g.moveTo(4, -124); g.quadraticCurveTo(7.5, -122.5, 10, -124)
  g.stroke()

  // Hair silhouette
  g.fillStyle = hair
  g.strokeStyle = ink
  g.lineWidth = 1.6
  if (female) {
    g.beginPath()
    g.arc(0, -126, 14.8, Math.PI * 0.92, Math.PI * 2.15)
    g.lineTo(10, -112)
    g.quadraticCurveTo(-2, -120, -8, -112)
    g.lineTo(-14, -92)
    g.quadraticCurveTo(-18, -108, -14.5, -125)
    g.closePath()
    g.fill()
    g.stroke()
  } else {
    g.beginPath()
    g.arc(0, -127, 14.8, Math.PI * 0.88, Math.PI * 2.12)
    g.lineTo(13, -121); g.lineTo(6, -123); g.lineTo(1, -119); g.lineTo(-5, -123); g.lineTo(-13, -118)
    g.closePath()
    g.fill()
    g.stroke()
  }

  if (hat) {
    g.fillStyle = '#6c7a94'
    g.beginPath()
    g.arc(0, -132, 14.5, Math.PI, Math.PI * 2)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#8b99b2'
    g.beginPath()
    g.arc(0, -147, 4, 0, Math.PI * 2)
    g.fill()
    g.stroke()
  }

  // Winter breath vapor puff
  const br = g.createRadialGradient(22, -121, 1, 26, -124, 16)
  br.addColorStop(0, 'rgba(232,238,248,0.42)')
  br.addColorStop(1, 'rgba(232,238,248,0)')
  g.fillStyle = br
  g.beginPath()
  g.arc(24, -123, 16, 0, Math.PI * 2)
  g.fill()

  g.restore()
}

/** Paint a cozy hand-inked winter campus cat matching the dusty light-wash style. */
function paintAnimeCat(g, x, footY, kind, scale = 1.0) {
  g.save()
  g.translate(x, footY)
  g.scale(scale, scale)

  g.fillStyle = 'rgba(18,20,34,0.42)'
  g.beginPath()
  g.ellipse(0, 2, 28, 8, 0, 0, Math.PI * 2)
  g.fill()

  const ink = '#282634'
  g.strokeStyle = ink
  g.lineWidth = 2.0
  g.lineJoin = 'round'
  g.lineCap = 'round'

  const baseCol = kind === 'marmalade' ? '#d99a5c' : kind === 'sooty' ? '#323442' : '#ebe4d8'
  const patchA = kind === 'marmalade' ? '#b86c34' : kind === 'sooty' ? '#252734' : '#d68244'
  const patchB = kind === 'marmalade' ? '#f4e6d2' : kind === 'sooty' ? '#e6e4ec' : '#3d3944'

  // Curled fluffy tail
  g.strokeStyle = kind === 'mochi' ? '#3d3944' : baseCol
  g.lineWidth = 8.5
  g.beginPath()
  g.moveTo(16, -8)
  g.quadraticCurveTo(40, -10, 34, -34)
  g.stroke()
  g.strokeStyle = ink
  g.lineWidth = 1.8
  g.beginPath()
  g.moveTo(18, -12)
  g.quadraticCurveTo(44, -14, 38, -36)
  g.stroke()

  // Plump seated body
  g.fillStyle = baseCol
  g.beginPath()
  g.ellipse(0, -24, 23, 25, 0, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Markings
  if (kind === 'mochi') {
    g.fillStyle = patchA
    g.beginPath(); g.arc(-11, -28, 11, 0, Math.PI * 2); g.fill()
    g.fillStyle = patchB
    g.beginPath(); g.arc(11, -22, 10, 0, Math.PI * 2); g.fill()
  } else if (kind === 'marmalade') {
    g.fillStyle = patchB
    g.beginPath(); g.ellipse(0, -18, 12, 14, 0, 0, Math.PI * 2); g.fill()
  } else if (kind === 'sooty') {
    g.fillStyle = patchB
    g.beginPath(); g.ellipse(-9, -3, 6, 4.5, 0, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.ellipse(9, -3, 6, 4.5, 0, 0, Math.PI * 2); g.fill()
  }

  // Scarf / collar ribbon
  g.fillStyle = kind === 'mochi' ? '#b85058' : kind === 'marmalade' ? '#5886aa' : '#d6a456'
  g.beginPath()
  g.roundRect(-14, -44, 28, 7, 3)
  g.fill()
  g.stroke()
  g.fillStyle = '#f2cc6e'
  g.beginPath(); g.arc(0, -37, 3.6, 0, Math.PI * 2); g.fill(); g.stroke()

  // Round head + pointed ears
  g.fillStyle = baseCol
  g.beginPath()
  g.arc(0, -56, 17, 0, Math.PI * 2)
  g.fill()
  g.stroke()

  // Ears
  g.beginPath()
  g.moveTo(-14, -64); g.lineTo(-17, -81); g.lineTo(-4, -71); g.closePath()
  g.moveTo(14, -64); g.lineTo(17, -81); g.lineTo(4, -71); g.closePath()
  g.fillStyle = kind === 'mochi' ? patchA : baseCol
  g.fill()
  g.stroke()

  // Cozy closed / glowing eyes
  if (kind === 'sooty') {
    g.fillStyle = '#c8e69a'
    g.beginPath(); g.arc(-6, -57, 2.8, 0, Math.PI * 2); g.arc(6, -57, 2.8, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#181a24'
    g.beginPath(); g.arc(-6, -57, 1.3, 0, Math.PI * 2); g.arc(6, -57, 1.3, 0, Math.PI * 2); g.fill()
  } else {
    g.strokeStyle = '#302a36'
    g.lineWidth = 1.8
    g.beginPath()
    g.arc(-6, -56, 3.5, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
    g.beginPath()
    g.arc(6, -56, 3.5, Math.PI * 1.1, Math.PI * 1.9)
    g.stroke()
  }
  // Tiny pink nose + whisker hints
  g.fillStyle = '#df989e'
  g.beginPath(); g.arc(0, -52, 2.0, 0, Math.PI * 2); g.fill()

  g.restore()
}

/**
 * Render (and cache) a cohesive 720x440 poster-style light-wash winter campus vignette data URL
 * for any strolling NPC (`lab_researcher`, `grad_jobhunter`, `yanzi_walker`, `sketch_senior`)
 * or campus cat (`mochi`, `marmalade`, `sooty`).
 * @param {string} id
 * @returns {string}
 */
export function getCampusVignetteDataUrl(id) {
  if (STATIC_VIGNETTE_URLS[id]) return STATIC_VIGNETTE_URLS[id]
  if (VIGNETTE_CACHE.has(id)) return VIGNETTE_CACHE.get(id)
  if (typeof document === 'undefined') return ''

  const W = 720
  const H = 440
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) return ''

  const seeds = {
    lab_researcher: 101,
    grad_jobhunter: 202,
    yanzi_walker: 303,
    sketch_senior: 404,
    mochi: 505,
    marmalade: 606,
    sooty: 707
  }
  const rand = mulberry32(seeds[id] || 909)

  if (id === 'lab_researcher') {
    paintBackdrop(g, W, H, rand, { moonX: 0.24, moonY: 0.20, warmLampX: 0.34, warmLampY: 0.38 })
    paintDormBackdrop(g, 335, 36, 395, 286, 3, 4, new Set(['0_1', '1_2', '2_0', '2_3']))
    paintSnowTree(g, 148, H * 0.72, 1.05)
    paintStreetlamp(g, W * 0.34, H * 0.74, H * 0.38)
    paintAnimeStudent(g, W * 0.48, H * 0.78, { coat: '#3c4a64', scarf: '#a4b2c4', prop: 'folder', scale: 1.08, facing: 1 })
    finishWatercolorPolish(g, W, H, rand, 105)
  } else if (id === 'grad_jobhunter') {
    paintBackdrop(g, W, H, rand, { moonX: 0.76, moonY: 0.20, warmLampX: 0.66, warmLampY: 0.39 })
    paintDormBackdrop(g, -10, 38, 390, 284, 3, 4, new Set(['0_2', '1_1', '2_2', '2_3']))
    // Glowing dorm glass portico softly visible on left
    const dg = g.createLinearGradient(120, 240, 120, 320)
    dg.addColorStop(0, '#ffe3a4'); dg.addColorStop(1, '#d69d5c')
    g.fillStyle = dg; g.fillRect(118, 244, 112, 74)
    g.strokeStyle = '#2d2e3d'; g.lineWidth = 1.8; g.strokeRect(118, 244, 112, 74)
    paintSnowTree(g, 565, H * 0.72, 1.02)
    paintStreetlamp(g, W * 0.66, H * 0.74, H * 0.39)
    paintAnimeStudent(g, W * 0.52, H * 0.78, { coat: '#9c7c66', scarf: '#a4565a', female: true, prop: 'milktea', scale: 1.04, facing: -1 })
    finishWatercolorPolish(g, W, H, rand, 100)
  } else if (id === 'yanzi_walker') {
    paintBackdrop(g, W, H, rand, { moonX: 0.68, moonY: 0.22, warmLampX: 0.28, warmLampY: 0.40 })
    // Red-brick campus clocktower on left
    g.fillStyle = '#5a3d42'
    g.fillRect(82, 74, 112, 244)
    g.strokeStyle = '#2a2836'; g.lineWidth = 1.8; g.strokeRect(82, 74, 112, 244)
    g.fillStyle = '#474f66'
    g.beginPath(); g.moveTo(74, 74); g.lineTo(138, 18); g.lineTo(202, 74); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = '#e8e6e2'
    g.beginPath(); g.arc(138, 118, 20, 0, Math.PI * 2); g.fill(); g.stroke()
    g.strokeStyle = '#2a2a36'; g.beginPath(); g.moveTo(138, 118); g.lineTo(138, 105); g.moveTo(138, 118); g.lineTo(148, 122); g.stroke()
    paintSnowTree(g, 540, H * 0.72, 1.12)
    paintSnowTree(g, 625, H * 0.72, 0.88)
    paintStreetlamp(g, W * 0.28, H * 0.74, H * 0.40)
    paintAnimeStudent(g, W * 0.46, H * 0.78, { coat: '#4b5a74', scarf: '#cfa766', hat: true, prop: 'phone', scale: 1.06, facing: 1 })
    finishWatercolorPolish(g, W, H, rand, 110)
  } else if (id === 'sketch_senior') {
    paintBackdrop(g, W, H, rand, { moonX: 0.22, moonY: 0.20, warmLampX: 0.70, warmLampY: 0.40 })
    paintDormBackdrop(g, 370, 56, 360, 264, 3, 4, new Set(['0_0', '1_2', '2_1']))
    // Hexagonal snow-topped gazebo on left
    g.fillStyle = '#4f556b'; g.strokeStyle = '#282a38'; g.lineWidth = 1.6
    g.beginPath(); g.moveTo(64, 210); g.lineTo(148, 168); g.lineTo(232, 210); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = 'rgba(202,206,218,0.82)'
    g.beginPath(); g.moveTo(74, 206); g.lineTo(148, 168); g.lineTo(222, 206); g.closePath(); g.fill()
    g.strokeStyle = '#483b3c'; g.lineWidth = 4
    g.beginPath(); g.moveTo(86, 210); g.lineTo(86, 316); g.moveTo(210, 210); g.lineTo(210, 316); g.stroke()
    paintSnowTree(g, 290, H * 0.72, 0.96)
    paintStreetlamp(g, W * 0.70, H * 0.74, H * 0.40)
    paintAnimeStudent(g, W * 0.56, H * 0.78, { coat: '#63718e', scarf: '#cc8278', female: true, prop: 'sketchbook', scale: 1.05, facing: -1 })
    finishWatercolorPolish(g, W, H, rand, 100)
  } else if (id === 'mochi') {
    paintBackdrop(g, W, H, rand, { moonX: 0.20, moonY: 0.20, horizonY: 0.74, warmLampX: 0.50, warmLampY: 0.44, showMoon: false })
    paintDormBackdrop(g, 0, -20, W, 346, 3, 5, new Set(['1_1', '1_3', '2_2']))
    // Warm glowing glass entrance doors framing Mochi on the snowy front steps!
    const dg = g.createLinearGradient(255, 178, 255, 326)
    dg.addColorStop(0, '#ffeaad'); dg.addColorStop(0.65, '#e8b36d'); dg.addColorStop(1, '#c4864b')
    g.fillStyle = dg; g.fillRect(255, 178, 210, 148)
    g.strokeStyle = '#2d2d3e'; g.lineWidth = 2.2; g.strokeRect(255, 178, 210, 148)
    g.beginPath(); g.moveTo(360, 178); g.lineTo(360, 326); g.moveTo(255, 252); g.lineTo(465, 252); g.stroke()
    // Snow-topped entrance portico roof
    g.fillStyle = '#4c5166'; g.fillRect(236, 166, 248, 14); g.strokeRect(236, 166, 248, 14)
    g.fillStyle = 'rgba(202,206,218,0.88)'; g.fillRect(236, 160, 248, 7)
    paintAnimeCat(g, W * 0.50, H * 0.80, 'mochi', 1.32)
    finishWatercolorPolish(g, W, H, rand, 85)
  } else if (id === 'marmalade') {
    // Rooftop stargazing orange cat watching the glowing winter full moon!
    paintBackdrop(g, W, H, rand, { moonX: 0.34, moonY: 0.26, horizonY: 0.78, warmLampX: null, showMoon: true })
    // Distant silhouetted winter hills & twinkling campus windows far below
    g.fillStyle = '#23283c'
    g.beginPath(); g.moveTo(0, 315); g.quadraticCurveTo(180, 250, 390, 295); g.quadraticCurveTo(560, 255, W, 305); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill()
    // Snow-blanketed rooftop parapet ledge
    g.fillStyle = '#474c62'; g.fillRect(0, 336, W, 110)
    g.fillStyle = '#cfd4e4'; g.fillRect(0, 326, W, 12)
    g.strokeStyle = '#282a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 338); g.lineTo(W, 338); g.stroke()
    // Cozy rooftop umbrella silhouette on right
    g.strokeStyle = '#333446'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(575, 328); g.lineTo(575, 198); g.stroke()
    g.fillStyle = '#7e6268'; g.beginPath(); g.moveTo(492, 224); g.lineTo(575, 192); g.lineTo(658, 224); g.closePath(); g.fill(); g.stroke()
    g.fillStyle = 'rgba(206,210,222,0.75)'; g.beginPath(); g.moveTo(506, 218); g.lineTo(575, 192); g.lineTo(644, 218); g.closePath(); g.fill()
    paintAnimeCat(g, W * 0.44, 330, 'marmalade', 1.38)
    finishWatercolorPolish(g, W, H, rand, 120)
  } else {
    // Sooty black cat resting on the moonlit arched wooden bridge beside warm bridge lantern!
    paintBackdrop(g, W, H, rand, { moonX: 0.72, moonY: 0.22, horizonY: 0.68, warmLampX: 0.30, warmLampY: 0.48 })
    // Shimmering pond water beneath bridge
    const pw = g.createLinearGradient(0, 290, 0, H)
    pw.addColorStop(0, '#2a364e'); pw.addColorStop(1, '#1d263a')
    g.fillStyle = pw; g.fillRect(0, 290, W, H - 290)
    paintSnowTree(g, 560, 296, 1.05)
    // Arched wooden campus bridge railings
    g.strokeStyle = '#3d3338'; g.lineWidth = 6
    g.beginPath(); g.moveTo(40, 354); g.quadraticCurveTo(360, 272, 680, 354); g.stroke()
    g.fillStyle = '#574644'; g.fillRect(0, 330, W, 38)
    g.fillStyle = 'rgba(204,208,220,0.78)'; g.fillRect(0, 325, W, 6)
    paintStreetlamp(g, W * 0.30, 332, H * 0.48)
    paintAnimeCat(g, W * 0.50, 330, 'sooty', 1.32)
    finishWatercolorPolish(g, W, H, rand, 95)
  }

  const url = canvas.toDataURL('image/webp', 0.90)
  VIGNETTE_CACHE.set(id, url)
  return url
}
