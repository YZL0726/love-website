// 心动日记 2.0 高级定制版。右键用记事本打开，保留英文引号、逗号和括号。
window.LOVE = {
  // 1. 基本信息。左边是写信人，右边是收信人。
  names: ["林屿", "沈念"],
  siteName: "心动日记",
  pageTitle: "{1} & {2} · 心动日记 2.0 高级定制版",
  start: "2023-05-20 18:30:00",  // 北京时间，24 小时制
  cover: "images/cover.jpg",
  headline: "Our Love Story",
  quote: "人海漫漫，遇见你是我最美的幸运。",
  ending: "故事还很长，我们慢慢写。",

  // 功能开关。true 表示开启，false 表示关闭（不带引号）。
  features: {
    intro: true, unlock: true, fireworks: true, typing: true,
    music: true, autoplay: true, effects: true, reducedMotion: false,
    album: true, story: true, dates: true, letter: true,
  },
  // 仅用于仪式感，不能保护隐私。密码为四位数字，保留引号和开头的 0。
  password: "0520",
  welcome: {
    background: "images/blossom.jpg", envelope: "images/seal.jpg",
    heading: "有一封属于你的信", subtitle: "For You", prompt: "轻触蜡封，开启我们的故事",
    unlockTitle: "还记得那一天吗？", hint: "输入我们在一起的月和日", error: "再想想，那天是几月几号呢？",
  },
  theme: {
    ink: "#55373a", rose: "#b84e67", light: "#ed98a8", cream: "#fffbf6",
    blush: "#ffe8e9", champagne: "#fbefde", gold: "#aa7340",
  },
  slideSeconds: 5,       // 相册每张停留的秒数
  typingMs: 85,          // 每个字的间隔，越小越快
  // 内置三首原创合成曲。如需替换，把有权使用的 MP3 放入项目，填入 file，例如 "music/01.mp3"。
  music: {
    volume: 35,          // 0 至 100
    tracks: [
      { title: "樱花来信", melody: "sakura", file: "" },
      { title: "日落之前", melody: "sunset", file: "" },
      { title: "晚安，月亮", melody: "moon", file: "" },
    ],
  },

  // 2. 相册。可以直接换掉 images 中同名照片，也可以复制一整行添加新照片。
  photos: [
    { file: "images/01.jpg", title: "把春天送给你", date: "2024-03-30", alt: "樱花树下，我们捧着郁金香相视而笑" },
    { file: "images/02.jpg", title: "私奔到海边", date: "2023-08-12", alt: "晴天的海岸，我们牵着手奔向海浪" },
    { file: "images/03.jpg", title: "周末的老位子", date: "2023-04-09", alt: "靠窗的木桌上，两杯拿铁和一块草莓蛋糕" },
    { file: "images/04.jpg", title: "夏天的风", date: "2024-05-20", alt: "在开满白花的草地上，我背着你大笑" },
    { file: "images/05.jpg", title: "日落时分的约定", date: "2023-05-20", alt: "我们靠在一起，看太阳落进湖面" },
    { file: "images/06.jpg", title: "一起等来的初雪", date: "2024-12-14", alt: "飘雪的街头，我们裹着围巾拥抱" },
  ],

  // 3. 恋爱故事。photo 填相册里照片的序号，从 1 开始。
  stories: [
    { date: "2023-04-09", title: "初遇，靠窗的那张桌子", photo: 3,
      text: "咖啡馆只剩一个空位，你问我可不可以拼桌。那天下午，我们从一本读到一半的书，聊到店员把门口的招牌收了起来。" },
    { date: "2023-05-20", title: "从今天起，是我们", photo: 5,
      text: "我把那句话在心里练习了一路。夕阳快要落进湖里的时候，你先把手伸了过来，笑着说，明天也来接我吧。" },
    { date: "2023-08-12", title: "第一次一起去看海", photo: 2,
      text: "为了看日出，我们定了五个闹钟，结果一个也没听见。等我们赤脚跑到海边，阳光已经把整片海晒成了蓝宝石。" },
    { date: "2024-05-20", title: "一周年，晴", photo: 4,
      text: "你带了相机，我带了三明治。回家翻照片，最喜欢的那张拍糊了，可光是看着它，就能听见我们俩的笑声。" },
  ],

  // 4. 恋爱纪念日自动使用上面的开始日期。生日只改月和日。
  // {1} 和 {2} 会变成上面的两个人名。可以复制生日那一行添加其他纪念日。
  anniversaries: [
    { name: "恋爱纪念日", date: "start", icon: "heart" },
    { name: "{1}的生日", date: "09-16", icon: "cake" },
    { name: "{2}的生日", date: "02-08", icon: "gift" },
  ],

  // 5. 情书。称呼和落款会自动加上上面的姓名。
  letter: {
    date: "2025-05-20",
    paragraphs: [
      "今天回家的路上，我又绕去了我们初遇的那家咖啡馆。靠窗的桌子还在，桌上换了一小束粉玫瑰。我坐下来，决定给你写一封信。",
      "刚认识你的时候，我总想带你去很远的地方。后来才发现，我最盼着的，是下班时你发来的那句“到楼下啦”。我们一起去买菜，为了晚饭吃什么讨论一路，最后还是拐进了那家面馆。",
      "如果好多年以后，你再读到这封信，记得叫上我。我们再去湖边坐一坐，等太阳落山。那句当年没来得及说完的话，我想再讲给你听。",
      "我喜欢你。明天也想去接你。"
    ],
    signature: "一直爱你的",
  },

  // 6. 各栏目名称和按钮文字
  labels: {
    fireworks: "送你一场烟花", showAll: "显示全部文字", skip: "跳过动画",
    home: "首页", album: "甜蜜相册", story: "恋爱故事", dates: "纪念日", letter: "专属情书",
    together: "我们已经在一起", explore: "翻开我们的故事", open: "拆开情书", close: "收起情书",
    albumEn: "Our Album", storyEn: "Our Journey", datesEn: "Special Days", letterEn: "Love Letter"
  }
};
