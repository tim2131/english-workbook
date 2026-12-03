// 全真模擬測驗 第 3 回：聽力 100 題（Part 1–4），原創題目
import { g1, g2, g34, q, type BookContent } from './types'

export const m3: BookContent = {
  id: 'm3',
  name: '全真模擬測驗 第 3 回',
  kind: '模擬測驗',
  minutes: 75,
  price: 180,
  onSale: true,
  sort: 1,
  intro: '本題本共 100 題，作答時間 75 分鐘，適合目前分數 550–700、想在兩個月內拉到 750 的考生。題目難度與題型比例對齊正式測驗。',
  points: ['四個 Part 完整收錄，可單獨練習', '每題附中文解析與該題型答對率', '交卷後可重複作答，紀錄分別保存', '購買後永久開通，不限裝置'],
  skin: ['#1B6FB5', '#FFFFFF', '#F6AD43'],
  groups: [
    // ---------------------------------------------------------------- Part 1 照片描述
    g1('office', '人物動作', ['A woman is typing on a laptop.', 'A woman is closing a window.', 'A man is filing some documents.', 'Some chairs are stacked in a corner.'], 0,
      '照片中女子正在筆電上打字，(A) 正確。(B) 沒有關窗動作；(C) 照片中沒有男子；(D) 椅子並未堆疊。'),
    g1('cafe', '人物動作', ['A customer is paying at the counter.', 'A server is pouring coffee into a cup.', 'Some cups are being washed in a sink.', 'The café is closed for the day.'], 1,
      '店員正把咖啡倒進杯子，(B) 正確。(A) 沒有付款動作；(C) 沒有洗杯子；(D) 店內有人營業中。'),
    g1('warehouse', '場景描述', ['A worker is climbing a ladder.', 'Boxes have been stacked on shelves.', 'A truck is being unloaded.', 'The shelves are completely empty.'], 1,
      '倉庫貨架上堆放著箱子，(B) 用現在完成被動描述狀態，正確。(A)(C) 照片沒有梯子與卡車；(D) 與事實相反。'),
    g1('meeting', '人物動作', ['The people are shaking hands.', 'A man is pointing at a chart.', 'Someone is turning off a projector.', 'The room is being cleaned.'], 1,
      '會議中男子正指著圖表說明，(B) 正確。注意 (C) 出現 projector 這個照片中的物品，但動作錯誤，是常見陷阱。'),
    g1('park', '場景描述', ['Some people are jogging along a path.', 'A bench is being painted.', 'Trees line both sides of the walkway.', 'Leaves are being raked into a pile.'], 2,
      '步道兩旁種著樹，(C) line 當動詞「沿著…排列」，正確。照片中沒有人在慢跑、油漆或掃落葉。'),
    g1('library', '人物動作', ['A woman is reaching for a book on a shelf.', 'A woman is reading at a desk.', 'Books are scattered on the floor.', 'A librarian is stamping a card.'], 0,
      '女子伸手拿書架上的書，(A) 正確。reach for 是 Part 1 高頻片語；(B) 她不是坐著閱讀。'),
    // ---------------------------------------------------------------- Part 2 應答問題
    g2('Wh 問句', 'When does the quarterly meeting start?', ['In the main conference room.', 'At ten o\'clock tomorrow.', 'Yes, it was very productive.'], 1, 'When 問時間，(B) 回答明天十點，正確。(A) 回答地點；(C) Wh 問句不能用 Yes 回答。'),
    g2('Wh 問句', 'Where should I put these sample boxes?', ['Next to the reception desk, please.', 'About twenty of them.', 'They arrived this morning.'], 0, 'Where 問地點，(A) 放在接待櫃台旁，正確。(B) 回答數量；(C) 回答時間。'),
    g2('Yes/No 問句', 'Have you finished the budget report?', ['The budget was approved.', 'Almost — I just need to check the figures.', 'I\'ll report to the manager.'], 1, '問是否完成報告，(B) 「快好了，只剩核對數字」間接回答，正確。(A)(C) 重複 budget、report 字眼，是同字陷阱。'),
    g2('請求建議', 'Could you help me move this table?', ['Sure, where do you want it?', 'It\'s a new table.', 'The movie was great.'], 0, '請求協助，(A) 答應並追問位置，正確。(C) movie 與 move 音近，是諧音陷阱。'),
    g2('Wh 問句', 'Who is in charge of the new client account?', ['It\'s a free account.', 'Ms. Park is handling it.', 'By credit card.'], 1, 'Who 問人，(B) 朴小姐負責，正確。'),
    g2('選擇疑問', 'Would you prefer the window seat or the aisle seat?', ['The aisle, please.', 'Yes, I would.', 'The flight is on time.'], 0, '二選一的問句要選其一回答，(A) 正確。選擇疑問句通常不能用 Yes/No 回答。'),
    g2('直述句', 'The printer on the second floor is out of paper again.', ['I\'ll get some from the supply room.', 'He printed it yesterday.', 'On the second floor.'], 0, '直述句陳述問題，(A) 提出解決方式，正確。(C) 只是重複句中的地點。'),
    g2('Wh 問句', 'Why was the training session postponed?', ['Because the instructor is sick.', 'Next Thursday afternoon.', 'In Room 204.'], 0, 'Why 問原因，(A) 用 Because 說明講師生病，正確。'),
    g2('附加問句', 'You\'ve met our new sales director, haven\'t you?', ['No, not yet.', 'Sales went up last month.', 'At the main entrance.'], 0, '附加問句確認是否見過，(A) 「還沒」，正確。'),
    g2('Wh 問句', 'How long will the renovation take?', ['About three weeks.', 'It costs a lot.', 'The lobby and the hallway.'], 0, 'How long 問期間，(A) 大約三週，正確。'),
    g2('請求建議', 'Why don\'t we order lunch for the team?', ['That\'s a good idea.', 'Because I was busy.', 'At the corner restaurant.'], 0, 'Why don\'t we… 是提議而非問原因，(A) 表示贊同，正確；(B) 是把它誤當成 Why 問句的陷阱。'),
    g2('Yes/No 問句', 'Is the shuttle bus to the airport still running?', ['Every thirty minutes until midnight.', 'I usually run in the morning.', 'It\'s a large airport.'], 0, '問接駁車是否還有，(A) 說明到午夜每三十分鐘一班，間接回答「有」，正確。'),
    g2('Wh 問句', 'Which supplier offered the lowest price?', ['The one in Taichung.', 'Prices will go up.', 'I\'ll offer to help.'], 0, 'Which 問哪一家，(A) 台中那家，正確。'),
    g2('直述句', 'I can\'t find the file for the Henderson project.', ['Did you check the shared drive?', 'It\'s a big project.', 'Henderson called yesterday.'], 0, '找不到檔案，(A) 反問是否查過共用雲端，正確。用問句回應直述句很常見。'),
    g2('Wh 問句', 'What time does the store open on Sundays?', ['Not until eleven.', 'It\'s closed for renovation.', 'On Main Street.'], 0, 'What time 問時間，(A) 十一點才開，正確。(B) 雖然可能，但沒有回答週日營業時間。'),
    g2('請求建議', 'Would you mind sending me the agenda?', ['Not at all. I\'ll do it now.', 'Yes, it was sent.', 'The agenda is long.'], 0, 'Would you mind… 表示請求，答應時用 Not at all，(A) 正確。'),
    g2('Yes/No 問句', 'Do you know if Mr. Lin has arrived?', ['His train is running late.', 'He lives in Tainan.', 'Yes, I know the way.'], 0, '問林先生到了沒，(A) 「他的火車誤點」間接表示還沒到，正確。'),
    g2('Wh 問句', 'How many people signed up for the workshop?', ['Around forty so far.', 'On the sign-up sheet.', 'It was a great workshop.'], 0, 'How many 問數量，(A) 目前約四十人，正確。'),
    g2('選擇疑問', 'Should we take a taxi or walk to the hotel?', ['It\'s only five minutes on foot.', 'Yes, we should.', 'The hotel has a pool.'], 0, '問搭計程車還是走路，(A) 走路只要五分鐘，暗示步行，正確。'),
    g2('直述句', 'The client wants to move the deadline up by a week.', ['That will be difficult.', 'He moved last year.', 'A week ago.'], 0, '客戶要提前截止日，(A) 表示有困難，是合理回應。'),
    g2('Wh 問句', 'Where can I get my parking ticket validated?', ['At the front desk.', 'About two hours.', 'It\'s a valid ticket.'], 0, 'Where 問地點，(A) 櫃台，正確。(C) valid 與 validated 字形相近，是陷阱。'),
    g2('附加問句', 'The new menu will be ready by Friday, won\'t it?', ['The designer says Thursday.', 'I\'d like the salad.', 'It\'s ready to eat.'], 0, '確認週五前完成，(A) 設計師說週四，表示會提早完成，正確。'),
    g2('Wh 問句', 'Who should I contact about a refund?', ['The customer service team.', 'Yes, it was refunded.', 'About fifty dollars.'], 0, 'Who 問對象，(A) 客服團隊，正確。'),
    g2('請求建議', 'Can I borrow your charger for a minute?', ['Of course, here you go.', 'It charges quickly.', 'In a minute or two.'], 0, '借充電器，(A) 答應並遞給對方，正確。'),
    g2('Yes/No 問句', 'Are the brochures for the trade show printed yet?', ['They\'ll be delivered this afternoon.', 'The show was popular.', 'I prefer the blue one.'], 0, '問手冊印好了沒，(A) 下午會送到，間接表示已印好，正確。'),
    // ---------------------------------------------------------------- Part 3 簡短對話（32–70）
    g34(3, `W: Hi, Daniel. Did the shipment of office chairs arrive this morning?
      M: Not yet. I called the supplier, and given the storm last night, all of their shipments will run behind schedule.
      W: That's a problem. The new staff start on Monday, and they'll need somewhere to sit.
      M: I'll ask facilities if we can borrow some chairs from the training room until the order comes in.`, [
      q('主旨', 'What are the speakers mainly discussing?', ['A late delivery', 'A job interview', 'A training course', 'An office move'], 0, '兩人討論椅子還沒送到，主旨是延遲的貨品。'),
      q('細節', 'Why is the shipment late?', ['The order was incorrect.', 'The supplier is short of staff.', 'There was bad weather.', 'The address was wrong.'], 2, '男子說 given the storm last night（因為昨晚的暴風雨），對應 bad weather。'),
      q('推論', 'What does the man imply about the delivery schedule?', ['It has been delayed by weather', 'It will remain unchanged', 'It applies only to local orders', 'It requires an extra fee'], 0, 'given the storm last night, shipments will run behind 表示貨運因天氣延誤，(A) 正確；(B) 與原文相反；(C)(D) 原文沒有提到。'),
    ]),
    g34(3, `M: Excuse me, I'm looking for a gift for my sister. She just started running.
      W: Our running watches are very popular. This one tracks distance and heart rate, and it's on sale this week.
      M: That sounds great, but I was hoping to spend less than a hundred dollars.
      W: In that case, I'd recommend this armband for her phone. It's only thirty dollars, and we can gift-wrap it for free.`, [
      q('推論', 'Where most likely are the speakers?', ['At a sporting goods store', 'At a fitness center', 'At a post office', 'At a hospital'], 0, '男子要買跑步用品當禮物，女子推薦手錶與臂套，地點最可能是運動用品店。'),
      q('細節', 'What is the man concerned about?', ['The size', 'The price', 'The color', 'The delivery time'], 1, '男子說希望花費低於一百元，擔心的是價格。'),
      q('細節', 'What does the woman offer to do?', ['Give a discount', 'Order a different color', 'Wrap a gift', 'Deliver an item'], 2, '女子說 we can gift-wrap it for free，提供免費包裝。'),
    ]),
    g34(3, `W: Kenji, the client from Osaka just emailed. They want to change Thursday's video call to Friday morning.
      M: Friday morning is fine for me, but I'm presenting at the sales conference until eleven.
      W: How about one o'clock, then? That's still morning for their team in the US office.
      M: Perfect. I'll send everyone an updated invitation right away.`, [
      q('主旨', 'What is the conversation mainly about?', ['Planning a business trip', 'Rescheduling a meeting', 'Preparing a presentation', 'Hiring a new employee'], 1, '客戶要把視訊會議從週四改到週五，主旨是改期。'),
      q('細節', 'Why is the man unavailable on Friday morning?', ['He will be on a flight.', 'He has a doctor\'s appointment.', 'He is giving a presentation.', 'He is meeting another client.'], 2, '男子說 I\'m presenting at the sales conference until eleven。'),
      q('下一步', 'What will the man do next?', ['Call the client', 'Book a room', 'Send an invitation', 'Revise a report'], 2, '最後男子說 I\'ll send everyone an updated invitation right away。'),
    ]),
    g34(3, `M: Good afternoon, City Dental Clinic. How can I help you?
      W: Hi, I have a cleaning appointment tomorrow at three, but something urgent has come up at work.
      M: No problem. We have an opening on Wednesday at nine a.m. or Thursday at four p.m.
      W: Thursday at four works. Oh, and has my new insurance information been added to my file?
      M: Let me check… Yes, it was updated last week.`, [
      q('推論', 'Who most likely is the man?', ['A dentist', 'A receptionist', 'An insurance agent', 'A pharmacist'], 1, '男子接聽診所電話並安排預約，最可能是櫃台人員。'),
      q('細節', 'Why does the woman call?', ['To ask about fees', 'To change an appointment', 'To cancel a payment', 'To get directions'], 1, '女子說工作臨時有急事，要更改明天的預約。'),
      q('細節', 'What does the woman ask about?', ['Parking', 'Her insurance', 'A prescription', 'Office hours'], 1, '女子詢問新的保險資料是否已加入檔案。'),
    ]),
    g34(3, `W: I just looked at the survey results from our new mobile app.
      M: How did it do? We spent months on that redesign.
      W: Most users love the new layout, but a lot of them said the checkout process takes too many steps.
      M: Hmm. Maybe we could let people save their payment information. I'll bring it up with the developers this afternoon.`, [
      q('主旨', 'What are the speakers discussing?', ['Customer feedback', 'A hiring plan', 'A product launch date', 'Advertising costs'], 0, '女子看了 App 問卷結果，兩人討論使用者回饋。'),
      q('細節', 'What problem do users mention?', ['The app is slow.', 'The checkout has too many steps.', 'The text is too small.', 'Prices are not clear.'], 1, '使用者說 checkout process takes too many steps。'),
      q('下一步', 'What will the man do this afternoon?', ['Meet with developers', 'Update a website', 'Write a survey', 'Call some customers'], 0, '男子說 I\'ll bring it up with the developers this afternoon。'),
    ]),
    g34(3, `M: Hi, I'm here to pick up a suit I dropped off for alterations last week. The name is Carlos Ruiz.
      W: Let me see… Mr. Ruiz, I'm sorry, but our tailor was out sick for two days, so your suit won't be ready until tomorrow.
      M: Oh no. I need it for a wedding tomorrow morning.
      W: I understand. We open at seven, and I'll make sure it's the first thing he finishes. There won't be any charge for the alterations.`, [
      q('推論', 'Where most likely does the woman work?', ['At a clothing repair shop', 'At a wedding hall', 'At a hotel', 'At a dry cleaner\'s warehouse'], 0, '男子來取修改的西裝，女子提到裁縫師，最可能是修改衣服的店。'),
      q('細節', 'Why is the suit not ready?', ['A part was missing.', 'An employee was sick.', 'The order was lost.', 'The shop was closed.'], 1, 'our tailor was out sick for two days，員工生病。'),
      q('細節', 'What does the woman offer?', ['A free service', 'A new suit', 'A delivery', 'A store credit'], 0, 'There won\'t be any charge，免費修改。'),
    ]),
    g34(3, `W: Tom, the projector in Conference Room B isn't working again.
      M: Again? That's the third time this month. We should just replace it.
      W: I agree, but the budget for new equipment isn't approved until next quarter.
      M: Then let's rent one for now. I'll call the rental company and have one delivered before the board meeting at two.`, [
      q('細節', 'What problem does the woman mention?', ['A room is double-booked.', 'A machine is broken.', 'A meeting was canceled.', 'A delivery is late.'], 1, '投影機又壞了。'),
      q('說話者意圖', 'Why does the man say, "That\'s the third time this month"?', ['To explain a delay', 'To suggest replacing an item', 'To correct a schedule', 'To praise a coworker'], 1, '強調一再故障，接著說 We should just replace it，意圖是建議汰換。'),
      q('下一步', 'What does the man say he will do?', ['Rent some equipment', 'Change a meeting room', 'Request a budget increase', 'Repair a projector'], 0, '男子說會打給租賃公司租一台。'),
    ]),
    g34(3, `M: Welcome to Harbor View Hotel. Checking in?
      W: Yes, I have a reservation under Lee. I asked for a room with a view of the harbor.
      M: Let me see… I'm sorry, Ms. Lee, all of our harbor-view rooms are occupied tonight. But I can upgrade you to a suite on the top floor at no extra cost.
      W: That would be lovely, thank you. Also, what time is breakfast served?
      M: From six-thirty to ten in the restaurant on the second floor.`, [
      q('細節', 'What did the woman request?', ['A late checkout', 'A room with a view', 'An airport shuttle', 'A quiet room'], 1, '女子預約時要求看得到港口的房間。'),
      q('細節', 'What does the man offer the woman?', ['A free upgrade', 'A meal voucher', 'A discount on parking', 'A different hotel'], 0, '免費升等到頂樓套房。'),
      q('細節', 'Where is breakfast served?', ['In the lobby', 'On the top floor', 'On the second floor', 'By the pool'], 2, '早餐在二樓餐廳。'),
    ]),
    g34(3, `W: Hi, Raj. Are you still planning to attend the marketing seminar in Kaohsiung next month?
      M: I'd like to, but the registration fee went up to eight hundred dollars.
      W: Did you know the company covers professional development costs? You just need to fill out a request form and get your manager's signature.
      M: Really? I didn't know that. I'll download the form from the intranet now.`, [
      q('主旨', 'What are the speakers mainly discussing?', ['A seminar', 'A sales report', 'A new office', 'A vacation'], 0, '兩人討論下個月在高雄的行銷研討會。'),
      q('細節', 'What is the man concerned about?', ['The travel time', 'The cost', 'The topic', 'The schedule'], 1, '報名費漲到八百元，他擔心費用。'),
      q('細節', 'According to the woman, what must the man do?', ['Submit a form', 'Pay in advance', 'Book a hotel', 'Give a speech'], 0, '要填申請表並取得主管簽名。'),
    ]),
    g34(3, `M: Excuse me, does this train stop at Taoyuan Airport?
      W: No, this is the express to Taipei Main Station. You'll need the commuter train on platform four.
      M: Oh, thank you. Do you know when the next one leaves? My flight is at six.
      W: They run every fifteen minutes, so you'll have plenty of time. It takes about forty minutes to get to the airport.`, [
      q('推論', 'Where are the speakers?', ['At a train station', 'At an airport', 'On a bus', 'At a travel agency'], 0, '詢問列車與月台，地點是火車站。'),
      q('細節', 'What does the woman tell the man?', ['To go to another platform', 'To buy a new ticket', 'To take a taxi', 'To ask an employee'], 0, '要搭四號月台的通勤列車。'),
      q('細節', 'How often do the commuter trains run?', ['Every ten minutes', 'Every fifteen minutes', 'Every thirty minutes', 'Every hour'], 1, 'They run every fifteen minutes。'),
    ]),
    g34(3, `W: Mark, I heard you're leading the team that's opening our new branch in Singapore.
      M: That's right. I'll be moving there in March for six months.
      W: That's exciting! Do you speak any Malay or Mandarin?
      M: A little Mandarin, but I've signed up for an online course. The company is paying for it.
      W: That's great. Let me know if you need any tips — I lived there for two years.`, [
      q('細節', 'What will the man do in March?', ['Retire', 'Move overseas', 'Start a new job', 'Take a vacation'], 1, '男子三月要搬去新加坡六個月。'),
      q('細節', 'What has the man signed up for?', ['A language course', 'A cooking class', 'A business trip', 'A conference'], 0, '報名了線上語言課程。'),
      q('推論', 'What does the woman imply?', ['She has visited Singapore once.', 'She can give the man advice.', 'She wants to join the team.', 'She speaks Malay fluently.'], 1, '她說住過兩年、需要建議可以找她，暗示她能提供建議。'),
    ]),
    g34(3, `M: Hi, I ordered a bookshelf from your website, but one of the side panels arrived cracked.
      W: I'm so sorry about that. Could you give me your order number?
      M: Sure, it's 4-7-2-9-1.
      W: Thank you. We'll send a replacement panel by express mail, so you should get it in two days. You don't need to return the damaged one.`, [
      q('細節', 'Why is the man calling?', ['To cancel an order', 'To report a damaged item', 'To ask for assembly help', 'To change his address'], 1, '書櫃側板送來時破了。'),
      q('細節', 'What does the woman ask for?', ['An order number', 'A photo', 'A receipt', 'A phone number'], 0, 'Could you give me your order number?'),
      q('細節', 'What will the company do?', ['Refund the money', 'Send a replacement part', 'Pick up the bookshelf', 'Send a technician'], 1, '寄出替換的側板，不需寄回壞的。'),
    ]),
    g34(3, `W: Have you tried the new Thai restaurant across the street?
      M: Yes, I went there for lunch yesterday. The food was excellent, but I waited almost thirty minutes for my order.
      W: Really? I was going to take some clients there on Friday.
      M: I'd call ahead and order in advance. They have a set lunch menu you can reserve.`, [
      q('主旨', 'What are the speakers talking about?', ['A restaurant', 'A client meeting', 'A cooking class', 'A trip to Thailand'], 0, '討論對面新開的泰式餐廳。'),
      q('細節', 'What did the man complain about?', ['The prices', 'The long wait', 'The small portions', 'The noise'], 1, '等餐將近三十分鐘。'),
      q('細節', 'What does the man suggest?', ['Going to a different place', 'Ordering ahead of time', 'Eating in the office', 'Going on Thursday'], 1, '建議先打電話預訂套餐。'),
    ]),
    // ---------------------------------------------------------------- Part 4 簡短獨白（71–100）
    g34(4, `Good morning, everyone, and welcome to Greenfield Electronics. I'm Sophie, and I'll be leading your orientation today. This morning, we'll tour the factory floor and the research lab. Please remember that safety glasses must be worn at all times in the factory area — you'll find them in the basket by the door. After lunch, you'll meet with your department managers to discuss your first projects.`, [
      q('推論', 'Who most likely are the listeners?', ['New employees', 'Factory inspectors', 'Potential investors', 'Tour guides'], 0, 'orientation（新人訓練）並說下午與部門主管討論第一個專案，聽眾是新進員工。'),
      q('細節', 'What must the listeners do in the factory area?', ['Sign a form', 'Wear safety glasses', 'Turn off their phones', 'Stay with a partner'], 1, 'safety glasses must be worn at all times。'),
      q('細節', 'What will happen after lunch?', ['A factory tour', 'A safety test', 'Meetings with managers', 'A product demonstration'], 2, '午餐後與部門主管會面。'),
    ]),
    g34(4, `Attention, shoppers. This week only, Fresh Mart is offering twenty percent off all frozen foods. And don't miss our bakery, where every loaf of bread is baked fresh each morning. If you sign up for our free membership card at the customer service desk today, you'll also receive a coupon for five dollars off your next purchase. Thank you for shopping at Fresh Mart.`, [
      q('推論', 'Where is the announcement being made?', ['At a supermarket', 'At a bakery school', 'At a restaurant', 'At a farm'], 0, 'Attention, shoppers 與冷凍食品折扣，地點是超市。'),
      q('細節', 'According to the advertisement, why should customers visit the store this week?', ['To schedule an appointment', 'To ask for a refund', 'To apply for a job', 'To get a discount on frozen foods'], 3, '本週冷凍食品八折，是本週來店的理由。'),
      q('細節', 'How can listeners receive a coupon?', ['By spending fifty dollars', 'By signing up for a membership', 'By completing a survey', 'By visiting the website'], 1, '在服務台辦會員卡可得五元折價券。'),
    ]),
    g34(4, `Hi, this is Angela from Bright Path Travel returning your call about the tour to Hualien. Unfortunately, the Saturday tour you asked about is already full. However, we still have seats on the Sunday tour, which follows the same route and includes lunch at a local restaurant. If you'd like to book it, please call me back by Thursday, as seats are filling up quickly. My number is 02-2765-3310.`, [
      q('主旨', 'What is the purpose of the message?', ['To confirm a payment', 'To respond to an inquiry', 'To cancel a reservation', 'To advertise a new hotel'], 1, '回電說明詢問的花蓮行程，目的是回覆詢問。'),
      q('細節', 'What problem does the speaker mention?', ['A tour is fully booked.', 'A price has increased.', 'A road is closed.', 'A guide is unavailable.'], 0, '週六的行程已額滿。'),
      q('細節', 'What does the speaker ask the listener to do?', ['Pay a deposit', 'Call back by Thursday', 'Visit the office', 'Send an email'], 1, 'please call me back by Thursday。'),
    ]),
    g34(4, `And now for the traffic report. Drivers heading north on Highway 3 should expect delays of up to thirty minutes near the Hsinchu exit, where road repairs are under way. Two lanes will remain closed until five p.m. If possible, take Route 68 instead. Meanwhile, rain is expected to continue throughout the evening, so please drive carefully.`, [
      q('細節', 'What is causing the delays?', ['An accident', 'Road repairs', 'A parade', 'Heavy snow'], 1, 'road repairs are under way。'),
      q('細節', 'What does the speaker recommend?', ['Using a different route', 'Taking the train', 'Leaving after five', 'Checking a website'], 0, '建議改走 68 號道路。'),
      q('細節', 'What is said about the weather?', ['It will be sunny.', 'It will continue raining.', 'It will be windy.', 'It will get colder.'], 1, 'rain is expected to continue throughout the evening。'),
    ]),
    g34(4, `Thank you all for coming to tonight's awards dinner. Our final award, Employee of the Year, goes to Lisa Chen from the customer support team. Over the past year, Lisa trained twelve new team members and helped reduce customer waiting times by forty percent. Lisa, please come up to the stage to accept your award, and then we'll begin the dessert buffet.`, [
      q('推論', 'Where is the talk taking place?', ['At an awards dinner', 'At a job fair', 'At a training session', 'At a press conference'], 0, 'tonight\'s awards dinner。'),
      q('細節', 'What did Lisa Chen accomplish?', ['She opened a new office.', 'She reduced customer waiting times.', 'She won a sales contest.', 'She designed a product.'], 1, '把客戶等待時間縮短四成。'),
      q('下一步', 'What will happen after Lisa accepts her award?', ['A speech by the president', 'A dessert buffet', 'A photo session', 'A musical performance'], 1, 'then we\'ll begin the dessert buffet。'),
    ]),
    g34(4, `Hello, Mr. Yang. This is Peter from Lakeside Auto Repair. We've finished inspecting your car. The brakes are in good condition, but the front tires are quite worn and should be replaced soon. We have the tires in stock, and we could replace them today for two hundred and forty dollars. Please let us know if you'd like us to go ahead. Your car will be ready by four o'clock either way.`, [
      q('推論', 'Who most likely is the speaker?', ['A car mechanic', 'A salesperson', 'A driving instructor', 'An insurance agent'], 0, '修車廠人員報告檢查結果。'),
      q('細節', 'What does the speaker recommend?', ['Replacing the brakes', 'Replacing the tires', 'Buying a new car', 'Cleaning the engine'], 1, '前輪胎磨損應更換。'),
      q('細節', 'When will the car be ready?', ['By noon', 'By two o\'clock', 'By four o\'clock', 'Tomorrow morning'], 2, 'ready by four o\'clock either way。'),
    ]),
    g34(4, `Welcome to the National Science Museum. Before you begin your visit, please note that the Space Gallery on the third floor is closed today for maintenance. However, our new Ocean Life exhibition has just opened on the first floor, and visitors can see a live demonstration in the touch pool every hour on the hour. Also, the museum café is offering a free drink with any lunch set purchased before noon.`, [
      q('細節', 'What is closed today?', ['The museum café', 'The Space Gallery', 'The gift shop', 'The touch pool'], 1, '三樓太空展廳今天維修關閉。'),
      q('細節', 'How often is the live demonstration held?', ['Every hour', 'Every thirty minutes', 'Twice a day', 'Once a day'], 0, 'every hour on the hour，每整點一次。'),
      q('細節', 'What can visitors get before noon?', ['A discounted ticket', 'A free drink', 'A souvenir', 'A guided tour'], 1, '中午前買午餐套餐送飲料。'),
    ]),
    g34(4, `Hi team, quick update on the website launch. The design is finished, and the developers are testing the shopping cart this week. We found a few problems with payments on mobile devices, so we've decided to move the launch from June first to June fifteenth. That gives us two extra weeks for testing. Please update your project calendars, and send me any marketing materials that mention the old date.`, [
      q('主旨', 'What is the speaker mainly discussing?', ['A website launch', 'A team dinner', 'A new product', 'A budget review'], 0, '網站上線進度更新。'),
      q('細節', 'Why has the launch been delayed?', ['The designer left the company.', 'There were payment problems.', 'The budget was cut.', 'A server was damaged.'], 1, 'problems with payments on mobile devices。'),
      q('細節', 'What does the speaker ask listeners to send?', ['A testing report', 'Marketing materials', 'Customer reviews', 'A new design'], 1, '寄給他提到舊日期的行銷素材。'),
    ]),
    g34(4, `This is a message for passengers on Flight 217 to Seoul. Due to a mechanical inspection, the departure has been delayed by approximately one hour. The new departure time is ten-fifteen. Passengers can collect a meal voucher at the service counter near Gate 12. We apologize for the inconvenience and will provide further updates as soon as they become available.`, [
      q('細節', 'Why is the flight delayed?', ['Bad weather', 'A mechanical inspection', 'A crew change', 'Heavy air traffic'], 1, 'Due to a mechanical inspection。'),
      q('細節', 'What is the new departure time?', ['9:15', '10:15', '10:50', '11:15'], 1, 'The new departure time is ten-fifteen。'),
      q('細節', 'What can passengers get at the service counter?', ['A meal voucher', 'A new ticket', 'A hotel room', 'A seat upgrade'], 0, '可在 12 號登機門附近櫃台領餐券。'),
    ]),
    g34(4, `Thanks for joining today's webinar on time management. My name is Dr. Helen Wu. Many of us start the day by checking email, but research shows this makes us less productive. Instead, I recommend spending the first hour of your workday on your most important task. In a moment, I'll share a simple planning sheet you can download and print. Please type your questions in the chat box at any time.`, [
      q('主旨', 'What is the topic of the webinar?', ['Email security', 'Time management', 'Public speaking', 'Healthy eating'], 1, 'webinar on time management。'),
      q('細節', 'What does the speaker recommend?', ['Checking email first', 'Working on the most important task first', 'Taking more breaks', 'Working from home'], 1, '把一天的第一個小時花在最重要的工作上。'),
      q('下一步', 'What will the speaker do next?', ['Answer questions', 'Share a document', 'Show a video', 'Introduce a guest'], 1, '接著分享可下載的規劃表。'),
    ]),
  ],
}
