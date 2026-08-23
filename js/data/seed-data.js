// ============ 内置资料库数据 ============
// 首次运行时自动播种进数据库；用户在软件里编辑后，修改的是数据库里的副本。
// 想要扩充目的地：在这里加一条 DESTINATIONS 和对应的 8 条 GUIDE_ARTICLES。

// 每个目的地资料库的 8 个栏目
export const SECTIONS = [
  { key: 'visa', title: '签证与入境' },
  { key: 'power', title: '插座与电压' },
  { key: 'money', title: '货币与支付' },
  { key: 'language', title: '语言与常用语' },
  { key: 'transit', title: '市内交通' },
  { key: 'customs', title: '习俗与禁忌' },
  { key: 'safety', title: '安全提示' },
  { key: 'network', title: '通讯与网络' },
];

// 目的地列表（flag 是国旗表情，在资料库首页显示）
export const DESTINATIONS = [
  { key: 'JP', name: '日本', flag: '🇯🇵' },
  { key: 'KR', name: '韩国', flag: '🇰🇷' },
  { key: 'TH', name: '泰国', flag: '🇹🇭' },
  { key: 'SG', name: '新加坡', flag: '🇸🇬' },
  { key: 'MY', name: '马来西亚', flag: '🇲🇾' },
  { key: 'ID', name: '印尼', flag: '🇮🇩' },
  { key: 'VN', name: '越南', flag: '🇻🇳' },
  { key: 'HK', name: '香港', flag: '🇭🇰' },
  { key: 'MO', name: '澳门', flag: '🇲🇴' },
  { key: 'TW', name: '台湾', flag: '🇨🇳' },
];

// 各目的地注意事项内容（每栏目2-4句实用信息，政策可能变化，出发前请以官方最新信息为准）
export const GUIDE_ARTICLES = [
  // ---------- 日本 ----------
  { id: 'JP_visa', destKey: 'JP', sectionKey: 'visa', content: '中国公民赴日旅游需提前办理旅游签证，一般通过使领馆指定的代办机构申请，通常需要护照、照片、在职/在读证明、资产证明等材料。办理需要一定时间，建议出发前至少提前1个月提交申请。' },
  { id: 'JP_power', destKey: 'JP', sectionKey: 'power', content: '电压100V，频率50/60Hz。插座为A型（两脚扁平），中国的两脚插头可直接使用，三脚插头需要转换器。' },
  { id: 'JP_money', destKey: 'JP', sectionKey: 'money', content: '货币为日元（JPY）。大城市刷卡和电子支付已普及，但神社、小店铺、出租车常只收现金，建议随身携带适量现金。便利店的ATM一般支持银联卡取现。' },
  { id: 'JP_language', destKey: 'JP', sectionKey: 'language', content: '官方语言为日语。常用语：こんにちは（你好）、ありがとう（谢谢）、すみません（不好意思/劳驾）、いくらですか（多少钱）。大城市的车站、商场多有中文标识。' },
  { id: 'JP_transit', destKey: 'JP', sectionKey: 'transit', content: '地铁和JR覆盖主要城市，建议购买西瓜卡（Suica）或ICOCA交通卡，乘车购物都方便。出租车较贵。可用谷歌地图或"乘换案内"查询换乘路线。' },
  { id: 'JP_customs', destKey: 'JP', sectionKey: 'customs', content: '不在电车上打电话，公共场所保持安静。进入榻榻米房间需脱鞋。泡温泉前先洗净身体，部分温泉谢绝有纹身者入内。不用筷子传递食物。' },
  { id: 'JP_safety', destKey: 'JP', sectionKey: 'safety', content: '治安良好，但日本地震多发，入住后先确认逃生路线。台风季出行前留意天气预警。重要证件随身保管。报警电话110，火警/急救119。' },
  { id: 'JP_network', destKey: 'JP', sectionKey: 'network', content: '可在机场或网店提前购买上网卡或租用随身WiFi。公共场所免费WiFi不如国内普及，建议行前备好网络方案。' },

  // ---------- 韩国 ----------
  { id: 'KR_visa', destKey: 'KR', sectionKey: 'visa', content: '中国公民赴韩一般需提前办理签证（济州岛免签）。可通过个人或旅行社申请，单次旅游签证通常有效期3个月。建议随身携带返程机票和酒店预订单备查。' },
  { id: 'KR_power', destKey: 'KR', sectionKey: 'power', content: '电压220V。插座为F型（两个圆孔），中国插头需要转换器。' },
  { id: 'KR_money', destKey: 'KR', sectionKey: 'money', content: '货币为韩元（KRW）。刷卡普及率高，但路边摊、传统市场需现金。机场、明洞等地的换钱所汇率通常较好。' },
  { id: 'KR_language', destKey: 'KR', sectionKey: 'language', content: '官方语言为韩语。常用语：안녕하세요（你好）、감사합니다（谢谢）、얼마예요（多少钱）。热门旅游区部分店员会简单中文。' },
  { id: 'KR_transit', destKey: 'KR', sectionKey: 'transit', content: '首尔地铁四通八达，T-money卡地铁公交通用，便利店即可购买充值。打车可用Kakao T叫车。注意地铁末班车约23:30，别错过。' },
  { id: 'KR_customs', destKey: 'KR', sectionKey: 'customs', content: '对长辈注意礼仪，接递物品用双手。进屋脱鞋。餐桌礼仪：等长辈先动筷。公共场合保持安静。' },
  { id: 'KR_safety', destKey: 'KR', sectionKey: 'safety', content: '治安总体良好。明洞、东大门等人流密集处注意保管财物，防扒手。报警电话112，急救119。' },
  { id: 'KR_network', destKey: 'KR', sectionKey: 'network', content: '机场可租随身WiFi或购买预付SIM卡。韩国公共WiFi较普及，咖啡馆、商场多有免费网络。' },

  // ---------- 泰国 ----------
  { id: 'TH_visa', destKey: 'TH', sectionKey: 'visa', content: '中国公民赴泰旅游可办理落地签（需照片、返程机票、住宿证明，可能抽查现金），也可提前办电子签。落地签柜台排队时间可能较长，旺季建议提前办好电子签。' },
  { id: 'TH_power', destKey: 'TH', sectionKey: 'power', content: '电压220V。插座为A/B型混合（两脚扁平，部分带圆孔），中国两脚插头多数可用，三脚插头需转换器。' },
  { id: 'TH_money', destKey: 'TH', sectionKey: 'money', content: '货币为泰铢（THB）。商场、便利店可刷卡，夜市、街边摊用现金。入境可能抽查携带现金（个人约2万泰铢等值），建议备些现金。' },
  { id: 'TH_language', destKey: 'TH', sectionKey: 'language', content: '官方语言为泰语。常用语：สวัสดี（你好）、ขอบคุณ（谢谢）、เท่าไหร่（多少钱）。旅游区英语基本可沟通。' },
  { id: 'TH_transit', destKey: 'TH', sectionKey: 'transit', content: '曼谷推荐BTS轻轨/MRT地铁避开堵车，打车用Grab方便。清迈以双条车、突突车为主，上车前谈好价格。' },
  { id: 'TH_customs', destKey: 'TH', sectionKey: 'customs', content: '尊重王室，不要议论王室成员。进入寺庙着装需遮肩及膝，进门脱鞋。不可摸他人头部，用脚指物不礼貌。' },
  { id: 'TH_safety', destKey: 'TH', sectionKey: 'safety', content: '注意交通安全，摩托车事故多发，租摩托务必戴头盔。水上活动选择正规公司。电子烟在泰国属违禁品，勿携带。' },
  { id: 'TH_network', destKey: 'TH', sectionKey: 'network', content: '机场购买Happy卡或AIS预付卡，7天流量套餐很实惠。酒店WiFi普遍。' },

  // ---------- 新加坡 ----------
  { id: 'SG_visa', destKey: 'SG', sectionKey: 'visa', content: '中国公民需提前办理电子签证（e-Visa），一般通过授权旅行社申请，约3-5个工作日出签。出发前确认护照有效期6个月以上。' },
  { id: 'SG_power', destKey: 'SG', sectionKey: 'power', content: '电压230V。插座为G型（三脚方形，与香港相同），需要转换器。' },
  { id: 'SG_money', destKey: 'SG', sectionKey: 'money', content: '货币为新加坡元（SGD）。电子支付普及，但部分小贩中心只收现金。银联卡在主要商户可用。' },
  { id: 'SG_language', destKey: 'SG', sectionKey: 'language', content: '官方语言为英语、华语、马来语、泰米尔语。多数场合华语可沟通，非常方便。' },
  { id: 'SG_transit', destKey: 'SG', sectionKey: 'transit', content: '地铁（MRT）覆盖广，可购买EZ-Link卡。公交不报站，需自己留意。打车用Grab。' },
  { id: 'SG_customs', destKey: 'SG', sectionKey: 'customs', content: '法律严格：乱丢垃圾、横穿马路罚款很重。禁售口香糖。公共场所禁烟，地铁内禁止饮食。' },
  { id: 'SG_safety', destKey: 'SG', sectionKey: 'safety', content: '治安极好。注意防晒，午后常有雷阵雨，出门带伞。报警电话999，急救995。' },
  { id: 'SG_network', destKey: 'SG', sectionKey: 'network', content: '购买预付SIM卡需护照实名登记。全岛有Wireless@SG免费公共WiFi，连接方便。' },

  // ---------- 马来西亚 ----------
  { id: 'MY_visa', destKey: 'MY', sectionKey: 'visa', content: '近年对中国公民实行免签政策，出发前确认最新时效与要求（如是否需要提前填写电子入境卡）。入境需护照有效期6个月以上。' },
  { id: 'MY_power', destKey: 'MY', sectionKey: 'power', content: '电压240V。插座为G型（三脚方形），需要转换器。' },
  { id: 'MY_money', destKey: 'MY', sectionKey: 'money', content: '货币为马来西亚林吉特（MYR）。城市刷卡普及，市集小店用现金。银联取现方便。' },
  { id: 'MY_language', destKey: 'MY', sectionKey: 'language', content: '官方语言为马来语，华语在华人区可通。常用语：terima kasih（谢谢）。' },
  { id: 'MY_transit', destKey: 'MY', sectionKey: 'transit', content: '吉隆坡用LRT/MRT轨道交通，打车用Grab价格实惠。槟城、马六甲老城区适合步行+打车。' },
  { id: 'MY_customs', destKey: 'MY', sectionKey: 'customs', content: '伊斯兰教国家：进入清真寺需着装得体，女性一般需遮头。斋月期间白天公共场所勿饮食。左手被视为不洁，接递物品用右手。' },
  { id: 'MY_safety', destKey: 'MY', sectionKey: 'safety', content: '整体安全，注意保管财物，避免深夜独行偏远地区。海岛游玩留意警示旗，服从景区管理。' },
  { id: 'MY_network', destKey: 'MY', sectionKey: 'network', content: '机场购买Digi/Maxis预付卡，流量便宜。酒店WiFi普遍。' },

  // ---------- 印尼 ----------
  { id: 'ID_visa', destKey: 'ID', sectionKey: 'visa', content: '巴厘岛等主要口岸对中国公民免签或落地签（政策时有调整，出发前确认）。入境可能抽查返程机票和酒店订单。' },
  { id: 'ID_power', destKey: 'ID', sectionKey: 'power', content: '电压220V。插座为C/F型（两个圆孔），需要转换器。' },
  { id: 'ID_money', destKey: 'ID', sectionKey: 'money', content: '货币为印尼盾（IDR），面额很大，付款时注意数零。酒店商场可刷卡，市集小贩用现金。在正规换汇点兑换。' },
  { id: 'ID_language', destKey: 'ID', sectionKey: 'language', content: '官方语言为印尼语。常用语：terima kasih（谢谢）、berapa（多少钱）。旅游区英语可用。' },
  { id: 'ID_transit', destKey: 'ID', sectionKey: 'transit', content: '巴厘岛无地铁，出行靠包车、打车（Grab/Gojek）或租摩托（需国际驾照）。雅加达堵车严重，出行预留时间。' },
  { id: 'ID_customs', destKey: 'ID', sectionKey: 'customs', content: '多数地区信仰伊斯兰教（巴厘岛为印度教）：参观寺庙着装遮肩及膝，勿踩踏地面祭祀供品。左手接物不礼貌。' },
  { id: 'ID_safety', destKey: 'ID', sectionKey: 'safety', content: '注意防晒和防蚊（登革热）。水上项目选择正规运营商并穿救生衣。保管好护照。报警电话110。' },
  { id: 'ID_network', destKey: 'ID', sectionKey: 'network', content: '购买Telkomsel预付卡，信号较好。部分偏远海岛信号弱，提前下载离线地图。' },

  // ---------- 越南 ----------
  { id: 'VN_visa', destKey: 'VN', sectionKey: 'visa', content: '中国公民赴越需签证，可办电子签（e-Visa）或落地签批文。电子签一般3-5个工作日，建议提前办理。' },
  { id: 'VN_power', destKey: 'VN', sectionKey: 'power', content: '电压220V。插座为A/C型混合（两脚扁平或两圆孔），中国两脚插头多数可用。' },
  { id: 'VN_money', destKey: 'VN', sectionKey: 'money', content: '货币为越南盾（VND），面额大需注意。现金为主，酒店商场可刷卡。在正规兑换点换汇，谨防假币。' },
  { id: 'VN_language', destKey: 'VN', sectionKey: 'language', content: '官方语言为越南语。常用语：xin chào（你好）、cảm ơn（谢谢）。旅游区英语基本可沟通。' },
  { id: 'VN_transit', destKey: 'VN', sectionKey: 'transit', content: '摩托车非常多，过马路保持匀速、别突然停下。打车用Grab方便便宜。河内老城区适合步行。' },
  { id: 'VN_customs', destKey: 'VN', sectionKey: 'customs', content: '参观胡志明陵等场所着装庄重。进屋脱鞋。不要用脚指物或指人。' },
  { id: 'VN_safety', destKey: 'VN', sectionKey: 'safety', content: '飞车抢包时有发生，手机相机勿在马路边外露。出租车选择正规公司（如Mai Linh、Vinasun）。报警电话113。' },
  { id: 'VN_network', destKey: 'VN', sectionKey: 'network', content: '购买Viettel预付卡，流量便宜。咖啡店、酒店WiFi普遍。' },

  // ---------- 香港 ----------
  { id: 'HK_visa', destKey: 'HK', sectionKey: 'visa', content: '内地居民赴港需港澳通行证及有效签注。经香港过境前往第三国，可凭护照+机票免签停留7天。' },
  { id: 'HK_power', destKey: 'HK', sectionKey: 'power', content: '电压220V。插座为G型（三脚方形），需要转换器。' },
  { id: 'HK_money', destKey: 'HK', sectionKey: 'money', content: '货币为港元（HKD）。八达通卡坐车购物通用，非常方便。部分老店只收现金。支付宝/微信在主流商户可用。' },
  { id: 'HK_language', destKey: 'HK', sectionKey: 'language', content: '粤语为主，普通话基本可通。常用语：唔該（劳驾/谢谢）、多谢（谢谢）。' },
  { id: 'HK_transit', destKey: 'HK', sectionKey: 'transit', content: '地铁（MTR）覆盖全港，用八达通最方便。天星小轮渡维港性价比高。出租车较贵，过海隧道需加费。' },
  { id: 'HK_customs', destKey: 'HK', sectionKey: 'customs', content: '公共场所禁烟严格，罚款高。地铁内饮食会罚款。讲究排队，勿插队。多数餐厅账单已含10%服务费。' },
  { id: 'HK_safety', destKey: 'HK', sectionKey: 'safety', content: '治安良好。台风天注意"风球"预警，八号风球时商铺停业、交通停运，提前安排行程。报警电话999。' },
  { id: 'HK_network', destKey: 'HK', sectionKey: 'network', content: '便利店可买预付SIM，或开通手机漫游。港铁、商场免费WiFi较普及。' },

  // ---------- 澳门 ----------
  { id: 'MO_visa', destKey: 'MO', sectionKey: 'visa', content: '内地居民赴澳需港澳通行证及澳门签注。经澳门过境前往第三国，可凭护照+机票免签停留。' },
  { id: 'MO_power', destKey: 'MO', sectionKey: 'power', content: '电压220V。插座为G型（三脚方形，与香港相同），需要转换器。' },
  { id: 'MO_money', destKey: 'MO', sectionKey: 'money', content: '货币为澳门元（MOP），港元通用（部分商家不补水）。现金与刷卡均普及，赌场只收现金或筹码。' },
  { id: 'MO_language', destKey: 'MO', sectionKey: 'language', content: '粤语为主，普通话基本可通。常用语：多谢（谢谢）、几多钱（多少钱）。' },
  { id: 'MO_transit', destKey: 'MO', sectionKey: 'transit', content: '澳门半岛不大，步行+免费赌场接驳巴士是主流玩法。公交单程6澳门元。半岛到路氹出租车约15-20分钟。' },
  { id: 'MO_customs', destKey: 'MO', sectionKey: 'customs', content: '赌场禁止21岁以下人士进入，场内禁止拍照。公共场所禁烟。' },
  { id: 'MO_safety', destKey: 'MO', sectionKey: 'safety', content: '治安良好。注意防晒。报警电话999。' },
  { id: 'MO_network', destKey: 'MO', sectionKey: 'network', content: '可购买本地运营商预付卡（如CTM），或开通漫游。多数酒店商场有免费WiFi。' },

  // ---------- 台湾 ----------
  { id: 'TW_visa', destKey: 'TW', sectionKey: 'visa', content: '大陆居民赴台需办理《大陆居民往来台湾通行证》及入台证，个人游开放情况以最新政策为准，出发前务必确认。' },
  { id: 'TW_power', destKey: 'TW', sectionKey: 'power', content: '电压110V。插座为A型（两脚扁平），中国两脚插头可用，三脚插头需转换器。' },
  { id: 'TW_money', destKey: 'TW', sectionKey: 'money', content: '货币为新台币（TWD）。现金为主，夜市只收现金。便利店ATM（如中国信托、台新）支持银联取现。悠游卡坐车购物通用。' },
  { id: 'TW_language', destKey: 'TW', sectionKey: 'language', content: '普通话通用，闽南语也常见，交流没有障碍。' },
  { id: 'TW_transit', destKey: 'TW', sectionKey: 'transit', content: '台北捷运+公交方便，悠游卡通用。高铁贯穿西线（台北-高雄约1.5小时）。打车起步价较便宜。' },
  { id: 'TW_customs', destKey: 'TW', sectionKey: 'customs', content: '进庙宇着装得体。夜市讲究排队。公共场所保持安静，捷运内禁止饮食。' },
  { id: 'TW_safety', destKey: 'TW', sectionKey: 'safety', content: '治安良好。夏季多台风，台风天避免外出，留意停班停课公告。报警电话110，急救119。' },
  { id: 'TW_network', destKey: 'TW', sectionKey: 'network', content: '机场购买预付卡（中华电信/远传/台湾大哥大），需通行证+入台证双证件实名。公共场所免费WiFi（iTaiwan）覆盖广。' },
];

// 通用行前清单模板：新建行程时自动复制到该行程
export const CHECKLIST_TEMPLATE = [
  { title: '护照/身份证/通行证（检查有效期6个月以上）' },
  { title: '签证/签注（打印一份备用）' },
  { title: '机票行程单、酒店预订单（打印或截图）' },
  { title: '现金 + 银行卡（银联/Visa/Master）' },
  { title: '转换插头/插线板' },
  { title: '手机及充电器、充电宝' },
  { title: '上网卡/随身WiFi' },
  { title: '常用药品（感冒、肠胃、创可贴等）' },
  { title: '洗漱用品、防晒霜' },
  { title: '换洗衣物（提前查当地天气）' },
  { title: '雨伞/雨衣' },
  { title: '重要证件拍照存档 + 购买旅行保险' },
];
