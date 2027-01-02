(() => {
  // English source, Japanese, Simplified Chinese. Keep variable tokens in both translations.
  const labels = `
Peaceful Seas|穏やかな海|平静之海
Anchorage, 2052|2052年のアンカレッジ|安克雷奇，2052年
Memories of a Fading Twilight|薄れゆく黄昏の記憶|暮色渐逝的回忆
Flowing Currents|流れる潮|涌动的洋流
The Founding of Pacifica|パシフィカの建国|帕西菲卡的建立
Qingdao, 2033|2033年の青島|青岛，2033年
Sather Gate|セイザー門|萨瑟门
Vault of the Ledger Keepers|帳簿管理人の金庫|账簿保管人的金库
The Great American Plague, 2041|2041年のアメリカ大疫病|美国大瘟疫，2041年
Envoy of Chaos|混沌の使者|混沌使者
Lost Civilization of the Old Age|旧時代の失われた文明|旧时代失落的文明
Whiteboard Drawings|ホワイトボードの絵|白板上的画
The Chihuahuan Desert|チワワ砂漠|奇瓦瓦沙漠
The Shores of La Helena|ラ・エレナの海岸|拉海伦娜海岸
+ZXQ0QXZ permanent Fate|運命値が永続的に+ZXQ0QXZ|永久获得ZXQ0QXZ点命运值
Investments: ZXQ0QXZ · +ZXQ1QXZ permanent Fate|投資ZXQ0QXZ回・運命値が永続的に+ZXQ1QXZ|投资ZXQ0QXZ次 · 永久获得ZXQ1QXZ点命运值
+ZXQ0QXZ permanent Fate from Sandoman.|サンドマンの効果で運命値が永続的に+ZXQ0QXZ。|桑多曼使此牌永久获得ZXQ0QXZ点命运值。
The Tipping Point|転換点|临界点
The Tipping Point cannot be entered on turns 16–20.|第16～20ターンは「転換点」に変更できません。|第16至20回合无法切换到“临界点”。
The Moscow Protest cannot be changed away from once Turn 16 begins.|第16ターン以降は「モスクワ抗議活動」から他の風景に変更できません。|第16回合开始后无法将“莫斯科抗议”换成其他场景。
This card has been on the field for ZXQ0QXZ turn.|このカードが場に出てからZXQ0QXZターン経過しました。|此牌已在场上停留ZXQ0QXZ回合。
This card has been on the field for ZXQ0QXZ turns.|このカードが場に出てからZXQ0QXZターン経過しました。|此牌已在场上停留ZXQ0QXZ回合。
Place on Board|場に出す|放置到场上
ASSIGN ORDER|軍令を出す|下达军令
ORDER ASSIGNED|軍令発令済み|已下达军令
Play for myself|自分で使う|自己使用
That ally is choosing a card|その味方はカードを選択中です|该队友正在选牌
Switch allied hand|味方の手札を切り替える|切换队友手牌
View the next ally and their status effects|次の味方とその状態効果を表示|查看下一名队友及其状态效果
Allies who have ended their turn|ターンを終了した味方|已结束回合的队友
Gorilla Poop|ゴリラのフン|大猩猩的粪便
Disgusting!|くさい！|真恶心！
Brave and Gentle|勇敢で優しい|勇敢而温柔
Fate differences in zones inflict no Morale Damage. Morale Damage from card effects is still inflicted.|各ゾーンの運命値の差による士気ダメージは発生しない。カード効果による士気ダメージは通常通り発生する。|区域命运值之差不会造成士气伤害。卡牌效果仍会造成士气伤害。
Whichever player has consolidated more times by the end of turn 14 gains 24 Fate in any zone they choose.|第14ターン終了時、統合回数が多いプレイヤーは好きなゾーン1つの運命値を24増やす。|第14回合结束时，合并次数较多的玩家可任选一个区域，使其命运值增加24点。
Every time you consolidate a card, pay 8 Morale.|カードを統合するたび、士気を8支払う。|每次合并卡牌时，支付8点士气。
Whenever you activate a search card effect, afterward search your deck for an additional Supporter and add it to your hand. You may set that Supporter for free.|カードのサーチ効果を発動するたび、解決後にデッキからさらにサポーター1枚を探して手札に加える。そのカードを無料でセットしてもよい。|每次发动检索卡牌的效果后，额外从牌库中检索一张支援者加入手牌。你可以免费放置该牌。
Initiators can be used for consolidation as 1 Reinforcement. The consolidated card permanently gains Fate equal to each used Initiator's Fate above its base Fate.|イニシエーターを増援1として統合に使える。使用した各イニシエーターの運命値が基本値を超えている分だけ、統合したカードの運命値が永続的に増える。|每张先驱者可作为1点增援用于合并。参与合并的每张先驱者超出基础命运值的部分，都会永久加到合并出的牌上。
At the start of each turn, its timer is randomly set between 20 seconds and 2 minutes.|各ターンの開始時、制限時間が20秒から2分の間でランダムに決まる。|每回合开始时，回合时限随机设为20秒至2分钟。
Both players can only activate Supporter effects once a turn.|両プレイヤーはそれぞれ、1ターンに1回しかサポーターの効果を発動できない。|双方玩家每回合各只能发动一次支援者效果。
Cards with multiple effect uses gain 1 extra use. Cards that use counters for their abilities gain 2 counters when first set.|複数回使える効果の使用回数が1回増える。能力にカウンターを使うカードは、初めてセットされた時にカウンターを2個得る。|可多次发动效果的牌额外获得一次使用机会。能力需要指示物的牌首次放置时获得2个指示物。
Once per turn, this card can be set from the deck without counting towards the Supporter set limit for that turn.|1ターンに1回、デッキからこのカードをセットできる。そのターンのサポーターのセット回数には含めない。|每回合一次，你可以从牌库放置此牌，不计入本回合的支援者放置次数。
At any time during your turn, you can activate this effect; The next card you draw gains 7 Fate Permanently (2 uses).|自分のターン中、いつでも発動できる。次に自分が引くカードの運命値が永続的に7増える（2回まで）。|可在自己的回合随时发动。你下一次抽到的牌永久获得7点命运值（可用2次）。
When set, pay 15 Morale. The next Supporter you set does not contribute to the ordinary Supporter set limit and gains 4 Fate. The global 5-per-turn Supporter cap still applies.|セット時に士気を15支払う。次に自分がセットするサポーターは通常のセット回数に含めず、運命値が4増える。1ターンに最大5枚の制限は適用される。|放置时支付15点士气。你放置的下一张支援者不计入常规放置次数，并获得4点命运值。每回合最多放置5张支援者的总上限仍然有效。
While this card is on the field, your opponent cannot set any Supporter adjacent to this card. Any opponent Supporter card that was adjacent or diagonal to this card when it is set are discarded, and this card gains 3 Fate for each one.|このカードが場にある間、相手は隣接するマスにサポーターをセットできない。セット時、縦横または斜めに隣接する相手のサポーターをすべて捨て、その枚数×3だけこのカードの運命値が増える。|此牌在场时，对手不能在相邻格放置支援者。放置时，弃掉相邻格和对角格的所有敌方支援者，每弃掉一张，此牌获得3点命运值。
When set, suppress all opposing Supporter effects for this turn and your opponent’s next turn, including ongoing effects.|セット時、このターンと相手の次のターンの間、継続効果を含む相手のサポーターの効果をすべて封じる。|放置时，在本回合和对手的下个回合内，压制对手所有支援者的效果，包括持续效果。
For every card in your discard pile, this card gains 2 Fate|自分の捨て札1枚につき、このカードの運命値が2増える。|你的弃牌堆中每有一张牌，此牌就获得2点命运值。
Select up to two cards you control in this zone; permanently increase their Fate by 4.|このゾーンにある自分のカードを2枚まで選ぶ。それぞれの運命値が永続的に4増える。|选择此区域内至多两张你控制的牌，各永久获得4点命运值。
Declare an affiliation—all cards you control in this zone with that affiliation inflict 2 Morale Damage every Morale Calculation.|所属を1つ宣言する。士気計算のたび、このゾーンにあるその所属の自分のカードはそれぞれ2点の士気ダメージを与える。|宣告一个阵营。每次结算士气时，此区域内你控制的该阵营卡牌各造成2点士气伤害。
Whenever your opponent would consolidate a card in this card’s zone, put a counter on this card. During your turn, remove one counter to decrease your opponent’s Zone Fate here by 4.|相手がこのゾーンでカードを統合するたび、このカードにカウンターを1個置く。自分のターン中、カウンターを1個取り除き、このゾーンの相手の運命値を4減らす。|每当对手在此区域合并卡牌时，在此牌上放置1个指示物。你的回合内，移除1个指示物，使对手在此区域的命运值降低4点。
This card gains 3 Fate for each time you reduced the Fate of your opponent's cards this game (each card counts once, and can count again after being recycled from the discard pile).|この対戦中に自分が運命値を下げた相手のカード1枚につき、このカードの運命値が3増える。同じカードは1回だけ数えるが、捨て札から回収された後は再び数えられる。|本局中，你每降低一张对手卡牌的命运值，此牌就获得3点命运值。每张牌只计一次，从弃牌堆回收后可重新计数。
While this card is on the field, declare a card type. If this card is adjacent to a card of that type you control, this card and one random matching adjacent card you control gain 3 Fate (max 1 target).|場にある間、カードの種類を1つ宣言する。その種類の自分のカードが隣接していれば、このカードと、該当する隣接カードからランダムに選んだ1枚の運命値が3増える。|此牌在场时，宣告一种卡牌类型。若相邻格有你控制的该类型卡牌，此牌与随机一张符合条件的相邻牌各获得3点命运值。
When set, reveal all Character cards in your opponent's hand and select one. All copies of that card everywhere permanently lose 9 Fate.|セット時、相手の手札のキャラクターをすべて公開し、1枚選ぶ。場所を問わず、同名カードすべての運命値が永続的に9減る。|放置时，展示对手手牌中的所有角色牌并选择一张。该牌的所有副本无论位于何处，均永久失去9点命运值。
When this card is discarded by any method, you can move this card to your opponent's hand. It remains in your opponent's hand for 5 turns, where every turn it randomly reduces the Fate of a random card in your opponent's hand at the start of the turn by 3. After 5 effect uses, this card is sent to your discard. This card is immune to all effects and cannot be set.|このカードがどのような方法で捨てられても、相手の手札に移してよい。5ターンの間、各ターン開始時に相手の手札からランダムに1枚選び、運命値を3減らす。5回発動後、自分の捨て札に送る。このカードはすべての効果を受けず、セットできない。|此牌以任何方式被弃掉时，你可以将其移入对手手牌。它会在对手手中停留5回合，每回合开始时随机使对手一张手牌失去3点命运值。发动5次后，送入你的弃牌堆。此牌免疫所有效果且无法放置。
When set, if you have at least 10 Fate in this zone and your opponent has at least 3 times your Fate in this zone, trigger a Call to Arms.|セット時、このゾーンの自分の運命値が10以上で、相手の運命値がその3倍以上なら、召集令を発動する。|放置时，若你在此区域的命运值至少为10，且对手在此区域的命运值至少是你的3倍，触发一次战斗号召。
Whenever your opponent would target you or one of your cards with the effect of a Supporter, you can negate and permanently suppress that effect, then set this card at no cost immediately.|相手のサポーターの効果が自分か自分のカードを対象にした時、その効果を無効にして永続的に封じ、直ちにこのカードを無料でセットしてよい。|当对手的支援者效果以你或你的牌为目标时，你可以将该效果无效并永久压制，然后立即免费放置此牌。
For each card your opponent set or consolidated last turn, add a Pierogi Token to your hand. Pierogi Tokens stay in your hand for 6 turns, are immune to all effects, and cannot be discarded by your opponent. They can be placed in contested squares or any square your opponent owns, including added squares, and stay there for 3 of their turns.|前のターンに相手がセットまたは統合したカード1枚につき、ピエロギトークン1枚を手札に加える。トークンは手札に6ターン残り、すべての効果を受けず、相手に捨てられない。争奪マスか、追加マスを含む相手のマスに置くことができ、相手の3ターンの間そこに残る。|对手上回合每放置或合并一张牌，你就获得一张波兰饺子衍生物加入手牌。它在手中保留6回合，免疫所有效果，且对手不能将其弃掉。可放在争夺格或对手的任意格（包括新增格），并在那里停留对手的3个回合。
This card gains 2 Fate for the total amount of times your opponent set a Supporter this game.|この対戦中に相手がサポーターをセットした回数×2だけ、このカードの運命値が増える。|本局中对手每放置一张支援者，此牌就获得2点命运值。
Whenever you set or consolidate an Expanded Worlds Character in this card's zone, put a counter on this card. At any time during your turn, remove 2 counters to activate a random When Set effect played this game.|このゾーンに「広がる世界」のキャラクターをセットまたは統合するたび、このカードにカウンターを1個置く。自分のターン中、いつでも2個取り除き、この対戦で使われたセット時効果をランダムに1つ発動できる。|每当你在此区域放置或合并一张“扩展的世界”角色牌时，在此牌上放置1个指示物。你的回合内可随时移除2个指示物，随机发动本局中使用过的一种放置时效果。
Whenever one of your Supporters would be discarded, except as a consolidation tribute, put a counter on this card (once per turn). At any time during your turn, remove 2 counters to select any card you control on the field. Inflict Morale damage equal to 1.5 times that card's Fate (rounded down). You can only select each card once.|自分のサポーターが統合のための生け贄以外で捨てられる時、このカードにカウンターを1個置く（各ターン1回）。自分のターン中、いつでも2個取り除き、場の自分のカード1枚を選ぶ。その運命値の1.5倍（端数切り捨て）の士気ダメージを与える。各カードを選べるのは1回だけ。|你的支援者因合并献祭以外的原因被弃掉时，在此牌上放置1个指示物（每回合一次）。你的回合内可随时移除2个指示物，选择场上你控制的一张牌，造成其命运值1.5倍的士气伤害（向下取整）。每张牌只能选择一次。
While this card is on the field, inflict 3 Morale Damage at the start of each of your turns.|このカードが場にある間、自分の各ターン開始時に3点の士気ダメージを与える。|此牌在场时，在你的每个回合开始时造成3点士气伤害。
When set, for this turn and your opponent’s next turn, your opponent cannot see your card actions. This effect does not activate after turn 20.|セット時、このターンと相手の次のターンの間、相手は自分のカード操作を見ることができない。第20ターン終了後は発動しない。|放置时，在本回合和对手的下个回合内，对手无法看到你的卡牌操作。第20回合结束后此效果不再发动。
When this card is added to your hand by being searched or drawn, a second copy of it appears. When set, this card copies the effect of a card in your hand or deck that costs fewer than 4 Reinforcements.|サーチまたはドローでこのカードが手札に加わると、もう1枚手札に加える。セット時、自分の手札かデッキにある増援コスト4未満のカード1枚の効果をコピーする。|通过检索或抽牌将此牌加入手牌时，额外获得一张副本。放置时，复制你手牌或牌库中一张增援费用低于4的牌的效果。
Open a card catalog with every Supporter in the game. Select one to add to your hand.|ゲーム内の全サポーターの一覧を開き、1枚選んで手札に加える。|打开包含游戏中所有支援者的图鉴，选择一张加入手牌。
Whenever you would increase the Fate of any card you control, increase that card's Fate by 2. This card cannot proc off other copies of this card.|自分のカードの運命値を増やすたび、そのカードの運命値をさらに2増やす。同名カードの効果では発動しない。|每当你提高自己控制的一张牌的命运值时，该牌额外获得2点命运值。此效果无法由同名牌触发。
When set, your opponent discards their entire hand, then draws cards equal to the number of cards discarded.|セット時、相手は手札をすべて捨て、捨てた枚数と同じ枚数を引く。|放置时，对手弃掉全部手牌，然后抽取等量的牌。
Uses a Supporter set. No other effect.|サポーターのセット回数を1回消費する。他の効果はない。|消耗一次支援者放置次数。无其他效果。
This card is used as a Token ability. When Set, select an eligible Coordinator you control. This card copies that card's effect and applies it to your whole field.|トークン能力で使うカード。セット時、自分の対象にできるコーディネーター1枚を選ぶ。その効果をコピーして自分の場全体に適用する。|此牌用于衍生物能力。放置时，选择一张你控制且符合条件的协调者，复制其效果并应用于你的整个场地。
Play|プレイ|对战
Deck|デッキ|卡组
Decks|デッキ|卡组
Division|ディビジョン|段位
Divisions|ディビジョン一覧|段位一览
Profile Picture|プロフィール画像|头像
Mission Control|ミッション管理|任务中心
Daily Missions|デイリーミッション|每日任务
Daily Allocation|デイリー支給|每日补给
Daily reward|デイリー報酬|每日奖励
Collect reward|報酬を受け取る|领取奖励
Collected today|本日受取済み|今日已领取
Fates Entwined / Daily Operations|Fates Entwined / デイリー任務|Fates Entwined / 每日行动
Today’s Orders|本日の指令|今日指令
Complete All Missions|全ミッション達成|完成所有任务
Finish all 3 daily missions for a bonus|デイリーミッションを3件すべて達成して追加報酬を獲得|完成全部3项每日任务即可获得额外奖励
Mission Complete|ミッション達成|任务完成
ZXQ0QXZ / 3 COMPLETE|ZXQ0QXZ / 3 達成|已完成 ZXQ0QXZ / 3
/ 3 COMPLETE|/ 3 達成|/ 3 已完成
Profile Booster|プロフィールパック|头像包
Profile Boosters|プロフィールパック|头像包
Choose Your Mode|モード選択|选择模式
Choose Your Deck|デッキ選択|选择卡组
Same Deck|同じデッキ|相同卡组
Same Deck ✓|同じデッキ ✓|相同卡组 ✓
Selected Deck / ZXQ0QXZ|選択中のデッキ / ZXQ0QXZ|已选卡组 / ZXQ0QXZ
Landscape and deck settings|風景とデッキの設定|场景与卡组设置
A random deck is unavailable right now|現在ランダムデッキは使用できません|暂时无法使用随机卡组
Matchmaking starting...|マッチング開始…|正在开始匹配…
Your starter deck is saved to your profile.|スターターデッキをプロフィールに保存しました。|初始卡组已保存至个人资料。
Could not save your starter deck to your account. Please try again.|スターターデッキを保存できませんでした。もう一度お試しください。|初始卡组未能保存到账号，请重试。
Use the arrows to move a deck. Changes save automatically.|矢印でデッキを並べ替えます。変更は自動保存されます。|使用箭头调整卡组顺序，更改会自动保存。
No cards match this filter.|条件に合うカードがありません。|没有符合筛选条件的卡牌。
◆ Gallery|◆ ギャラリー|◆ 图鉴
‹ Prev|‹ 前へ|‹ 上一页
Next ›|次へ ›|下一页 ›
Gallery|ギャラリー|图鉴
Owned|所持|已拥有
Missing|未所持|未拥有
Tokens|トークン|衍生牌
Copies|所持枚数|总张数
ZXQ0QXZ / ZXQ1QXZ Unique|ZXQ0QXZ / ZXQ1QXZ 種類|已收集 ZXQ0QXZ / ZXQ1QXZ 种
ZXQ0QXZ Copies|計ZXQ0QXZ枚|共ZXQ0QXZ张
ZXQ0QXZ% Complete|収集率 ZXQ0QXZ%|收集进度 ZXQ0QXZ%
ZXQ0QXZ cards · ZXQ1QXZ unique|ZXQ0QXZ枚 · ZXQ1QXZ種類|ZXQ0QXZ张 · ZXQ1QXZ种
ZXQ0QXZ owned|ZXQ0QXZ枚所持|拥有ZXQ0QXZ张
Deck Builder ◆ ZXQ0QXZ|デッキ構築 ◆ ZXQ0QXZ|卡组构筑 ◆ ZXQ0QXZ
My Presets|マイプリセット|我的预设
Title Presets|タイトル画面のプリセット|主界面预设
Edit Order|並べ替え|调整顺序
Edit Art|画像を編集|编辑展示
Edit Preset|プリセット編集|编辑预设
Face Card|表紙カード|封面卡
Display Cards|展示カード|展示卡牌
Selected Preview|選択中のプレビュー|所选预览
Current Deck|編集中のデッキ|当前卡组
Deck size|デッキ枚数|卡组张数
Copies of each card|同名カードの枚数|同名卡数量
Star cards|星カード|星形卡牌
Exactly 40 cards|ちょうど40枚|必须为40张
Up to 3|最大3枚|最多3张
Up to 1 per deck|デッキに1枚まで|每副卡组限1张
Card controls|カード操作|卡牌操作
Tap a card to add it. Hold or double-tap to inspect. Use minus to remove.|タップで追加、長押しまたはダブルタップで詳細を表示。−で削除します。|点按卡牌添加，长按或双击查看详情。点按减号移除。
Booster Packs|ブースターパック|补充包
Base Set|基本セット|基础系列
per pack|/ パック|每包
ZXQ0QXZ per pack|1パックにZXQ0QXZ|每包ZXQ0QXZ
ZXQ0QXZ cards per pack|1パックZXQ0QXZ枚入り|每包ZXQ0QXZ张
ZXQ0QXZ portraits|プロフィール画像ZXQ0QXZ枚|ZXQ0QXZ个头像
Need ZXQ0QXZ more|あとZXQ0QXZ必要|还差ZXQ0QXZ
My Packs|所持パック|我的卡包
Buy Pack|パック購入|购买卡包
View cards|収録カード|查看卡牌
Sell a Card|カードを出品|出售卡牌
Sell Profile Picture|プロフィール画像を出品|出售头像
Transactions|取引履歴|交易记录
Copies owned|所持枚数|拥有数量
Could not list item|出品できませんでした|上架失败
Decrease price|価格を下げる|降低价格
Increase price|価格を上げる|提高价格
Listing Price|出品価格|上架价格
Listing…|出品中…|正在上架…
Listed items leave your collection until sold or canceled.|出品したアイテムは、売却または出品取消までコレクションから外れます。|上架的物品会暂时移出收藏，直到售出或取消上架。
Import Deck|デッキを取り込む|导入卡组
Open the full deck as an unsaved draft in the title screen builder.|タイトル画面のデッキ構築で、デッキ全体を未保存の下書きとして開きます。|在主界面的卡组构筑中打开完整卡组，作为未保存的草稿。
Save the deck if you own every card. Otherwise, load only the cards you own.|全カードを所持していれば保存できます。未所持のカードがある場合は所持分のみ読み込みます。|拥有全部卡牌时可以保存卡组，否则只载入已有卡牌。
No matches found.|該当するものがありません。|未找到匹配项。
Friend Requests|フレンド申請|好友申请
Incoming|受信|收到的请求
Party Request|パーティー申請|组队申请
Invite to Party|パーティーに招待|邀请组队
Open Seat|空席|空位
Invite a friend|フレンドを招待|邀请好友
No pending requests.|保留中の申請はありません。|暂无待处理的申请。
Pinch to zoom. Drag cards with one finger.|ピンチで拡大・縮小。カードは指1本でドラッグします。|双指缩放，单指拖动卡牌。
Headmaster|校長|校长
Allied Command|連合司令部|盟军指挥部
Fates Entwined / Match Lobby|Fates Entwined / 対戦ロビー|Fates Entwined / 对战大厅
Four Player Lobbies|4人対戦ロビー|四人对战大厅
Online Lobby|オンラインロビー|在线大厅
Host a Lobby|ロビー作成|创建房间
Host a lobby to invite your group.|ロビーを作成して仲間を招待しましょう。|创建房间并邀请队友。
Join Lobby|ロビーに参加|加入房间
Leave Lobby|ロビーを退出|离开房间
Back to Lobbies|ロビー一覧へ|返回房间列表
Open Lobbies|参加可能なロビー|开放的房间
No open lobbies|参加可能なロビーはありません|暂无开放的房间
Take Seat|着席|入座
Vacate Seat|席を離れる|离座
Remove AI|AIを外す|移除AI
Add AI|AIを追加|添加AI
Fill empty seats with AI|空席にAIを追加|用AI补齐空位
Become Headmaster|校長役になる|担任校长
Chosen decks|選択したデッキ|自选卡组
Randomized decks|ランダムデッキ|随机卡组
Not Ready|準備中|未准备
Unable to enter match|対戦に参加できません|无法进入对战
Unable to update lobby.|ロビーを更新できませんでした。|无法更新房间。
ZXQ0QXZ / 4 seated|ZXQ0QXZ / 4 着席|已入座 ZXQ0QXZ / 4
ZXQ0QXZ / 4 seats filled|ZXQ0QXZ / 4 着席|已入座 ZXQ0QXZ / 4
Awaiting player|プレイヤー待ち|等待玩家
Restart match|再戦する|重新对战
Switch allied perspective|味方の視点に切り替え|切换队友视角
Switch ally ↻|味方を切り替え ↻|切换队友 ↻
View next allied hand|次の味方の手札を見る|查看下一位队友的手牌
Allied hands|味方の手札|队友手牌
Choose an opponent hand|相手の手札を選択|选择对手的手牌
Protect this card from teammates and allied AI.|味方プレイヤーと味方AIがこのカードを使えないようにします。|保护此卡，防止队友和友方AI使用。
Unable to mark card.|カードに印を付けられませんでした。|无法标记卡牌。
ZXQ0QXZ allies ended their turn|味方ZXQ0QXZ人がターン終了|已有ZXQ0QXZ名队友结束回合
Allies are playing ·|味方のターン ·|队友行动中 ·
200 Shared Morale|共有士気 200|共享士气 200
400 Morale|士気 400|400 士气
300 Morale|士気 300|300 士气
1 Supporter Set|サポーター1枚セット|可放置1张支援者
1 Supporter Set per turn|毎ターンサポーター1枚セット|每回合可放置1张支援者
2 Supporter Sets|サポーター2枚セット|可放置2张支援者
3 Supporter Sets / 2 Draws per turn /|毎ターンサポーター3枚セット / 2枚ドロー /|每回合放置3张支援者 / 抽2张牌 /
Call to Arms / ×1.25 Zone Fate|召集 / ゾーン運命値×1.25|战斗号召 / 区域命运值×1.25
per turn|毎ターン|每回合
Finish the current action first.|先に現在の操作を完了してください。|请先完成当前操作。
Finish your current action first.|先に現在の操作を完了してください。|请先完成当前操作。
Finish the current match before opening a new lobby.|現在の対戦を終えてから新しいロビーを開いてください。|请先结束当前对战，再创建房间。
Target Player|対象プレイヤー|目标玩家
View Hand|手札を見る|查看手牌
Choose a hand to view|表示する手札を選択|选择要查看的手牌
Choose an opponent|相手を選択|选择对手
Choose a player to continue.|プレイヤーを選択してください。|请选择玩家以继续。
Choose a player to continue to card selection.|プレイヤーを選んでカード選択へ進みます。|选择玩家后继续选牌。
Select whose hand this effect will target.|効果の対象となる手札の持ち主を選択してください。|选择此效果要指定哪位玩家的手牌。
Choose whose original deck this effect will use.|誰の初期デッキを使うか選択してください。|选择此效果要使用哪位玩家的初始卡组。
Choose whose top five deck cards to rearrange.|デッキの上から5枚を並べ替えるプレイヤーを選択してください。|选择要重排哪位玩家牌库顶的5张牌。
ZXQ0QXZ cards in deck|デッキ残りZXQ0QXZ枚|牌库剩余ZXQ0QXZ张
ZXQ0QXZ cards in hand|手札ZXQ0QXZ枚|手牌ZXQ0QXZ张
Conceded|降参|已认输
Match ended by concession|降参により対戦終了|对战因认输而结束
Match ended by forfeit|棄権により対戦終了|对战因弃权而结束
Opening flip|先攻決め|开局掷币
Game Companion|対戦アシスタント|对战助手
‹ Main menu|‹ メインメニュー|‹ 主菜单
New game|新しい対戦|新对战
Game complete|対戦終了|对战结束
Time is up.|時間切れです。|时间到。
Turn timer|ターンタイマー|回合计时器
Seconds per turn|ターンの秒数|每回合秒数
Randomized Time|ランダム制限時間|随机时限
Fixed timer restored|固定時間に戻しました|已恢复固定计时
Local saving unavailable|端末に保存できません|无法在本地保存
Start over|最初からやり直す|重新开始
Last action undone|直前の操作を取り消しました|已撤销上一步
Undo|元に戻す|撤销
Place a card|カードを配置|放置卡牌
Place card|カードを配置|放置卡牌
Remove card|カードを取り除く|移除卡牌
View recruit|増援を確認|查看援军
Turns passed|経過ターン|已过回合
Repeat every|繰り返し間隔|重复间隔
Track turns on the field|場に出てからのターン数を記録|记录在场回合数
Counts each completed turn. Set the interval to 0 to skip reminders.|終了したターンを数えます。間隔を0にすると通知しません。|统计已结束的回合。间隔设为0可关闭提醒。
Includes the current turn.|現在のターンを含みます。|包括当前回合。
ZXQ0QXZ completed · Next at ZXQ1QXZ turns|ZXQ0QXZターン経過 · 次はZXQ1QXZターン目|已过ZXQ0QXZ回合 · 下次在第ZXQ1QXZ回合
Add status effect|状態効果を追加|添加状态效果
+ Status effect|＋ 状態効果|＋ 状态效果
Custom effect|カスタム効果|自定义效果
Effect name|効果名|效果名称
Until removed|解除されるまで|直至移除
Who activated the effect?|効果を発動したのは誰ですか？|谁发动了效果？
Who controls this card?|このカードのコントローラーは誰ですか？|谁控制这张卡？
Clear the board and reset both players?|盤面をクリアして両プレイヤーをリセットしますか？|清空场地并重置双方玩家吗？
Take this card into your physical hand.|このカードを実際の手札に加えてください。|请将这张实体卡加入手牌。
Choose one card for your hand.|手札に加えるカードを1枚選択してください。|选择1张卡加入手牌。
Tap an empty square to place · Tap a card for +1 Fate · Hold for details|空きマスをタップで配置 · カードをタップで運命値＋1 · 長押しで詳細|点按空格放置 · 点按卡牌增加1点命运值 · 长按查看详情
Search by name or number|名前または番号で検索|按名称或编号搜索
Edit Player ZXQ0QXZ morale|プレイヤーZXQ0QXZの士気を編集|修改玩家ZXQ0QXZ的士气
Increase ZXQ0QXZ|ZXQ0QXZを増やす|增加ZXQ0QXZ
Decrease ZXQ0QXZ|ZXQ0QXZを減らす|减少ZXQ0QXZ
Headmaster’s Challenge|校長への挑戦|校长挑战
Two allies share a board and 200 Morale against a Headmaster with 300 Morale. Each ally keeps their own hand and deck and can set 2 Supporters per turn. All allies must end their turn before the Headmaster plays.|味方2人で盤面と士気200を共有し、士気300の校長に挑みます。手札とデッキは各自で管理し、毎ターン1人2枚までサポーターをセットできます。全員がターンを終えると校長の番です。|两名队友共享场地和200点士气，对抗拥有300点士气的校长。每人有独立的手牌和卡组，每回合可放置2张支援者。所有队友结束回合后，轮到校长行动。
Three allies share a board and 200 Morale against a Headmaster with 400 Morale. Each ally keeps their own hand and deck and can set 1 Supporter per turn. All allies must end their turn before the Headmaster plays.|味方3人で盤面と士気200を共有し、士気400の校長に挑みます。手札とデッキは各自で管理し、毎ターン1人1枚までサポーターをセットできます。全員がターンを終えると校長の番です。|三名队友共享场地和200点士气，对抗拥有400点士气的校长。每人有独立的手牌和卡组，每回合可放置1张支援者。所有队友结束回合后，轮到校长行动。
Back to Categories|カテゴリー一覧へ|返回分类
Call to Arms · Field Dossier|召集 · 戦地資料|战斗号召 · 战地档案
Choose a recruit on your turn.|自分のターンに増援を選んでください。|请在自己的回合选择援军。
Browse now; select a card on your turn.|今は閲覧のみです。自分のターンに選択できます。|现在可以浏览，轮到你时才能选牌。
Choose this category?|このカテゴリーを選択しますか？|选择此分类吗？
Close category roster|一覧を閉じる|关闭名单
Confirm Call to Arms|召集を確定|确认战斗号召
Finish the current action before recruiting.|現在の操作を完了してから増援を選んでください。|请先完成当前操作，再招募援军。
No eligible cards are currently assigned to this category.|このカテゴリーには現在、対象カードがありません。|此分类中暂无符合条件的卡牌。
Proceed to choose one of three cards from this category?|このカテゴリーの3枚から1枚を選びますか？|要从此分类的3张卡中选择1张吗？
Right-click a card for full information|カードを右クリックで詳細を表示|右键点击卡牌查看详情
Right-click an order to inspect its full reinforcement roster.|指令を右クリックすると増援一覧を表示します。|右键点击指令查看全部援军。
Right-click to inspect ZXQ0QXZ cards|右クリックでZXQ0QXZ枚を確認|右键查看ZXQ0QXZ张卡牌
Support Company · 01 / 02|支援中隊 · 01 / 02|支援连 · 01 / 02
Support Company|支援中隊|支援连
What does your battle need?|必要な支援は？|你需要哪种支援？
ZXQ0QXZ category cards|カテゴリー内のカードZXQ0QXZ枚|此分类有ZXQ0QXZ张卡牌
ZXQ0QXZ eligible reinforcements|対象の増援ZXQ0QXZ枚|可选援军ZXQ0QXZ张
ZXQ0QXZ eligible reinforcement|対象の増援ZXQ0QXZ枚|可选援军ZXQ0QXZ张
ZXQ0QXZ Morale · Paid only when you choose a card|士気ZXQ0QXZ · カード選択時のみ消費|消耗ZXQ0QXZ点士气 · 选定卡牌时才扣除
Card Selected|選択済み|已选卡牌
You can choose on your turn.|自分のターンに選択できます。|轮到你时即可选择。
ZXQ0QXZ — choose a reinforcement|ZXQ0QXZ — 増援を選択|ZXQ0QXZ — 选择援军
Cooperative Campaign|協力キャンペーン|合作战役
Campaign collection|キャンペーンの所持カード|战役收藏
Campaign Deck|キャンペーンデッキ|战役卡组
Campaign request failed.|キャンペーンの処理に失敗しました。|战役请求失败。
Campaign Score|キャンペーンスコア|战役得分
Campaign stages|ステージ一覧|战役关卡
ALPINE / Jeremiah’s Expedition|ALPINE / ジェレマイアの遠征|ALPINE / 杰里迈亚的远征
ALPINE / Jeremiah’s Expedition · ZXQ0QXZ Lobby|ALPINE / ジェレマイアの遠征 · ZXQ0QXZロビー|ALPINE / 杰里迈亚的远征 · ZXQ0QXZ大厅
Jeremiah’s Expedition / ZXQ0QXZ · Route ZXQ1QXZ|ジェレマイアの遠征 / ZXQ0QXZ · ルートZXQ1QXZ|杰里迈亚的远征 / ZXQ0QXZ · 路线ZXQ1QXZ
← Map|← マップ|← 地图
← Save & Close|← 保存して閉じる|← 保存并关闭
Active buffs|発動中の強化|生效中的增益
Active deck · ZXQ0QXZ|使用中のデッキ · ZXQ0QXZ|当前卡组 · ZXQ0QXZ
AI zone Fate ×ZXQ0QXZ|AIのゾーン運命値 ×ZXQ0QXZ|AI区域命运值 ×ZXQ0QXZ
All time · Top five|歴代トップ5|历史前五
Booster pack ordered for the next refresh.|次回更新分のパックを注文しました。|已预订下次刷新的补充包。
Cards exchanged.|カードを交換しました。|已交换卡牌。
Checkpoint saved automatically|チェックポイントを自動保存しました|已自动保存进度
Click for details. Right-click to add or remove.|クリックで詳細を表示。右クリックで追加・削除。|点击查看详情，右键添加或移除。
Confirm Campaign ↗|キャンペーン確定 ↗|确认战役 ↗
Deck full. Remove a card first.|デッキが満杯です。先に1枚外してください。|卡组已满，请先移除1张卡。
Every owned copy is already in your deck.|所持分はすべてデッキに入っています。|拥有的此卡已全部加入卡组。
Endurance|耐久力|耐力
Exchange proposed.|交換を提案しました。|已提出交换。
Expedition party ZXQ0QXZ / 3|遠征隊 ZXQ0QXZ / 3|远征队 ZXQ0QXZ / 3
Expedition standings|遠征ランキング|远征排名
Full collection ↗|全所持カード ↗|全部收藏 ↗
Marks sent.|勲章を送りました。|已赠送勋章。
Next buff|次の強化|下一个增益
Previous buff|前の強化|上一个增益
No matching cards|該当カードなし|没有匹配的卡牌
Offer closed.|提案を締め切りました。|提议已结束。
Opposing commander · ZXQ0QXZ|敵司令官 · ZXQ0QXZ|敌方指挥官 · ZXQ0QXZ
Received 5 Marks.|勲章を5個受け取りました。|已获得5枚勋章。
Remove one|1枚外す|移除1张
Reserve cards|予備カード|备用卡牌
Reserves only|予備のみ|仅备用卡
Resume Campaign ↗|キャンペーン再開 ↗|继续战役 ↗
Search cards…|カード検索…|搜索卡牌…
Seat|席|座位
Stage cleared · +ZXQ0QXZ points|ステージクリア · +ZXQ0QXZ点|关卡通过 · +ZXQ0QXZ分
Stage ZXQ0QXZ / ZXQ1QXZ|ステージ ZXQ0QXZ / ZXQ1QXZ|关卡 ZXQ0QXZ / ZXQ1QXZ
Stage ZXQ0QXZ|ステージ ZXQ0QXZ|第ZXQ0QXZ关
Unready to edit your deck.|準備完了を解除すると編集できます。|取消准备后即可编辑卡组。
Waiting for campaign results…|キャンペーン結果を待っています…|正在等待战役结果…
ZXQ0QXZ Endurance|耐久力 ZXQ0QXZ|ZXQ0QXZ点耐力
ZXQ0QXZ Marks|勲章ZXQ0QXZ個|ZXQ0QXZ枚勋章
ZXQ0QXZ of ZXQ1QXZ ready|ZXQ1QXZ人中ZXQ0QXZ人が準備完了|已有ZXQ0QXZ/ZXQ1QXZ人准备就绪
ZXQ0QXZ points|ZXQ0QXZ点|ZXQ0QXZ分
+1 War Star|戦星＋1|战星＋1
Battle ZXQ0QXZ of 3|第ZXQ0QXZ戦 / 全3戦|第ZXQ0QXZ场，共3场
Best of Three · ZXQ0QXZ conducted|3戦2勝制 · ZXQ0QXZ戦終了|三局两胜 · 已进行ZXQ0QXZ场
Official Result|公式結果|正式结果
Open Battle Ledger · ZXQ0QXZ/ZXQ1QXZ|戦績を見る · ZXQ0QXZ/ZXQ1QXZ|查看战斗记录 · ZXQ0QXZ/ZXQ1QXZ
Spectate Live|ライブ観戦|实时观战
Stay with your campaign alliance · ZXQ0QXZ/3 matches played.|同じ同盟で戦います · ZXQ0QXZ/3戦終了|继续为本次战役的同盟出战 · 已完成ZXQ0QXZ/3场。
The entire front is conceded 0–3|戦線全体が0対3で敗北します|整条战线将以0比3判负
Three distinctions · Three decisive stars|3つの表彰 · 勝敗を決める3つの星|三项荣誉 · 三颗决胜之星
Two alliances. Five fronts. Fifteen battles decide the campaign.|2つの同盟、5つの戦線。15戦で勝敗が決まります。|两大同盟，五条战线，十五场战斗决定战役胜负。
Victories|勝利数|胜场
ZXQ0QXZ Victories|ZXQ0QXZ勝|ZXQ0QXZ胜
ZXQ0QXZ of ZXQ1QXZ victories recorded|勝利記録 ZXQ0QXZ/ZXQ1QXZ|已记录ZXQ0QXZ/ZXQ1QXZ场胜利
ZXQ0QXZ wins this forfeited game.|棄権によりZXQ0QXZの勝利。|对手弃权，ZXQ0QXZ获胜。
Campaign-wide commendations for Fate differential, fastest victory, and consolidations each award one bonus star to the leading alliance.|戦役全体の運命値差、最速勝利、統合回数の各部門で、首位の同盟に星が1つずつ与えられます。|战役中命运值差距、最快获胜和合并次数三项荣誉各为领先同盟奖励一颗星。
Play up to three matches per campaign across your alliance’s fronts. You leave your post after each match. Every front keeps its fixed landscape and three-battle limit.|同盟の各戦線で戦役ごとに合計3戦まで参加できます。対戦後は持ち場を離れます。各戦線の風景は固定で、対戦は3戦までです。|每次战役可在同盟各条战线合计出战最多3次。每场结束后离开阵位。每条战线的场景固定，最多进行3场战斗。
Fight a best-of-three series against the commander opposite you. Battle lasts 24 hours. AI-only fronts play throughout the day. Unplayed human–AI battles receive random results only at the deadline. Win at least two of the three games to control the front. Every match win earns one Battle Star.|敵司令官と3戦2勝制で戦います。戦闘期間は24時間。AI同士の戦線は随時進行し、未対戦のプレイヤー対AI戦は期限時にのみ結果がランダムに決まります。3戦中2勝以上で戦線を制圧し、1勝ごとに星を1つ獲得します。|与对面的指挥官进行三局两胜的对决，战斗持续24小时。纯AI战线全天进行，玩家与AI未进行的对局仅在截止时随机结算。赢下至少两场即可控制战线，每胜一场获得一颗战斗之星。
Filter collection|コレクションを絞り込む|筛选收藏
Open Mission Control|ミッション管理を開く|打开任务中心
Open Profile Booster|プロフィールパックを開封|打开头像包
Choose your decks|デッキを選択|选择卡组
Company compass|中隊の羅針盤|连队罗盘
Headmaster of The Company|カンパニーの校長|公司的校长
Three allies against one Headmaster|味方3人で校長に挑戦|三名队友对战一名校长
Four Player Mode|4人対戦モード|四人模式
Allied Turn|味方のターン|队友回合
Headmaster's Turn|校長のターン|校长回合
Headmaster rule: draw 1 card instead of 2 this Draw Phase.|校長ルールにより、このドローフェイズは2枚ではなく1枚引きます。|校长规则生效，本次抽牌阶段只抽1张牌，而非2张。
Supporter Set Used — 1/1|サポーター配置済み — 1/1|已放置支援者 — 1/1
ZXQ0QXZ has used their Supporter set for this allied turn.|ZXQ0QXZはこの味方ターンのサポーター配置を使い切りました。|ZXQ0QXZ已用完本次友方回合放置支援者的次数。
Choose your declared type|宣言する種類を選択|选择要宣告的类型
Choose your first affiliation|最初の所属を選択|选择第一个阵营
Confirm affiliation|所属を確定|确认阵营
Confirm discard|破棄を確定|确认弃牌
Deck contents are not available yet.|デッキ内容はまだ確認できません。|暂时无法查看卡组内容。
Discard card?|カードを捨てますか？|弃掉此卡吗？
Draw Phase Locked|ドローフェイズ封鎖中|抽牌阶段已锁定
Expend 1 counter|カウンターを1個消費|消耗1个指示物
Expend 2 counters|カウンターを2個消費|消耗2个指示物
First Choice ✓|1つ目 ✓|首选 ✓
First choice highlighted · choose another|最初の選択を強調表示中 · もう1つ選択|已高亮第一个选择 · 请再选一个
Keep Card|カードを残す|保留卡牌
Mark|マークする|标记
Unmark|マーク解除|取消标记
Mobilized: ZXQ0QXZ|動員済み：ZXQ0QXZ|已动员：ZXQ0QXZ
No valid cards are available right now.|現在選択できるカードはありません。|当前没有可选卡牌。
No valid targets are available right now.|現在選択できる対象はありません。|当前没有有效目标。
Remaining Cards|残りのカード|剩余卡牌
That move is not eligible. Choose another target.|その移動はできません。別の対象を選んでください。|无法这样移动，请选择其他目标。
This card will leave the board and go to the discard pile.|このカードは場を離れ、捨て札になります。|此卡将离场并进入弃牌堆。
ZXQ0QXZ counters|カウンターZXQ0QXZ個|ZXQ0QXZ个指示物
Army Orders|軍令|军令
Choose an ally|味方を選択|选择队友
Choose an ally to receive this card when you play it. You spend your own set or consolidation. Your ally controls the card, receives its effects and can mark it.|このカードを渡す味方を選びます。セットまたは統合の回数は自分が消費します。カードは味方の管理下に入り、味方が効果を受け、マークできます。|选择一名队友在你出牌时接收此卡。消耗你自己的放置或合并次数。队友控制此卡，获得其效果并可标记它。
Supporter sets and consolidation limits are charged to you.|サポーターのセットと統合は自分の回数を消費します。|消耗你的支援者放置次数和合并次数。
Use your placement allowance. Your ally receives the card and its effects.|自分の配置回数を使い、味方にカードと効果を渡します。|消耗你的放置次数，队友获得卡牌及其效果。
Campaign is still loading. Try again in a moment.|キャンペーンを読み込み中です。しばらくしてからお試しください。|战役加载中，请稍后重试。
Challenger access controls are still loading.|チャレンジャーの参加条件を確認中です。|正在加载挑战者访问权限。
Four-player mode is still loading. Try again in a moment.|4人対戦を読み込み中です。しばらくしてからお試しください。|四人模式加载中，请稍后重试。
The current deck will stay open. You can’t undo this deletion.|現在のデッキは開いたままになります。削除は取り消せません。|当前卡组会保持打开。删除后无法撤销。
This deck will be removed from My Decks. You can’t undo this deletion.|マイデッキから削除します。この操作は取り消せません。|此卡组将从我的卡组中移除。删除后无法撤销。
Your account data has not finished syncing. Please wait, or sign in again if syncing failed.|アカウント情報を同期中です。しばらくお待ちください。同期に失敗した場合は再ログインしてください。|账号数据尚未同步完成。请稍候，若同步失败请重新登录。
The tutorial is still loading. Please try again in a moment.|チュートリアルを読み込み中です。しばらくしてからお試しください。|教程加载中，请稍后重试。
ALPINE · Jeremiah’s Expedition / ZXQ0QXZ|ALPINE · ジェレマイアの遠征 / ZXQ0QXZ|ALPINE · 杰里迈亚的远征 / ZXQ0QXZ
Supplies are unavailable on this server.|このサーバーでは補給を利用できません。|此服务器暂不支持补给。
Update the campaign server to use Expedition Assets.|遠征資産を使うにはキャンペーンサーバーを更新してください。|请更新战役服务器以使用远征资产。
You can only host 5 multiplayer campaigns. This lobby is singleplayer only.|主催できるマルチプレイ戦役は5件までです。このロビーはソロ専用です。|最多只能主持5场多人战役。此房间仅限单人游戏。
Capturing Headmaster diagnostics…|校長モードの診断情報を収集中…|正在收集校长模式诊断信息…
Headmaster diagnostic report saved|校長モードの診断レポートを保存しました|已保存校长模式诊断报告
The rest of your opponent’s deck stays in order.|相手の残りのデッキは順番を変えません。|对手牌库中其余卡牌的顺序保持不变。
ZXQ0QXZ: the deck is empty.|ZXQ0QXZ：デッキが空です。|ZXQ0QXZ：牌库已空。
ZXQ0QXZ: rearranged ZXQ1QXZ cards.|ZXQ0QXZ：ZXQ1QXZ枚を並べ替えました。|ZXQ0QXZ：已重排ZXQ1QXZ张牌。
ZXQ0QXZ revealed: ZXQ1QXZ|ZXQ0QXZが公開：ZXQ1QXZ|ZXQ0QXZ展示了：ZXQ1QXZ
Public Decks|公開デッキ|公开卡组
Close Public Decks|公開デッキを閉じる|关闭公开卡组
Back to Deck|デッキに戻る|返回卡组
Challenger deck art updated|チャレンジャーのデッキ画像を更新しました|已更新挑战者卡组展示
Could not open deck.|デッキを開けませんでした。|无法打开卡组。
Could not open deck: ZXQ0QXZ|デッキを開けませんでした：ZXQ0QXZ|无法打开卡组：ZXQ0QXZ
Could not remove deck|デッキを削除できませんでした|无法移除卡组
Deck and Discard|デッキと捨て札|牌库与弃牌堆
Deck art updated|デッキ画像を更新しました|已更新卡组展示
Deck Contents|デッキ内容|卡组内容
Deck Contents (ZXQ0QXZ cards)|デッキ内容（ZXQ0QXZ枚）|卡组内容（ZXQ0QXZ张）
Deck is empty!|デッキが空です！|牌库已空！
Deck not found|デッキが見つかりません|未找到卡组
Deck published to Public Decks.|公開デッキに投稿しました。|已发布到公开卡组。
Deck removed from Public Decks|公開デッキから削除しました|已从公开卡组中移除
Deck shared publicly!|デッキを公開しました！|卡组已公开分享！
Deck Theme|デッキテーマ|卡组主题
Edit Challenger Deck Art|チャレンジャーのデッキ画像を編集|编辑挑战者卡组展示
In Deck|デッキ内|卡组中
Landscape, Deck, and Discard|風景、デッキ、捨て札|场景、牌库和弃牌堆
Open Deck →|デッキを開く →|打开卡组 →
P1 Deck|プレイヤー1のデッキ|玩家1的牌库
PZXQ0QXZ Deck is empty!|プレイヤーZXQ0QXZのデッキが空です！|玩家ZXQ0QXZ的牌库已空！
Redirected to deck bottom|デッキの一番下へ移動|已移至牌库底
Remove from Deck|デッキから外す|从卡组中移除
Set from Deck|デッキからセット|从牌库放置
Title Deck Builder|タイトル画面のデッキ構築|主界面卡组构筑
Master|全体音量|主音量
Effects|効果音|音效
Voices|ボイス|语音
Footman|歩兵|步兵
ZXQ0QXZ Opponents|対戦相手ZXQ0QXZ人|ZXQ0QXZ名对手
Use Ctrl-Scroll to optimize your game zoom.|Ctrlキーを押しながらスクロールして表示倍率を調整できます。|按住Ctrl并滚动鼠标滚轮可调整游戏缩放比例。
Turn ZXQ0QXZ / 24 · Player ZXQ1QXZ|ターン ZXQ0QXZ / 24 · プレイヤーZXQ1QXZ|回合 ZXQ0QXZ / 24 · 玩家ZXQ1QXZ
Zone I|ゾーン I|区域 I
Zone II|ゾーン II|区域 II
Zone III|ゾーン III|区域 III
Preparing AI Picker|AI対戦相手を読み込み中|正在加载AI对手选择界面
Preparing Free Play|フリープレイを読み込み中|正在加载自由对战
Preparing Choose Deck|デッキ選択を読み込み中|正在加载卡组选择界面
Preparing Deck Builder|デッキ構築を読み込み中|正在加载卡组构筑
Caching opponent templates and portraits.|対戦相手の設定と画像を保存しています。|正在缓存对手配置和头像。
Caching Free Play templates and images.|フリープレイの設定と画像を保存しています。|正在缓存自由对战配置和图片。
Caching deck picker templates and thumbnails.|デッキ選択画面とサムネイルを保存しています。|正在缓存卡组选择界面和缩略图。
Prebuilding title deck builder layout.|タイトル画面のデッキ構築を準備しています。|正在准备主界面的卡组构筑界面。
Preparing Challenger Collection|コレクションを読み込み中|正在加载挑战者收藏
Preparing Challenger Deck Builder|チャレンジャーのデッキ構築を読み込み中|正在加载挑战者卡组构筑
Preparing Challenger Play|チャレンジャー対戦を読み込み中|正在加载挑战者对战
Preparing Challenger Store|ストアを読み込み中|正在加载挑战者商店
Preparing Challenger Lore|世界観を読み込み中|正在加载挑战者背景故事
Prebuilding Challenger Collection tab.|コレクション画面を準備しています。|正在准备挑战者收藏页面。
Prebuilding Challenger Deck Builder tab.|チャレンジャーのデッキ構築画面を準備しています。|正在准备挑战者卡组构筑页面。
Prebuilding Challenger Play tab.|チャレンジャーの対戦画面を準備しています。|正在准备挑战者对战页面。
Prebuilding Challenger Store tab.|ストア画面を準備しています。|正在准备挑战者商店页面。
Prebuilding Challenger Lore tab.|世界観の画面を準備しています。|正在准备挑战者背景故事页面。
Syncing Profile|プロフィールを同期中|正在同步个人资料
Loading account and collection data before menu warmup.|アカウント情報とコレクションを読み込んでいます。|正在加载账号和收藏数据。
Waiting for sign-in state.|ログイン状態を確認しています。|正在确认登录状态。
Loading cloud profile and deck data.|クラウドからプロフィールとデッキを読み込んでいます。|正在从云端加载个人资料和卡组。
Waiting for collection and deck state.|コレクションとデッキを確認しています。|正在检查收藏和卡组状态。
Loading Assets|ゲーム素材を読み込み中|正在加载游戏资源
Decoding backgrounds, portraits, and card UI assets.|背景、ポートレート、カード画面の画像を準備しています。|正在准备背景、头像和卡牌界面素材。
Loading Menus|メニューを読み込み中|正在加载菜单
`.trim().split(/\r?\n/);
  // Replace earlier translations, including templates that take priority on first match.
  const rows = labels.map(row => row.split('|'));
  const keys = new Set(rows.map(([en]) => en.toLowerCase()));
  function merge(pairs, column) {
    return pairs.filter(([en]) => !keys.has(en.toLowerCase()))
      .concat(rows.map(row => [row[0], row[column]]));
  }
  window.FateJapaneseContent = merge(window.FateJapaneseContent, 1);
  window.FateJapaneseCatalog = Object.fromEntries(
    Object.entries(window.FateJapaneseCatalog).filter(([en]) => !keys.has(en.toLowerCase()))
  );
  window.FateChineseContent = merge(window.FateChineseContent, 2);
})();
