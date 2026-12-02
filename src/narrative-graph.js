// 17号宿舍楼群像剧本图谱（offline narrative graph）.
//
// Everything in this file is deterministic and dependency-free so it can act as
// the always-available fallback for all four AI agents. When the network or the
// upstream model fails, the game still gets a complete, hand-written three-night
// story with real branching and six endings.
//
// Six residents carry a three-night state machine:
//   nights[0]                         -> first meeting, 2 choices
//   nights[1].variants[A|B]           -> night 2, keyed by the night-1 choice
//   nights[2].variants[A|B]           -> night 3, keyed by the night-2 choice
// The 18 non-core windows draw from a pool of campus slices.

import {
  CORE_RESIDENT_ROOMS,
  DEFAULT_COMMISSIONS,
  ENDING_BY_ID,
  ENDINGS,
  INDEX_TO_ROOM,
  MOOD_TOKENS,
  endingMeta,
  moodToken,
  roomIdForIndex
} from '../shared/constants.js'
import { getMainStoryArtForRoom } from './campus-vignettes.js'

/** @typedef {{ id: 'A'|'B', label: string, outcome: string }} Choice */
/** @typedef {{ text: string, choices: Choice[] }} StoryNode */
/** @typedef {{ variants: Record<'A'|'B', StoryNode> }} BranchNode */

/**
 * @typedef {{
 *   roomId: number,
 *   name: string,
 *   role: string,
 *   resident: string,
 *   icon: string,
 *   item: string,
 *   items: string[],
 *   silhouette: string,
 *   bond: string,
 *   nights: [StoryNode, BranchNode, BranchNode]
 * }} Resident
 */

/** @type {Resident[]} */
export const RESIDENTS = [
  {
    roomId: 102,
    name: '林晚晴',
    role: '宿管界吃瓜总署 · 晴姨',
    resident: '林晚晴（晴姨）· 102室',
    icon: '☕',
    item: '黄铜钥匙',
    items: ['黄铜钥匙', '保温茶缸'],
    silhouette: 'duty',
    bond: '锁着周副校粉睡衣取外卖黑历史的抽屉',
    nights: [
      {
        text: '刚过十一点，全楼电表箱突然开始蹦迪！晴姨一把按住抽屉里藏着的那张「周砚辞副校长上个月穿粉色卡通睡衣取错女生楼外卖」监控截图，压低嗓门冲你使眼色：「老周带队上楼查违禁小锅了，快替晴姨把楼道灯稳住！」',
        choices: [
          { id: 'A', label: '替晴姨按住抽屉，假装抄电表', outcome: '周副校刚探头就被林晚晴一句“您那份烤冷面外卖袋子还搁我这儿呢”噎得原地立正，连查房本都拿反了。' },
          { id: 'B', label: '直接拉亮门廊大灯给楼上通风报信', outcome: '橙黄大灯猛地一闪，楼上瞬间响起齐刷刷藏电锅、拖鞋乱飞的动静，三秒钟全楼安静得像在考四六级！' }
        ]
      },
      {
        variants: {
          A: {
            text: '整栋楼突然限电黑三分钟！应急灯一亮，晴姨居然从茶缸底摸出一张发黄的校史剪报递给你：「嘘！周砚辞当年大四住 304 时，半夜偷煮泡面烧黑过整面墙，还给暗恋学姐写两万字检讨——结果寄错了宿舍号！」',
            choices: [
              { id: 'A', label: '悄悄拍下剪报当“谈判筹码”', outcome: '刚咔嚓一声，周副校阴恻恻的声音从门缝飘进来：「林姐，咱俩私下商量下，明天换表能不能先别提我大四的事？」' },
              { id: 'B', label: '给周副校递块擦手湿巾留点体面', outcome: '周砚辞接过湿巾差点老泪纵横，小声嘀咕：「其实我今晚就是来找当年藏在 406 空调机里的绝版球星卡……」' }
            ]
          },
          B: {
            text: '周副校在门口抓包失败，气鼓鼓要查 102 监控回放，结果点开屏幕第一帧居然是老陆用火腿肠把一只肥橘猫从门缝里骗出来的画面——周砚辞盯着猫脖子上的铭牌脸色骤变：「那不是我走丢三年的招财吗？！」',
            choices: [
              { id: 'A', label: '告诉他猫现在天天在 304 蹭贵猫条', outcome: '刚才还板着脸抓违纪的周副校瞬间破功，拎着两根火腿肠就往三楼冲，把查寝夹板直接扔值班台上了！' },
              { id: 'B', label: '替橘猫打掩护说它是本楼编外保安', outcome: '晴姨憋着笑补刀：「人家猫现在管着整栋楼的老鼠，校长您想领走得先交三年伙食费！」' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '明早六点全楼就要换装智能限电表了！晴姨在值班台摆出一大盒暖宝宝贴，周砚辞竟然主动帮陆师傅递起了扳手：「行了行了，今晚算本副校长老花眼，全楼亮满一次再关灯睡觉！」',
            choices: [
              { id: 'A', label: '喊全楼下楼领暖贴顺便合影留念', outcome: '六层楼探出几十个脑袋齐喊「谢谢晴姨周副校」，老周嘴角压都压不住，还偷偷比了个剪刀手。' },
              { id: 'B', label: '把 102 门灯调成最暖档当压轴', outcome: '老电表完成最后一次站岗，林晚晴笑呵呵扣上茶缸盖：「这帮小兔崽子，没一个省心的，但少了还真不习惯。」' }
            ]
          },
          B: {
            text: '临近零点，晴姨正式把那张粉睡衣社死截图撕掉扔进碎纸机，周砚辞感动得差点敬礼——下一秒晴姨笑眯眯补充：「没事，云盘里老陆还存了高清 4K 版呢，明年您接着对学生客气点哈！」',
            choices: [
              { id: 'A', label: '竖起大拇指敬晴姨是宿管界战神', outcome: '全楼走廊响起一片憋笑声，连原本紧张兮兮的熄灯倒计时都变成了大型欢乐茶话会。' },
              { id: 'B', label: '替晴姨关掉大灯只留一盏暖台灯', outcome: '她终于舒舒服服靠回藤椅，收音机里放着老歌，一楼值班室成了今晚全校最安稳的港湾。' }
            ]
          }
        }
      }
    ]
  },
  {
    roomId: 203,
    name: '姜晚棠',
    role: '元气毕设画手 · 棠棠',
    resident: '姜晚棠（棠棠）· 203室',
    icon: '🪴',
    item: '手绘速写本',
    items: ['手绘速写本', '窗台绿萝'],
    silhouette: 'easel',
    bond: '把甲方头像P成财神爷供在绿萝前的画板',
    nights: [
      {
        text: '姜晚棠改完第 18 版毕设已经神志不清，把导师和甲方的微信头像 P 成财神爷贴在绿萝上拜了三拜——结果手机叮咚一响，前男友突然发来一句深情「我在楼下等你」，三秒后撤回并补了句：「发错群了，我是问拼车拼满没」。',
        choices: [
          { id: 'A', label: '点亮窗灯帮棠棠把前任拉黑顺便画个大猪头', outcome: '她“噗嗤”笑出声，一口气把前任画成了被橘猫踩脸的漫画主角，发朋友圈十分钟收获 68 个赞！' },
          { id: 'B', label: '拉亮三楼暖光帮她看清草稿线', outcome: '她盯着画板上被照亮的宿舍夜景突然来了灵感：「不画甲方那破 logo 了，本小姐毕设就画这栋沙雕宿舍楼！」' }
        ]
      },
      {
        variants: {
          A: {
            text: '停电三分钟那会儿姜晚棠忘了按 Ctrl+S，差点原地表演一个托马斯回旋嚎啕大哭！结果应急灯一闪，数位屏居然自动云同步保住了全稿——不仅如此，她刚画的「周副校追猫漫画」还被楼上江屿白广播当场夸成了年度神作！',
            choices: [
              { id: 'A', label: '鼓动她把这栋楼全员都画成连载四格', outcome: '301 程燃四兄弟立刻趴窗口喊「把我画帅点别画我光膀子吃火锅」，整面东墙瞬间变成大型约稿现场！' },
              { id: 'B', label: '给她点一盏护眼暖光先存十遍档', outcome: '她颤抖着连按十下保存键，顺手把绿萝浇了个透，长叹一口气：「今晚终于不用梦里改配色了！」' }
            ]
          },
          B: {
            text: '前男友不死心又托隔壁班同学送来一杯去冰无糖柠檬水，结果棠棠刚推开窗准备硬气拒绝，手一滑杯子稳稳扣在了路过偷看八卦的 406 陆星野脑袋上——楼下瞬间爆发出猪叫般的笑声。',
            choices: [
              { id: 'A', label: '赶紧拉亮走廊灯给陆星野递纸巾救场', outcome: '陆星野顶着两片柠檬淡定抬头：「不碍事，正好帮我醒脑看流星！」两人对视三秒居然莫名聊起了漫画与动画分镜。' },
              { id: 'B', label: '替她把速写本摊窗台装作“刚在专心创作”', outcome: '尴尬一秒化解，她反手把“柠檬顶头名场面”画进速写本，笑得眼泪都飙出来了。' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '换表前最后一晚，姜晚棠把画完的《17号楼深夜整活众生相》大幅长卷直接贴满 203 玻璃！里面有偷煮螺蛳粉的程燃四兄弟、追猫的周砚辞和嗑瓜子的晴姨，路过的人全举着手机在楼下排队打卡。',
            choices: [
              { id: 'A', label: '一笔连亮整面窗墙给她的画作打舞台光', outcome: '整栋楼瞬间化身巨型夜光画展，连周副校路过都忍俊不禁，掏手机悄悄拍了张照片当屏保！' },
              { id: 'B', label: '让她在画角把今晚一起巡楼的你也画进去', outcome: '画布右下角多了个提着小灯笼的剪影，旁边歪歪扭扭写着：「本楼首席不断电大恩人」。' }
            ]
          },
          B: {
            text: '导师终于在十一点五十分回了两个字「过稿」，姜晚棠直接原地起跳差点把床板踩塌！她把财神爷打印纸折成纸飞机丢出窗外，打算今晚破天荒十二点前躺平睡觉。',
            choices: [
              { id: 'A', label: '替她把台灯调暗祝贺毕设解放', outcome: '绿萝叶子在柔和月光下晃了晃，她钻进被窝发了条动态：「再见熬夜，明天睡到自然醒！」' },
              { id: 'B', label: '留一缕暖窗光陪她刷完最后两条评论', outcome: '全班都在评论区刷“沾沾喜气”，她笑着熄了屏幕，终于安稳闭上了眼。' }
            ]
          }
        }
      }
    ]
  },
  {
    roomId: 205,
    name: '江屿白',
    role: '子夜电台主播 · 阿白',
    resident: '江屿白（阿白）· 205室',
    icon: '🎧',
    item: '复古耳麦',
    items: ['复古耳麦', '折纸船'],
    silhouette: 'mic',
    bond: '忘关公放引爆全楼吃瓜的 88.4MHz 话筒',
    nights: [
      {
        text: '江屿白本想录一期清冷深情的毕业夜话，结果忘关走廊公放开关！全楼喇叭里清清楚楚传出隔壁男生打电话求前任复合却不小心拨成辅导员手机、还深情喊了三声“宝贝我错了”的世纪社死现场！',
        choices: [
          { id: 'A', label: '赶紧切进钢琴曲替那位仁兄打圆场', outcome: '抒情钢琴声一盖上去，阿白灵机一动接话：「以上是话剧社配音彩排！」全楼瞬间笑疯，差点救回一条社死命。' },
          { id: 'B', label: '先亮窗提醒江屿白：公放红灯还亮着呢！', outcome: '江屿白低头看了一眼红灯原地石化，手忙脚乱扑上去拍麦时一屁股坐断了塑料凳，又给全楼贡献了一个新音效。' }
        ]
      },
      {
        variants: {
          A: {
            text: '限电三分钟里全楼伸手不见五指，唯有江屿白用干电池撑着的电台还活着！结果不知谁把一盘陈年磁带错塞进卡座——喇叭里突然飘出周砚辞年轻时五音不全唱情歌、唱破音还骂自己嗓子哑的珍贵原声！',
            choices: [
              { id: 'A', label: '把音量拉满让全校一起鉴赏副校长天籁', outcome: '整栋楼瞬间爆发出山呼海啸的掌声，楼下周副校捂着脸冲刺百米跑回值班室，创下十年来最快查房纪录！' },
              { id: 'B', label: '火速切回温柔晚安纯音乐保住校长尊严', outcome: '虽然晚了三秒钟全楼已经听清了，但老周还是感激地朝 205 挥了挥手电筒，决定今晚暂缓没收他的大喇叭。' }
            ]
          },
          B: {
            text: '热线电话被打爆了！301 程燃四兄弟连麦哭诉自己被微辣火鸡面辣到怀疑人生、406 陆星野现场直播对面楼外卖小哥骑车漂移，原本感伤的毕业电台彻底演变成了《17号楼午夜脱口秀》。',
            choices: [
              { id: 'A', label: '帮阿白连起跨楼星轨扩大电波信号', outcome: '连对面女生楼都打开手电筒跟着打节拍，江屿白眼眶一热：「本来怕毕业没人记得我，现在全校都忘不掉我了！」' },
              { id: 'B', label: '提醒他留点嗓子明晚还要播大结局', outcome: '他咕咚喝完半瓶润喉糖水，朝窗外比了个 OK 手势，把下一首曲子切成了轻柔的晚安旋律。' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '毕业前最后一期子夜广播！全楼住户提前把所有想吐槽又没敢说的心里话写成纸条塞进 205 门缝：有向暗恋对象表白的、有祝晴姨涨工资的、还有集体请求周副校明天换表手下留情的！',
            choices: [
              { id: 'A', label: '把所有窗灯连成音响矩阵一起大合唱', outcome: '整栋楼跟着电波一起哼起跑调但超响亮的毕业歌，楼下晴姨和老陆笑得合不拢嘴，这晚永远载入楼史。' },
              { id: 'B', label: '让江屿白念完最后一张写给全楼的晚安签', outcome: '电台里轻轻响起一句「不管明天电表限不限流，祝各位今夜吃饱睡香」，全楼窗户齐刷刷温柔眨了两下。' }
            ]
          },
          B: {
            text: '阿白终于学会在闭台前先检查三遍公放按钮。临拔掉旧耳麦前，辅导员居然破天荒发来一条微信：「昨晚那声宝贝我记账上了，不过节目挺热闹，毕业快乐！」',
            choices: [
              { id: 'A', label: '哈哈大笑替他点亮最后一盏庆功灯', outcome: '江屿白把聊天记录截图设为壁纸，心满意足地拉上窗帘准备睡个踏实觉。' },
              { id: 'B', label: '按下停录键留一份安静给今夜', outcome: '红灯熄灭，走廊恢复安静，耳机挂回桌角，四年大学夜话画上了最搞笑也最圆满的句号。' }
            ]
          }
        }
      }
    ]
  },
  {
    roomId: 301,
    name: '程燃',
    role: '深夜热锅重案组 · 燃哥',
    resident: '程燃与室友 · 301室',
    icon: '🍢',
    item: '热腾腾鱼丸',
    items: ['热腾腾鱼丸', '白球鞋'],
    silhouette: 'hotpot',
    bond: '差点把整栋楼熏跳闸的绝版螺蛳粉小电锅',
    nights: [
      {
        text: '301 程燃带头趁换表前倒数三天偷开小电锅煮加臭螺蛳粉配鱼丸！刚掀开盖子，那股霸道酸笋味顺着天井直冲一楼——楼梯口立刻响起周砚辞的皮鞋声，老四急中生智抄起六神花露水往空中狂喷！',
        choices: [
          { id: 'A', label: '快帮他们遮住窗光，顺便提醒把电扇关了', outcome: '结果花露水混着螺蛳粉形成了前所未有的生化奇香，周副校走到门口吸了一口直接皱眉退后三步：「这屋防蚊挺狠啊……」' },
          { id: 'B', label: '叫老陆赶紧给 301 暗线分流防跳闸', outcome: '陆师傅一边骂臭小子胆子肥一边把备用线一搭，小电锅居然稳住了！程燃感动得差点隔窗给他扔两串撒尿牛丸。' }
        ]
      },
      {
        variants: {
          A: {
            text: '昨天花露水混螺蛳粉的传说传遍全楼，今晚隔壁两间寝室干脆自带泡面和火腿肠组团来 301 蹭汤！结果七个人刚坐成一圈，整栋楼突然限电三分钟——黑暗里不知谁一筷子夹到了舍友的大脚趾！',
            choices: [
              { id: 'A', label: '迅速连亮三楼灯火拯救这群饿死鬼', outcome: '灯光唰地亮起，七个大男生抱着碗蹲成一排像偷地雷的土拨鼠，场面一度极其滑稽但香味真顶！' },
              { id: 'B', label: '假装宿管敲窗户吓他们一跳', outcome: '屋里瞬间安静零点五秒，紧接着响起齐刷刷藏碗的哐当声，发现是你以后全员趴窗口竖起大拇指！' }
            ]
          },
          B: {
            text: '老陆查完线路没忍住也端碗鱼丸坐进了 301，一边吸溜粉一边传授经验：「当年周砚辞住楼上时比你们能作多了，拿热得快煮饺子把保险丝烧成烟花！」话音刚落，门口闪过一道戴金丝眼镜的身影……',
            choices: [
              { id: 'A', label: '光速塞给周副校一串萝卜堵住他的嘴', outcome: '周副校愣了一下咬了一口，小声哼道：「哼，火候还行……下不为例！明早六点前把锅收进柜子！」' },
              { id: 'B', label: '赶紧拉灭主灯全员原地装睡打呼噜', outcome: '四张床同时发出极不整齐的假呼噜，周砚辞站在门外忍笑摇摇头，顺手替他们把漏风的门掩上了。' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '明天就要换新限电表了，小电锅正式迎来退役告别局！程燃竟然带着室友把最后两碗热腾腾的青菜鱼丸端下楼送给晴姨和周副校，附纸条：「谢谢宽容我们四年没饿死在半夜！」',
            choices: [
              { id: 'A', label: '点亮整层楼给这口功勋小电锅办退役仪式', outcome: '全三楼集体举起马克杯隔窗干杯，豆浆泡面矿泉水碰在一起，成了毕业前最野也最暖的一顿夜宵。' },
              { id: 'B', label: '提醒程燃吃完赶紧洗锅别明天被收缴', outcome: '四个懒汉破天荒十分钟刷完所有碗筷，倒扣在窗台月光下亮得能当镜子照。' }
            ]
          },
          B: {
            text: '小电锅擦得锃亮装进了快递箱寄回家。熄灯前最后两分钟，程燃摸着圆滚滚的肚皮感叹：「以后限电了咱就老老实实早睡吧……明天记得早起去抢食堂热包子！」',
            choices: [
              { id: 'A', label: '替他们把窗灯温柔暗下来', outcome: '宿舍沉进香甜的梦乡里，再也没有电表箱蹦迪的声音，只剩整齐舒服的真呼噜。' },
              { id: 'B', label: '留一盏小夜灯照着窗台那排干干净净的碗', outcome: '碗底映着月亮，好像明天醒来又是元气满满的一天。' }
            ]
          }
        }
      }
    ]
  },
  {
    roomId: 304,
    name: '苏知夏',
    role: '考研二战学姐 · 知夏',
    resident: '苏知夏（知夏）· 304室',
    icon: '📚',
    item: '橘猫胡须',
    items: ['橘猫胡须', '荧光笔'],
    silhouette: 'books',
    bond: '每天来蹭贵猫条且来头不小的肥橘猫',
    nights: [
      {
        text: '苏知夏背政治背到眼神发直，窗外空调机上那只胖成煤气罐的流浪橘猫突然一爪拍开纱窗，理直气壮坐上了她的核心考点真题集——她刚想把猫抱下去，却摸到它脖子上藏着块刻着「周砚辞爱猫·招财」的铜牌！',
        choices: [
          { id: 'A', label: '给肥橘猫开一盏聚光灯细看铜牌', outcome: '周砚辞不就是楼下天天板着脸查寝的周副校长吗？！合着全校最有威严的领导走丢三年的主子一直在三楼白嫖猫条！' },
          { id: 'B', label: '先拿半杯温牛奶把猫祖宗请下真题本', outcome: '肥橘吧唧吧唧喝完奶，翻个肚皮直接睡在她错题本边上打呼噜，苏知夏紧绷了一整天的眉心一下子松开了。' }
        ]
      },
      {
        variants: {
          A: {
            text: '周砚辞听到风声一路小跑冲上三楼，刚推开走廊门就和蹲在 304 窗台的肥橘四目相对！平时严肃的周副校眼眶瞬间红了喊出一声「招财我的宝」，结果胖橘高冷地甩了甩尾巴，回头又蹭了蹭知夏手里的猫条！',
            choices: [
              { id: 'A', label: '帮周副校递一根鸡肉猫条救场', outcome: '胖橘闻到肉香终于勉强恩准老周摸了两下下巴！周副校大喜，当场特批 304 以后晚上十一点半前不断台灯电！' },
              { id: 'B', label: '调侃校长：猫在这蹭吃半年得结清猫粮账', outcome: '周砚辞二话不说掏出手机网购了两大箱高级猫罐头直接寄到 304，苏知夏笑得真题书都差点滑下桌。' }
            ]
          },
          B: {
            text: '停电三分钟时苏知夏本来慌得不行，结果隔壁 301 的热汤味、205 江屿白的搞笑广播和脚边胖橘像拖拉机似的呼噜声凑一块，她反而笑出了声——原来半夜觉得孤单时，整栋楼其实吵吵闹闹陪着自己呢。',
            choices: [
              { id: 'A', label: '用暖光连亮三楼整排书桌给知夏打气', outcome: '一排书房同时亮起温暖台灯，肥橘满意地踩了踩奶，苏知夏提笔刷刷解开了卡了两天的压轴题。' },
              { id: 'B', label: '把她的复习计划表翻到「今晚早睡」那页', outcome: '她揉揉发酸的肩膀决定不再死磕，冲杯热牛奶看着窗外热闹的楼景歇了口气。' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '换表前最后一晚，周副校特地抱了个豪华猫窝放在一楼门廊，结果胖橘闻了闻还是熟门熟路爬楼梯回了 304！苏知夏合上最后一套模拟卷笑着摆摆手：「明天考完试，咱俩一起睡个昏天黑地！」',
            choices: [
              { id: 'A', label: '为一人一猫点亮三楼最暖的幸运灯', outcome: '猫爪拍在窗玻璃上留下个圆滚滚的梅花印，窗内暖光洒满走廊，今晚彻底告别焦虑失眠。' },
              { id: 'B', label: '帮她关大灯只留一缕柔和月光', outcome: '台灯啪嗒关上，胖橘蜷在被子角发出均匀小呼噜，知夏三分钟就沉沉睡着了。' }
            ]
          },
          B: {
            text: '苏知夏在旧窗框里塞了一张笑脸便签留给下届考研的学弟学妹：「背不下去就去逗楼下胖橘，它是周副校家亲戚，摸一把沾好运！」',
            choices: [
              { id: 'A', label: '把纸条照亮方便以后大家一眼看见', outcome: '纸角在暖光下轻轻抖了抖，这份又搞笑又温暖的接力棒稳稳留在了 304。' },
              { id: 'B', label: '道一声晚安，明早精神百倍上战场', outcome: '闹钟调好，被角掖紧，今晚的 304 安静得像被星光裹住了一样。' }
            ]
          }
        }
      }
    ]
  },
  {
    roomId: 406,
    name: '陆星野',
    role: '计算机极客学神 · 星野',
    resident: '陆星野（星野）· 406室',
    icon: '💻',
    item: '代码草稿',
    items: ['代码草稿', '复古铁盒'],
    silhouette: 'books',
    bond: '一边啃 408 操作系统一边帮全楼望风的计算机男神',
    nights: [
      {
        text: '别人都以为顶楼 406 只顾着埋头敲代码，其实陆星野刚调试完一段图论算法，一转头在走廊栏杆边顺手截胡了周副校的巡逻路线，小声冲楼下群发语音：「快把违禁小锅收了，周副校上三楼了！」',
        choices: [
          { id: 'A', label: '帮他拉亮四楼灯把终端跑完测试', outcome: '四楼桌面台灯稳稳亮起，最后一个边界用例全绿 AC，他还顺手从阳台空调外机缝翻出了周砚辞当年的绝版球星卡铁盒！' },
          { id: 'B', label: '调侃他：边背 408 边帮全楼望风累不累？', outcome: '陆星野挑眉轻笑：「写代码坐久了正好吹吹雪风，全楼秩序维护也是分布式调度。」' }
        ]
      },
      {
        variants: {
          A: {
            text: '顶楼突发乌龙！陆星野从空调外机缝里掏出那个生锈铁盒时，周砚辞突然气喘吁吁推门大喊「别扔那是我的乔丹卡」！一老一少在雪风里大眼瞪小眼三秒，星野淡定问：「校长，这卡能换今晚台灯不断电吗？」',
            choices: [
              { id: 'A', label: '见证这笔跨世代的世纪交易达成', outcome: '周副校把失而复得的球星卡揣进胸口，大手一挥：「成交！今晚四楼写代码背 408 的一律放行到十二点！」' },
              { id: 'B', label: '趁机拉周副校看一眼刚刚跑通的动画 demo', outcome: '老周戴上老花镜认真看了半分钟还夸了句「比当年我们用 C 语言画圆强多了」，连夜巡本都忘了签字！' }
            ]
          },
          B: {
            text: '停电三分钟那会儿全楼黑漆漆一片，陆星野拎着小电筒站上阳台栏杆当起了“全楼实时战况播报员”：「304 知夏的卷子已自动保存！301 程燃先把锅盖扣严！一楼老陆正在复位！」',
            choices: [
              { id: 'A', label: '一笔画点亮整排顶楼给播报员打追光', outcome: '四楼六扇窗唰唰全亮宛如自习室大灯重启，陆星野酷酷地冲楼下挥了挥手，全楼笑成一团。' },
              { id: 'B', label: '喊他赶紧收起笔记本准备洗漱睡觉', outcome: '他麻利保存好 408 错题笔记顺手压低被角，发了句晚安表情包到寝室群！' }
            ]
          }
        }
      },
      {
        variants: {
          A: {
            text: '换表前最后一夜，代码全部 commit，408 真题卷也复盘完毕！陆星野推开半扇阳台门吹风透了口气，往下望着亮满暖灯的宿舍楼笑道：「真神奇，一人熬夜发慌，整栋楼亮起来并肩赶路反倒特踏实。」',
            choices: [
              { id: 'A', label: '把整栋楼点成并肩赶路的暖灯海', outcome: '每一扇窗都亮出暖金光芒，四楼几个男生举起保温杯隔窗干了一杯白开水，明天继续稳稳向前！' },
              { id: 'B', label: '提醒星野明天还要早八别再多开一局', outcome: '他痛快合上笔记本电脑：「遵命！现在立刻放下电脑躺平，明早七点半二食堂豆腐脑见！」' }
            ]
          },
          B: {
            text: '十一点五十九分，陆星野把机械键盘防尘罩盖严，复古铁盒也交还给了老周。折腾了三晚，课程设计交了、单词背完了，明天又是精力充沛的一天。',
            choices: [
              { id: 'A', label: '替上床下桌留最后一盏温柔小夜灯', outcome: '暖光静静照着书桌上的 408 笔记本，夜风微凉，连梦里都是代码一次跑通的畅快。' },
              { id: 'B', label: '关灯道晚安，今晚谁也不许再熬夜啦', outcome: '顶楼最后一扇窗温柔暗下，整栋 17 号楼终于心满意足地睡了个好觉。' }
            ]
          }
        }
      }
    ]
  }
]

/** @type {Record<number, Resident>} */
export const RESIDENT_BY_ROOM = Object.fromEntries(RESIDENTS.map(r => [r.roomId, r]))

/** The room each resident's artwork should use as a silhouette. */
export const RESIDENT_SILHOUETTES = Object.fromEntries(RESIDENTS.map(r => [r.roomId, r.silhouette]))

/**
 * @param {number} roomId
 * @returns {Resident | null}
 */
export function residentForRoom(roomId) {
  return RESIDENT_BY_ROOM[roomId] || null
}

/**
 * Resolve the story node for one resident on one night.
 *
 * @param {number} roomId
 * @param {number} nightIndex 0-based
 * @param {'A'|'B'|null} priorChoice the choice made on the previous night
 * @returns {StoryNode | null}
 */
export function residentStory(roomId, nightIndex, priorChoice) {
  const res = RESIDENT_BY_ROOM[roomId]
  if (!res) return null
  const node = res.nights[Math.max(0, Math.min(2, nightIndex))]
  if (!node) return null
  if ('text' in node) return node
  const variant = node.variants[priorChoice || 'A'] || node.variants.A
  return variant || null
}

/**
 * The full three-night plan for one resident, used by the offline builder and
 * by the tests that assert every resident has a complete arc.
 *
 * @param {number} roomId
 * @returns {Array<{ night: number, text: string, choices: Choice[] }>}
 */
export function residentArc(roomId) {
  const out = []
  for (let n = 0; n < 3; n++) {
    const a = residentStory(roomId, n, 'A')
    out.push({ night: n + 1, text: a ? a.text : '', choices: a ? a.choices : [] })
  }
  return out
}

// ---------------------------------------------------------------------------
// Flowing windows · campus slices
// ---------------------------------------------------------------------------

/**
 * Short slices of dorm life for the 18 non-core windows.
 * @type {Array<{ roomId: number, text: string, item: string, icon: string }>}
 */
export const FLOWING_STORIES = [
  { roomId: 101, text: '一楼窗台的球鞋摆得整整齐齐，鞋尖都朝着门。', item: '白球鞋', icon: '👟' },
  { roomId: 103, text: '有人在窗边给家里打电话，声音压得很低，笑了两次。', item: '旧手机', icon: '📖' },
  { roomId: 104, text: '晾衣杆上挂着一条没拧干的毛巾，滴水滴得很慢。', item: '蓝毛巾', icon: '✦' },
  { roomId: 105, text: '桌上摊着一本没写完的实验报告，笔帽没盖。', item: '签字笔', icon: '✏' },
  { roomId: 106, text: '窗内飘出泡面的味道，热气在玻璃上糊了一小块白。', item: '泡面碗', icon: '🍜' },
  { roomId: 201, text: '有人把行李箱立在门后，拉链上还挂着机场的牌。', item: '行李牌', icon: '✦' },
  { roomId: 202, text: '窗台上一盆多肉被浇多了水，叶子鼓鼓的。', item: '多肉', icon: '🪴' },
  { roomId: 204, text: '吉他靠在墙上，弦上夹着一张写了一半的和弦表。', item: '变调夹', icon: '🎵' },
  { roomId: 206, text: '台灯下摊着一副耳机线，缠成了一团没人解开的结。', item: '耳机线', icon: '🎧' },
  { roomId: 302, text: '有人在窗口抖开刚晒好的被子，月光落了一床。', item: '晒被子', icon: '🛏' },
  { roomId: 303, text: '窗内的风铃被穿堂风吹得轻响，响声很碎。', item: '风铃', icon: '🎐' },
  { roomId: 305, text: '桌上摆着一盒没吃完的饼干，盖子斜着扣在上面。', item: '饼干盒', icon: '✦' },
  { roomId: 306, text: '有人对着镜子练习明天要讲的稿子，说到一半停了。', item: '讲稿', icon: '📖' },
  { roomId: 401, text: '四楼的窗关得最早，窗帘后透出一点屏幕的蓝光。', item: '显示器', icon: '✦' },
  { roomId: 402, text: '吉他声从窗缝里漏出来，只听见四个和弦反复。', item: '旧吉他', icon: '🎵' },
  { roomId: 403, text: '窗台上晾着一双洗干净的手套，指尖朝着外面。', item: '针织手套', icon: '🧣' },
  { roomId: 404, text: '有人把明天的课表抄在便签上，贴在窗框边上。', item: '便签纸', icon: '✏' },
  { roomId: 405, text: '一盏充电小灯亮着，旁边是叠好的两件换洗衣服。', item: '小夜灯', icon: '💡' },
  { roomId: 101, text: '门后的伞架空了一半，剩下的那把伞骨有点歪。', item: '旧伞', icon: '☂' },
  { roomId: 104, text: '走廊的感应灯被人拍亮，又慢慢暗下去。', item: '感应灯', icon: '💡' },
  { roomId: 202, text: '窗内有人在小声背单词，读到第三个就卡住了。', item: '单词本', icon: '📚' },
  { roomId: 204, text: '桌上摊着一份没填完的报名表，姓名那一栏是空的。', item: '报名表', icon: '✏' },
  { roomId: 302, text: '有人把湿头发搭在椅背上，风扇对着吹。', item: '小风扇', icon: '✦' },
  { roomId: 303, text: '窗台上晒着几片橘子皮，屋里有一点清苦的香。', item: '橘子皮', icon: '🍵' },
  { roomId: 306, text: '楼下的猫跳上空调外机，在窗台上坐了一会儿。', item: '猫爪印', icon: '🐈' },
  { roomId: 402, text: '有人靠在窗边数楼下的自行车，数到第七辆就睡了。', item: '车铃', icon: '🚲' },
  { roomId: 404, text: '桌上放着一碗已经凉了的粥，勺子立在碗边。', item: '白瓷勺', icon: '🥣' },
  { roomId: 405, text: '窗内的灯忽明忽暗了一下，然后稳定下来。', item: '旧灯管', icon: '💡' },
  { roomId: 201, text: '有人在窗边给绿植换盆，泥土撒了一小片在窗台上。', item: '陶土盆', icon: '🪴' },
  { roomId: 103, text: '走廊尽头传来拖把拖地的声音，一下一下的。', item: '拖把', icon: '✦' }
]

/**
 * @param {number} idx window index 0..23
 * @param {number} nightIndex 0..2
 * @returns {{ roomId: number, text: string, item: string, icon: string }}
 */
export function flowingStoryFor(idx, nightIndex) {
  const roomId = roomIdForIndex(idx)
  const pool = FLOWING_STORIES.filter(s => s.roomId === roomId)
  const list = pool.length ? pool : FLOWING_STORIES
  return list[Math.abs(idx * 3 + nightIndex) % list.length]
}

// ---------------------------------------------------------------------------
// Resonance pairs
// ---------------------------------------------------------------------------

/**
 * @type {Array<{ rooms: [number, number], line: string }>}
 */
export const RESONANCE_PAIRS = [
  { rooms: [102, 304], line: '一楼保温桶的热气，顺着雨声飘到了三楼的书桌前。' },
  { rooms: [205, 402], line: '四楼的吉他声顺着风飘进二楼，广播里的尾音刚好接上。' },
  { rooms: [203, 406], line: '二楼的英语错题本和四楼的 408 算法草稿，在同一盏夜灯下彼此照应。' },
  { rooms: [301, 203], line: '过道里哑铃收好声一响，二楼也跟着合上了英语真题本。' },
  { rooms: [304, 102], line: '三楼的台灯和一楼的门灯，中间隔着一整段楼梯。' },
  { rooms: [406, 205], line: '四楼敲完最后一行代码的键盘声，接上了二楼上铺轻声背完的单词。' },
  { rooms: [301, 304], line: '走廊那头的拉伸呼气声和翻书声，隔着墙一唱一和。' },
  { rooms: [102, 203], line: '一楼的门灯调柔和一点，二楼刚好把台灯拨回暖光档。' },
  { rooms: [402, 301], line: '吉他刚收进琴盒，隔壁宿舍的三组哑铃也刚好练完。' },
  { rooms: [406, 304], line: '408 笔记本和考研高数错题本，都摊开在同一片静夜里。' }
]

/**
 * @param {number} nightIndex
 * @returns {{ rooms: [number, number], line: string }}
 */
export function resonanceForNight(nightIndex) {
  return RESONANCE_PAIRS[nightIndex % RESONANCE_PAIRS.length]
}

// ---------------------------------------------------------------------------
// Novella Chapters — dramatic framing & cliffhangers across the 3 nights
// ---------------------------------------------------------------------------

export const STORY_CHAPTERS = [
  {
    night: 1,
    kicker: '第一夜 · CHAPTER I · 告别报复性熬夜',
    title: '《23:30 不肯灭的窗：是谁半夜偷开小火锅？》',
    sceneCue: '熄灯铃响过半小时，有人改毕设焦虑难眠，有人靠重油夜宵报复性熬夜——硬拉电闸睡不着，得先接住心事！',
    beats: [
      { speakerId: 'aunt_lin', line: '林晚晴按住抽屉里「周砚辞副校长穿粉睡衣取错外卖」的截图压低声音：「硬断电容易，可心里压着事的孩子摸黑更睡不着！明早换智能电表前，快陪我去接住楼上那几间熬夜窗的心事，劝他们早点歇！」' },
      { speakerId: 'uncle_wang', line: '「我刚把老线路稳住防跳闸，」老陆乐呵呵递过手账，「点/划亮微光小夜灯安抚焦虑——碰上红金信标就点开解心结，星轨双窗拖连或先后点击就能让两屋互相陪伴！」' }
    ],
    cliffhanger: '……第 1 夜的焦躁刚平复，205 广播站的红灯居然忘了关！喇叭里传出全楼吃瓜通话，304 二战考研的苏知夏学姐还在台灯下发呆——明晚，解开全楼失眠症结！'
  },
  {
    night: 2,
    kicker: '第二夜 · CHAPTER II · 卸下深夜紧绷',
    title: '《麦忘关了！全楼吃瓜与三楼考研台灯》',
    sceneCue: '广播站错播周砚辞大四跑调情歌，三楼胖橘猫亮出“招财”铜牌，替紧绷了一整天的考研学姐松开眉头！',
    beats: [
      { speakerId: 'dean_zhou', line: '周砚辞耳朵通红却放轻了脚步：「咳！刚才那段跑调录音不许外传……听说 304 备考的苏知夏每晚熬到两点，我走丢三年的肥橘“招财”正在她窗台陪读，今晚别吓着孩子，温柔巡楼！」' },
      { speakerId: 'aunt_lin', line: '晴姨笑着拍拍你肩膀：「把孤独熬夜变成全楼彼此照应的暖意——接住红金信标和跨窗星轨，让大家笑一笑把紧绷的肩膀松下来！」' }
    ],
    cliffhanger: '……周砚辞找回肥橘“招财”，全楼紧绷的备考与毕设焦虑终于化作笑声！明早六点换装新电表——第三夜，让我们在零点前完成全楼『准时好眠』大共鸣，见证次年春天的蜕变喜报！'
  },
  {
    night: 3,
    kicker: '第三夜 · FINALE CHAPTER · 零点好眠共鸣',
    title: '《换表前最后一夜：留一盏晚安灯，换整栋楼好梦》',
    sceneCue: '晴姨贴好作息提示，406 代码全绿 AC，304 合上了最后一张高数草稿纸——最后 15 秒将迎来「23:59 全楼晚安大共鸣」！',
    beats: [
      { speakerId: 'aunt_lin', line: '林晚晴把值班本扣在门廊：「明天起全楼十一点半准时熄大灯护作息！今晚陪大家走完最后 75 秒，让每间屋子放下电脑和试卷，舒舒服服睡个好觉！」' },
      { speakerId: 'dean_zhou', line: '周砚辞抱着肥橘招财望向满楼星灯：「今晚好好睡一觉，明年开春，我等着听 304 和 406 高分上岸、203 拿奖的好消息！」' }
    ],
    cliffhanger: '零点钟声轻响，整栋楼终于安稳入眠……而半年后的樱花季，一封封来自 17 号楼的春日喜报正飞向你！'
  }
]

export function chapterMeta(nightIndex) {
  const idx = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, Math.floor(Number(nightIndex) || 0)))
  return STORY_CHAPTERS[idx]
}

// ---------------------------------------------------------------------------
// Endings
// ---------------------------------------------------------------------------

/**
 * @typedef {{
 *   id: string,
 *   cutscene: string,
 *   headline: string,
 *   narration: string,
 *   motto: string,
 *   whisper: string,
 *   letter: { fromRoom: string, salutation: string, body: string, sign: string }
 * }} EndingScript
 */

/** @type {Record<string, EndingScript>} */
export const ENDING_SCRIPTS = {
  ENDING_C_STARGAZER: {
    id: 'ENDING_C_STARGAZER',
    cutscene: 'stargazer',
    headline: '并肩赶路的灯火',
    narration: '镜头越过四楼阳台玻璃门，电脑屏幕刚好合上，桌上的 408 笔记本压在暖黄台灯下。少年冲楼下比了个早睡的手势。',
    motto: '一个人熬夜总发慌，整栋楼一起亮着就不怕了。',
    whisper: '今晚 406 敲完最后一行代码，也把安稳早睡留给了自己。',
    letter: {
      fromRoom: '406室 · 陆星野',
      salutation: '致今晚陪我们稳住作息的人：',
      body: '十一点四十五分，最后一道 408 算法测试全绿通过。谢谢你把四楼的灯照得那么稳，让我们没在毕业前最后一个冬天把身体熬垮。',
      sign: '406 桌上的代码笔记'
    }
  },
  ENDING_D_HARMONY: {
    id: 'ENDING_D_HARMONY',
    cutscene: 'harmony',
    headline: '晚风大合唱',
    narration: '二十四扇窗化作跳动的音阶，金色的星桥在整面墙上交织成一张网。风穿过走廊，像有人在指挥。',
    motto: '每一扇窗都在唱，只是以前没有人把它们连起来。',
    whisper: '原来整栋楼一直都会唱歌，只是缺一个起拍的人。',
    letter: {
      fromRoom: '205室 · 江屿白',
      salutation: '致把整栋楼接进同一段旋律的人：',
      body: '毕业前的最后一期夜话，本来只有我一个人在说。后来四楼的吉他进来了，三楼翻书的声音进来了，一楼保温桶的盖子也响了一下。这期节目，我不打算剪掉任何一段杂音。',
      sign: '205 桌上的旧耳麦'
    }
  },
  ENDING_E_DAWN: {
    id: 'ENDING_E_DAWN',
    cutscene: 'dawn',
    headline: '破晓第一缕光',
    narration: '夜空从深蓝一路退成金粉，远山浮起晨雾。一楼宿管的大门推开，暖光一直铺到台阶下面。',
    motto: '守了一整夜的人，最先看见天亮。',
    whisper: '灯亮到最后，天就自己亮了。',
    letter: {
      fromRoom: '102室 · 林晚晴',
      salutation: '给守到天亮的那个人：',
      body: '我在这栋楼里值了十九年班，见过很多次天亮。有人是熬到天亮的，有人是被天亮叫醒的。你是头一个，把整栋楼的灯都点着，再坐着等天亮的。锅里有粥，记得吃。',
      sign: '102 值班室的保温桶'
    }
  },
  ENDING_A_WARMTH: {
    id: 'ENDING_A_WARMTH',
    cutscene: 'warmth',
    headline: '万家灯火',
    narration: '整栋楼二十四扇窗一起常亮，六盏河灯从屋顶缓缓升进满月。地上的水洼里，倒影连成一片暖海。',
    motto: '十七号楼的春天，是从一扇窗开始的。',
    whisper: '今晚的十七号楼，从楼下看像一整块暖玉。',
    letter: {
      fromRoom: '203室 · 姜晚棠',
      salutation: '致今晚把这栋楼画亮的人：',
      body: '我画过很多次这栋楼，画到后来才发现，最难画的不是墙和窗，是灯亮起来以后空气里的那种颜色。今晚我总算调出来了。这幅画送给你，背面写了日期，你可以一直留着。',
      sign: '203 窗台上的画板'
    }
  },
  ENDING_B_COMPANION: {
    id: 'ENDING_B_COMPANION',
    cutscene: 'companion',
    headline: '留一盏夜灯',
    narration: '镜头轻轻推近三楼的窗台，橘猫在窗边摇了摇尾巴。细雨化成金色的萤火，绕着楼慢慢飞。',
    motto: '不用全部点亮，留一盏就够了。',
    whisper: '有一盏灯是专门留给你的，什么时候回来都亮着。',
    letter: {
      fromRoom: '304室 · 苏知夏',
      salutation: '给今晚没有催我关灯的人：',
      body: '其实我知道自己看不了那么多页，但还是想再坐一会儿。窗外那只橘猫今晚又来了，蹲在空调机上，陪我到最后。谢谢你没有把整栋楼都点亮，留了一盏，刚好够我看清这一页。',
      sign: '304 台灯下的笔记本'
    }
  },
  ENDING_F_DRIFT: {
    id: 'ENDING_F_DRIFT',
    cutscene: 'drift',
    headline: '未完的草稿',
    narration: '亮着的几扇窗柔和地闪了闪，没亮的窗户透出淡淡的月光蓝。树影安静地摇，没有任何提示跳出来。',
    motto: '没亮完的窗，都在做着不用醒来的梦。',
    whisper: '今晚就先到这儿吧，剩下的窗明天还开着。',
    letter: {
      fromRoom: '301室 · 程燃',
      salutation: '给今晚路过的人：',
      body: '锅里的汤还剩小半锅，我们没吃完就困了。窗台上给你留了一只杯子，干净的，倒扣着。你要是哪天路过，敲两下玻璃就行，不用客气。',
      sign: '301 窗台上的马克杯'
    }
  }
}

/**
 * @param {string} id
 * @returns {EndingScript}
 */
export function endingScript(id) {
  return ENDING_SCRIPTS[id] || ENDING_SCRIPTS.ENDING_F_DRIFT
}

// ---------------------------------------------------------------------------
// Offline builders — the always-available fallback for the four agents
// ---------------------------------------------------------------------------

/**
 * Third-night closing line for the bond resident, used by the epilogue when the
 * model is unavailable.
 * @param {number} roomId
 * @param {'A'|'B'} path
 * @returns {string}
 */
function closingLine(roomId, path) {
  const node = residentStory(roomId, 2, path)
  return node ? node.text : ''
}

/**
 * Build a complete three-night plan without any network call.
 *
 * The shape matches normalizePlanPayload() exactly, so the game can drop it in
 * anywhere an AI plan is expected.
 *
 * @param {string} mood
 * @param {{ unlockedEndings?: string[], playCount?: number, bonds?: Record<string, number> }} [records]
 * @returns {{ directorNote: string, nights: any[] }}
 */
export function buildOfflinePlan(mood, records = {}) {
  const token = moodToken(mood)
  const playCount = Number(records.playCount) || 0
  const unlocked = Array.isArray(records.unlockedEndings) ? records.unlockedEndings : []

  // Rotate the resident line-up by play count so a replay does not stage the
  // exact same three beacons in the exact same order.
  const rotation = playCount % RESIDENTS.length
  const nights = []
  for (let n = 0; n < 3; n++) {
    const picks = [0, 1, 2].map(k => RESIDENTS[(rotation + n * 2 + k) % RESIDENTS.length])
    const seen = new Set()
    const stories = []
    for (const res of picks) {
      if (seen.has(res.roomId)) continue
      seen.add(res.roomId)
      const node = residentStory(res.roomId, n, 'A')
      if (!node) continue
      stories.push({
        roomId: res.roomId,
        resident: res.resident,
        text: node.text,
        item: res.item,
        icon: res.icon,
        choices: node.choices.map(c => ({ ...c }))
      })
    }
    // Top up from the remaining residents if the rotation collided.
    for (const res of RESIDENTS) {
      if (stories.length >= 3) break
      if (seen.has(res.roomId)) continue
      const node = residentStory(res.roomId, n, 'A')
      if (!node) continue
      seen.add(res.roomId)
      stories.push({
        roomId: res.roomId,
        resident: res.resident,
        text: node.text,
        item: res.item,
        icon: res.icon,
        choices: node.choices.map(c => ({ ...c }))
      })
    }

    const pair = RESONANCE_PAIRS[(rotation + n) % RESONANCE_PAIRS.length]
    nights.push({
      night: n + 1,
      weather: n === 0 ? 'light_rain' : n === 1 ? 'fog' : 'clear',
      tempo: n === 0 ? token.tempo : n === 1 ? (token.tempo === 'brisk' ? 'normal' : token.tempo) : 'brisk',
      palette: n === 0 ? token.palette : token.palette,
      commissions: DEFAULT_COMMISSIONS[n].map(c => ({ ...c })),
      resonancePair: { rooms: [pair.rooms[0], pair.rooms[1]], line: pair.line },
      stories,
      postcard: n === 0
        ? '雨丝很细，刚好盖过走廊尽头的脚步声。'
        : n === 1
          ? '天是灰的，风有点闷，自习室的灯一直亮到很晚。'
          : '云散了，月亮挂在树梢，有人在小声聊天。'
    })
  }

  const note = unlocked.length
    ? '全楼都在传你上次帮他们瞒过周校长的光荣事迹，今晚的新瓜已经切好在窗后等你啦！'
    : '明早全楼就要换超300W秒跳闸的智能电表！今晚有人偷煮螺蛳粉、有人忘关麦，快上去稳住！'

  return { directorNote: note, nights }
}

/**
 * Rewrite nights 2 and 3 from what actually happened on night 1.
 *
 * @param {{
 *   maxCombo?: number,
 *   dragChains?: number,
 *   resonancesCompleted?: number,
 *   choicesMade?: Array<{ roomId: number, choiceId: string, label?: string }>,
 *   litCount?: number
 * }} telemetry
 * @returns {{ nights: any[] }}
 */
export function buildOfflineEvolution(telemetry = {}) {
  const choices = Array.isArray(telemetry.choicesMade) ? telemetry.choicesMade : []
  const maxCombo = Number(telemetry.maxCombo) || 0
  const dragChains = Number(telemetry.dragChains) || 0

  /** @type {Record<number, 'A'|'B'>} */
  const byRoom = {}
  for (const c of choices) {
    const id = Number(c && c.roomId)
    if (!RESIDENT_BY_ROOM[id]) continue
    byRoom[id] = c.choiceId === 'B' ? 'B' : 'A'
  }

  const touched = Object.keys(byRoom).map(Number)
  const tempo2 = maxCombo >= 10 ? 'brisk' : dragChains >= 3 ? 'normal' : 'slow'
  const tempo3 = 'brisk'

  const nights = []
  for (let n = 1; n < 3; n++) {
    const stories = []
    // 1) Rooms the player actually responded to come back with a cause-effect
    //    follow-up on the very next night.
    for (const roomId of touched) {
      if (stories.length >= 2) break
      const res = RESIDENT_BY_ROOM[roomId]
      const node = residentStory(roomId, n, byRoom[roomId])
      if (!res || !node) continue
      stories.push({
        roomId,
        resident: res.resident,
        text: node.text,
        item: res.item,
        icon: res.icon,
        choices: node.choices.map(c => ({ ...c }))
      })
    }
    // 2) Fill the rest with residents the player has not met yet, so every run
    //    still introduces somebody new.
    for (const res of RESIDENTS) {
      if (stories.length >= 3) break
      if (stories.some(s => s.roomId === res.roomId)) continue
      const node = residentStory(res.roomId, n, byRoom[res.roomId] || 'A')
      if (!node) continue
      stories.push({
        roomId: res.roomId,
        resident: res.resident,
        text: node.text,
        item: res.item,
        icon: res.icon,
        choices: node.choices.map(c => ({ ...c }))
      })
    }

    // Prefer a resonance pair that links something the player touched.
    let pair = RESONANCE_PAIRS[(n * 2) % RESONANCE_PAIRS.length]
    if (touched.length) {
      const linked = RESONANCE_PAIRS.find(p => p.rooms.includes(touched[0]) && p.rooms.some(r => !touched.includes(r)))
      if (linked) pair = linked
    }

    nights.push({
      night: n + 1,
      weather: n === 1 ? 'fog' : 'clear',
      tempo: n === 1 ? tempo2 : tempo3,
      palette: n === 1 ? 'warm_blue' : 'clear_peach',
      commissions: DEFAULT_COMMISSIONS[n].map(c => ({ ...c })),
      resonancePair: { rooms: [pair.rooms[0], pair.rooms[1]], line: pair.line },
      stories,
      postcard: n === 1
        ? '你把一楼的热气带到了楼上，风把它吹散了一点。'
        : '最后一晚了，云比前几天薄。'
    })
  }

  return { nights }
}

/**
 * Build the closing letter without any network call.
 *
 * @param {{
 *   endingId?: string,
 *   bondRoomId?: number,
 *   archetype?: string,
 *   path?: 'A'|'B',
 *   totalWarmth?: number,
 *   litTotal?: number,
 *   maxCombo?: number,
 *   stampsEarned?: number
 * }} summary
 * @returns {{ archetype: string, letter: { fromRoom: string, salutation: string, body: string, sign: string }, whisperSuggestion: string }}
 */
export function buildOfflineEpilogue(summary = {}) {
  const meta = endingMeta(summary.endingId || 'ENDING_F_DRIFT')
  const script = endingScript(meta.id)
  const bondRoom = Number(summary.bondRoomId)
  const res = RESIDENT_BY_ROOM[bondRoom]

  let letter = { ...script.letter }
  if (res && res.roomId !== meta.letterFromRoom) {
    const close = closingLine(res.roomId, summary.path || 'A')
    letter = {
      fromRoom: res.resident,
      salutation: '给今晚在这扇窗前停下的人：',
      body: close + '窗台上还留着一点温度。你走的时候，灯我没有关。',
      sign: res.resident.split(' · ')[0] + ' 的窗台'
    }
  }

  const archetype = summary.archetype || meta.title
  return {
    archetype,
    letter,
    whisperSuggestion: script.whisper
  }
}

// ---------------------------------------------------------------------------
// Small helpers used by the UI
// ---------------------------------------------------------------------------

/**
 * Human label for a bond level 0..3.
 * @param {number} level
 * @returns {string}
 */
export function bondLabel(level) {
  const n = Math.max(0, Math.min(3, Number(level) || 0))
  return ['还没说过话', '见过一面', '记得你的灯', '把窗留给你'][n]
}

/**
 * Every ending id in display order, with its unlock metadata.
 * @returns {Array<{ id: string, name: string, badge: string, title: string, clue: string, type: string }>}
 */
export function endingGallery() {
  return ENDINGS.map(e => ({
    id: e.id,
    name: e.name,
    badge: e.badge,
    title: e.title,
    clue: e.clue,
    type: e.type
  }))
}

/**
 * The resident a run bonded with most, by accumulated bond level then by the
 * number of choices made in that room.
 *
 * @param {Record<string, number>} bonds roomId -> level
 * @param {Array<{ roomId?: number }>} choices the choices made this run
 * @returns {number}
 */
export function deepestBondRoom(bonds, choices) {
  const counts = {}
  for (const c of choices || []) {
    const id = Number(c && c.roomId)
    if (RESIDENT_BY_ROOM[id]) counts[id] = (counts[id] || 0) + 1
  }
  let best = 0
  let bestScore = -1
  for (const roomId of CORE_RESIDENT_ROOMS) {
    const level = Number(bonds?.[String(roomId)] ?? bonds?.[roomId] ?? 0)
    const score = level * 10 + (counts[roomId] || 0)
    if (score > bestScore) { bestScore = score; best = roomId }
  }
  return best
}

/**
 * Build the illustrated "Next Spring · Where Are They Now" reunion cards
 * showcasing how healthy sleep & emotional warmth transformed each resident's future.
 *
 * @param {{ choices?: Array<{ roomId: number, choiceId?: string, label?: string }>, residentBonds?: Record<string, number>, bondRoomId?: number }} [run]
 * @returns {Array<{ roomId: number, npcId: string, title: string, badge: string, headline: string, story: string, habitShift: string, bonded: boolean }>}
 */
export function buildSpringReunionCards(run = {}) {
  const choices = Array.isArray(run.choices) ? run.choices : []
  const bonds = run.residentBonds || {}
  const topRoom = run.bondRoomId || deepestBondRoom(bonds, choices)
  const pickedRoom = (rm) => choices.some(c => Number(c.roomId) === rm)

  const cards = [
    {
      roomId: 304,
      npcId: 'zhixia',
      title: '304 室 · 知夏（考研二战学姐）',
      badge: '🌸 拟录取红榜 · 一志愿第一名上岸！',
      headline: '「按时睡觉，真的能考上研究生！」',
      story: pickedRoom(304)
        ? '那天雪夜听你的劝，没再硬熬到凌晨三点死磕错题——考前最后半个月，我每天 23:30 准时合书睡觉，进考场时脑子清醒得像开了挂！今天一志愿拟录取红榜出来啦，专业第一上岸！我特意抱了一整箱三文鱼猫条回来谢胖橘「招财」，把幸运小夜灯留给下届学妹，便签第一行写着：别靠熬夜感动自己，睡饱觉才能赢！'
        : '换上新电表后，304 的台灯每晚十一点半准时熄灭。不再靠透支睡眠硬扛焦虑的知夏，在次年三月以初复试双第一的成绩成功考上理想院校研究生！胖橘「招财」正式获封本楼荣誉陪读学长。',
      habitShift: '🌙 作息蜕变：凌晨 2:30 焦虑失眠 ➔ 23:30 踏实好眠 · 一战成硕',
      bonded: topRoom === 304
    },
    {
      roomId: 203,
      npcId: 'xiaohe',
      title: '203 室 · 姜晚棠（插画系毕业生）',
      badge: '🎨 学院毕设金奖 · 独立绘本画师',
      headline: '「不靠通宵改稿，白天的灵感反而翻了倍！」',
      story: pickedRoom(203)
        ? '还记得我改第 18 版毕设差点崩溃的夜晚吗？后来那幅画满全楼暖窗的《晚安众生相》拿下了学院年度金奖！现在我去心仪的绘本工作室上班啦，手机设了雷打不动的 23:00 睡眠免打扰。告别报复性熬夜后，黑眼圈没了，清晨画速写的色彩比以前透亮十倍！'
        : '把甲方财神贴纸折成纸飞机送走后，姜晚棠那幅记录宿舍夜灯的毕业长卷斩获学院金奖。如今她养成了十一点关屏早睡、清晨七点画晨光速写的健康习惯。',
      habitShift: '🌙 作息蜕变：通宵改稿精神内耗 ➔ 23:00 关屏早睡 · 满血创作',
      bonded: topRoom === 203
    },
    {
      roomId: 205,
      npcId: 'ache',
      title: '205 室 · 江屿白（校园广播站主播）',
      badge: '🎧 省电台正式录用 · 助眠栏目主理人',
      headline: '「从社死公放麦，变成全校的 23:20 催睡铃！」',
      story: '忘关公放那晚之后，我干脆把午夜脱口秀改版成了每晚 23:20 准时开播的《十五分钟晚安白噪音》，专门劝舍不得放手机的同学闭眼听雨声睡觉。没想到节目让全校平均熄灯时间提前了半小时，上周我也顺利拿到了省广播电台的录用通知！',
      habitShift: '🌙 作息蜕变：深夜亢奋刷手机 ➔ 伴全校准点摘耳机入眠',
      bonded: topRoom === 205
    },
    {
      roomId: 301,
      npcId: 'aman',
      title: '301 室 · 程燃与室友（原深夜火锅组）',
      badge: '🏃 毕业体检全绿 · 早八阳光晨跑团',
      headline: '「戒掉半夜重油夜宵，早起的肉包香多了！」',
      story: '自从那口 3000W 螺蛳粉小电锅寄回家退役，我们四个居然奇迹般戒掉了半夜暴饮暴食和通宵开黑！一整个春天连着打卡六十天早七点操场晨跑，抢食堂第一笼热腾腾的鲜肉包，毕业体检指标全员健康绿灯，下周就要骑行去青海湖看日出啦！',
      habitShift: '🌙 作息蜕变：半夜夜宵开黑伤身 ➔ 清晨七点元气晨跑',
      bonded: topRoom === 301
    },
    {
      roomId: 102,
      npcId: 'aunt_lin',
      title: '406 陆星野 & 102 林晚晴、周砚辞',
      badge: '🏅 全校「健康好眠示范楼」第一名',
      headline: '「每一盏按时熄灭的灯，都在替明天蓄满力气」',
      story: '406 的陆星野计算机考研 408 与复试双稳拿下拟录取，临行前把整理满注解的代码仓库和上岸笔记留在楼里传给学弟；今年春天，咱们楼拿下了全校『健康作息文明楼栋』流动小红旗，白天课堂犯困的人少了一大半！周砚辞副校长每天傍晚拎着猫粮来樱花树下散步——谢谢你点亮的晚安灯，愿屏幕前的你也放下疲惫，今夜好眠。',
      habitShift: '🌸 致每一位夜巡人：今晚早点休息，明天的春光正等着你',
      bonded: topRoom === 102 || topRoom === 406
    }
  ]

  // Keep 304 Zhixia's grad-school triumph first as the emotional anchor, or highlight deepest bond right after if different
  return cards
}

// ---------------------------------------------------------------------------
// Three Major Story Life-Path Endings + Karl Bushby Illustrated Sublimation
// ---------------------------------------------------------------------------

export const KARL_BUSHBY_SUBLIMATION = Object.freeze({
  artUrl: './art/ending_bushby_homecoming.webp?v=2',
  artAlt: '卡尔·布什比历时28年徒步5万公里回到赫尔老家与母亲相拥 · 淡彩手绘',
  caption: '卡尔·布什比 · 28年，5万公里，走回赫尔的老家',
  paragraphs: [
    '《地球online》2026最后一章，C罗、梅西告别国家队，特朗普中期选举丢了两院，马斯克两天亏了4000多亿。',
    '我以为作者会接着写，时代的落幕，或者是新王的登基，可是他没有，他写了卡尔·布什比。在其他人争金球、争选票、争市值的时候，布什比却只推着小车，走了28年，5万公里，走回了赫尔的老家。',
    '那段结束语就是：我之所以写布什比，是想告诉你，所谓百年功名、千秋霸业、万古流芳，与一件事情相比，其实算不了什么。这件事情就是用你喜欢的方式度过一生！',
    '人生海海，不过尔尔，人生其实没什么意义……'
  ]
})

export const LIFE_ENDINGS = Object.freeze([
  {
    id: 'admitted',
    tabLabel: '一 · 春风提名',
    badge: '大圆满 · 如愿折桂',
    title: '春风提名 · 灯火此岸',
    subtitle: '那个冬天每晚十一点半准时熄灭的台灯，终究把她稳稳送过了河。',
    artUrl: './art/ending_admitted_spring.webp?v=1',
    artAlt: '初春晨光下宿舍天台与暖灯升空 · 淡彩手绘',
    story:
      '三月初的清晨，积雪从研思楼屋檐化成细亮的水滴。304 室的苏知夏没有熬夜死盯屏幕，而是在睡饱七个半小时后，迎着晨光点开了拟录取名单——名字稳稳停在第一页。整层走廊先是安静了两秒，紧接着爆发出拖鞋奔跑与拥抱的欢呼；203 的姜晚棠笑着画下她捧着热豆浆红了眼眶的样子，天台上的橘座在柔风里晃着尾巴，看着几盏暖灯顺着钟楼缓缓飘向天亮。',
    sublimationTitle: '献给在时代浪潮里认真赶路的你',
    sublimationArtUrl: './art/ending_admitted_sunrise.webp?v=1',
    sublimationArtAlt: '初春清晨阳光洒满宿舍书桌，熄灭的台灯与合上的笔记本 · 淡彩手绘',
    sublimationCaption: '三月晨光漫进书桌 · 曾陪你度过寒冬的台灯也安稳合眼',
    sublimationParagraphs: [
      '在这个人人都在被进度条追赶、连发呆都像在掉队的年代，我们总习惯把「上岸」当成一切辛苦的终点。',
      '可真正熬过那个冬天才明白——世上从来没有一劳永逸的岸。真正的圆满，不是你比多少人更能透支自己，而是在无数个几乎崩溃的深夜里，你依然替自己留了一盏按时熄灭的灯，没有在风浪里弄丢睡眠、胃口与爱人的力气。',
      '榜上有名的那一刻固然耀眼，但更值得落泪的，是那个在寒冬里没有放弃、也没有伤害自己的你。春山在望，这一次，你可以慢慢走了。'
    ],
    useBushbySublimation: false,
    unlockHint: '在 304 / 406 窗前稳住作息与笃定抉择，陪他们走完寒冬'
  },
  {
    id: 'unadmitted_peace',
    tabLabel: '二 · 旷野长风',
    badge: '落榜之后 · 另一片海',
    title: '旷野长风 · 此心安处',
    subtitle: '成绩停在复试线前两分，可那扇窄门合上之后，风却把整片旷野吹到了她面前。',
    artUrl: './art/ending_unadmitted_breeze.webp?v=1',
    artAlt: '晨光慢车驶向海边旷野 · 淡彩手绘',
    story:
      '二月下旬查分那天，楼下还飘着最后一场细雪，总分停在复试线前两分。没有崩溃，也没有自我苛责——她在宿舍门口的木长椅上安静坐了十分钟，去食堂吃了一碗加蛋的热汤面，回屋把摞了半米高的复习书整整齐齐捆好送给学妹。三月里，她背起速写本与轻便行囊，坐上一列开往海边小城的绿皮慢车，去了一家绘制乡野植物图谱的小工作室。两年来第一个不用设凌晨闹钟的清晨，海风吹起车厢纱帘，她在微亮的晨光里睡到自然醒，才发现原来人生的轨道从来不止眼前那一条。',
    sublimationTitle: '终章余韵 · 写给远行的人',
    sublimationArtUrl: KARL_BUSHBY_SUBLIMATION.artUrl,
    sublimationArtAlt: KARL_BUSHBY_SUBLIMATION.artAlt,
    sublimationCaption: KARL_BUSHBY_SUBLIMATION.caption,
    sublimationParagraphs: [],
    useBushbySublimation: true,
    unlockHint: '在岔路口多选松一口气、不硬撑的温柔抉择'
  },
  {
    id: 'beyond_exam',
    tabLabel: '三 · 自有山海',
    badge: '未赴考场 · 循心而行',
    title: '不赴考场的旅人 · 自有山海',
    subtitle: '从未走进那场人潮汹涌的考场，却在冬夜的晚风里，早早走上了属于自己的人生路。',
    artUrl: './art/ending_beyond_exam.webp?v=1',
    artAlt: '提灯独行雪夜校园的旅人与小猫 · 淡彩手绘',
    story:
      '那个冬天，整栋楼似乎都在倒计时同一场考试，但他们从一开始就没有点开过报名页面。当所有人挤在自习室里追逐同一个标准答案时，有人在 205 的夜风里修好了十台旧收音机，录下整座校园细碎的雨声与笑声；有人提着一盏小灯穿过落雪的银杏道，沿着河堤记录冬候鸟的足迹，并在春暖前与三两好友在老街巷口开起了一间亮着暖黄小灯的旧书与手作铺。没有准考证，也没有上岸与落榜——可当推门迎进第一阵晚风、手心握着自己亲手点亮的灯火时，他们比谁都笃定：这一生，本就该由自己走过。',
    sublimationTitle: '终章余韵 · 写给远行的人',
    sublimationArtUrl: KARL_BUSHBY_SUBLIMATION.artUrl,
    sublimationArtAlt: KARL_BUSHBY_SUBLIMATION.artAlt,
    sublimationCaption: KARL_BUSHBY_SUBLIMATION.caption,
    sublimationParagraphs: [],
    useBushbySublimation: true,
    unlockHint: '多驻足在 203 / 205 / 301 考试之外的人间烟火里'
  }
])

/**
 * Resolve which of the 3 life-path endings matches the player's actual choices, bonds & warmth.
 * @param {{
 *   endingId?: string,
 *   bondRoomId?: number,
 *   totalWarmth?: number,
 *   stampsEarned?: number,
 *   choices?: Array<{ roomId?: number, choiceId?: string, label?: string }>,
 *   residentBonds?: Record<string, number>
 * }} [run]
 */
export function resolveLifeEnding(run = {}) {
  const choices = Array.isArray(run.choices) ? run.choices : []
  const eid = run.endingId || ''
  const bond = Number(run.bondRoomId) || deepestBondRoom(run.residentBonds || {}, choices) || 102
  const warmth = Number(run.totalWarmth) || 0
  const stamps = Number(run.stampsEarned) || 0

  let examChoices = 0
  let lifeChoices = 0
  let aCount = 0
  let bCount = 0
  for (const ch of choices) {
    const rid = Number(ch && ch.roomId)
    if (rid === 304 || rid === 406) examChoices += 1
    else if (rid === 102 || rid === 203 || rid === 205 || rid === 301) lifeChoices += 1
    if (ch && ch.choiceId === 'A') aCount += 1
    else if (ch && ch.choiceId === 'B') bCount += 1
  }

  // 1. Beyond exam: player gravitated toward non-exam campus life rooms (203/205/301/102)
  //    or unlocked stargazer/harmony Resonance paths
  if (choices.length > 0) {
    if (
      (lifeChoices >= 2 && lifeChoices > examChoices) ||
      (examChoices === 0 && (bond === 203 || bond === 205 || bond === 301)) ||
      (eid === 'ENDING_C_STARGAZER' && examChoices === 0) ||
      eid === 'ENDING_D_HARMONY'
    ) {
      return LIFE_ENDINGS[2] // beyond_exam
    }
  } else if (eid === 'ENDING_C_STARGAZER' || eid === 'ENDING_D_HARMONY' || bond === 406 || bond === 205) {
    return LIFE_ENDINGS[2] // beyond_exam (summary-only backward compatibility)
  }

  // 2. Unadmitted peace: player consistently chose gentler "release / rest" (B) over pushing forward
  if (choices.length >= 2 && bCount > aCount) {
    return LIFE_ENDINGS[1] // unadmitted_peace
  }

  // 3. Admitted spring: steady companionship with 304/406 or earnest care (A-leaning / high warmth/stamps)
  if (
    (examChoices >= 1 && aCount >= bCount && (stamps >= 3 || warmth >= 200)) ||
    eid === 'ENDING_E_DAWN' ||
    (eid === 'ENDING_A_WARMTH' && bCount <= aCount) ||
    (choices.length === 0 && (stamps >= 5 || warmth >= 300))
  ) {
    return LIFE_ENDINGS[0] // admitted
  }

  return LIFE_ENDINGS[1] // unadmitted_peace
}

/**
 * Build a personalized 4-page illustrated storybook for the player's earned life ending.
 * @param {any} [run]
 * @param {{ fromRoom?: string, salutation?: string, body?: string, sign?: string } | null} [letter]
 */
export function buildEndingStorybook(run = {}, letter = null) {
  const choices = Array.isArray(run.choices) ? run.choices : []
  const bondRoomId = Number(run.bondRoomId) || deepestBondRoom(run.residentBonds || {}, choices) || 102
  const res = RESIDENT_BY_ROOM[bondRoomId] || RESIDENTS[0]
  const ending = resolveLifeEnding({ ...run, bondRoomId })

  let examChoices = 0
  let lifeChoices = 0
  let aCount = 0
  let bCount = 0
  for (const ch of choices) {
    const rid = Number(ch && ch.roomId)
    if (rid === 304 || rid === 406) examChoices += 1
    else if (rid === 102 || rid === 203 || rid === 205 || rid === 301) lifeChoices += 1
    if (ch && ch.choiceId === 'A') aCount += 1
    else if (ch && ch.choiceId === 'B') bCount += 1
  }

  const lastChoiceForBond = [...choices].reverse().find(c => Number(c && c.roomId) === bondRoomId && c.label)
  const sampleChoice = lastChoiceForBond || choices[choices.length - 1] || null
  const litTotal = Number(run.litTotal) || 0

  let reason = ''
  if (ending.id === 'admitted') {
    reason = examChoices >= 1
      ? `你在 304 与 406 的备考灯火下给出了沉稳回应，没有让他们靠熬夜透支自己——这份恰到好处的陪伴，汇成了次年春天的如愿以偿。`
      : `三夜里你攒下了足够笃定的暖意（共点亮 ${litTotal} 扇窗），整栋楼记住了你在寒夜里守住的那盏长明灯。`
  } else if (ending.id === 'beyond_exam') {
    reason = lifeChoices >= 2
      ? `你没有把目光只停在倒计时上，而是多次走进了 ${res.roomId} 室等考场之外的人间烟火里——原来山海本就在标准答案以外。`
      : `你与 ${res.name} 在夜风里接上了最默契的频率，在热热闹闹的日常里提前找到了属于自己的路。`
  } else {
    reason = bCount > aCount
      ? `你在岔路口多次替他们选了“先松一口气、体面停一停”，所以当那扇窄门合上时，风把整片旷野吹到了你们眼前。`
      : `冬夜巡完，你留住了一份不急不躁的从容——有些路就算绕个弯再走，天也一样会亮。`
  }

  const recapFirst = litTotal > 0
    ? `这三晚你点亮了 ${litTotal} 扇夜窗，在 ${res.roomId} 室「${res.name}」门前停留最久。`
    : `研思楼的三夜灯影落下，${res.roomId} 室「${res.name}」的窗一直记得你的脚步声。`
  const recapSecond = sampleChoice && sampleChoice.label
    ? `那晚你替 ${sampleChoice.roomId || res.roomId} 室选下的「${sampleChoice.label}」，悄悄改写了接下来半年的春天：`
    : reason

  const p1Paras = sampleChoice && sampleChoice.label
    ? [recapFirst, recapSecond, reason]
    : [recapFirst, reason]

  const finalLetter = (letter && letter.body)
    ? letter
    : buildOfflineEpilogue({
      endingId: run.endingId || 'ENDING_B_COMPANION',
      bondRoomId,
      path: run.path || (bCount > aCount ? 'B' : 'A'),
      totalWarmth: run.totalWarmth,
      litTotal
    }).letter

  const subParas = ending.useBushbySublimation
    ? KARL_BUSHBY_SUBLIMATION.paragraphs
    : (ending.sublimationParagraphs || [])

  const pages = [
    {
      key: 'prologue',
      stepLabel: '序 · 冬夜回响',
      nextLabel: '翻开次年春天 →',
      kicker: `你停驻最久的窗口 · ${res.resident}`,
      title: '你走过的这三个夜晚',
      subtitle: sampleChoice && sampleChoice.label ? `「${sampleChoice.label}」成为那夜的转折点` : '每一扇亮起的窗，都会在春天回信',
      artUrl: getMainStoryArtForRoom(bondRoomId),
      artAlt: `${res.name} 的深夜灯火 · 淡彩手绘`,
      caption: '',
      paragraphs: p1Paras,
      letter: null,
      bondRoomId
    },
    {
      key: 'ending',
      stepLabel: '章 · 次年春光',
      nextLabel: '读终章余韵 →',
      kicker: ending.badge,
      title: ending.title,
      subtitle: ending.subtitle,
      artUrl: ending.artUrl,
      artAlt: ending.artAlt,
      caption: '',
      paragraphs: [ending.story],
      letter: null,
      bondRoomId
    },
    {
      key: 'sublimation',
      stepLabel: '韵 · 终章余韵',
      nextLabel: '拆开窗边来信 →',
      kicker: ending.sublimationTitle || '终章余韵',
      title: ending.useBushbySublimation ? '用你喜欢的方式度过一生' : '春山在望，这一次可以慢慢走了',
      subtitle: '',
      artUrl: ending.sublimationArtUrl,
      artAlt: ending.sublimationArtAlt,
      caption: ending.sublimationCaption,
      paragraphs: subParas,
      isQuoteTone: true,
      letter: null,
      bondRoomId
    },
    {
      key: 'letter',
      stepLabel: '信 · 窗边寄语',
      nextLabel: '收好今夜留念 →',
      kicker: '三月风暖 · 留给你的纸条',
      title: `${res.name} 从 ${res.roomId} 室寄来的信`,
      subtitle: '',
      artUrl: './art/ending_spring_letter.webp?v=1',
      artAlt: '初春窗台上的火漆信笺与暖茶 · 淡彩手绘',
      caption: '',
      paragraphs: [],
      letter: finalLetter,
      bondRoomId
    }
  ]

  return { ending, reason, bondRoomId, pages }
}

export { ENDING_BY_ID, ENDINGS, MOOD_TOKENS, INDEX_TO_ROOM }
