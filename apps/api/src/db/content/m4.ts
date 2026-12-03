// 全真模擬測驗 第 4 回：聽力 100 題（Part 1–4），原創題目
import { g1, g2, g34, q, type BookContent } from './types'

export const m4: BookContent = {
  id: 'm4',
  name: '全真模擬測驗 第 4 回',
  kind: '模擬測驗',
  minutes: 75,
  price: 180,
  onSale: true,
  sort: 2,
  intro: '第 4 回加重 Part 3、Part 4 的推論題與說話者意圖題，適合已經考過一次、想突破 700 分的考生。共 100 題，作答時間 75 分鐘。',
  points: ['推論題、意圖題比例提高', '每題附中文解析與錄音稿', '交卷後可查看分項表現與弱點', '購買後永久開通，不限裝置'],
  skin: ['#12406E', '#FFFFFF', '#65BCEA'],
  groups: [
    // ---------------------------------------------------------------- Part 1
    g1('kitchen', '人物動作', ['A chef is chopping vegetables.', 'A chef is washing some pans.', 'Plates are being stacked on a shelf.', 'The kitchen is empty.'], 0, '廚師正在切菜，(A) 正確。chop 是 Part 1 常見的動作動詞。'),
    g1('airport', '場景描述', ['Passengers are boarding a plane.', 'Some travelers are seated in a waiting area.', 'A pilot is checking a map.', 'Luggage is being loaded onto a cart.'], 1, '候機區有旅客坐著等待，(B) 正確。'),
    g1('street', '人物動作', ['A man is riding a bicycle down the street.', 'A man is repairing a tire.', 'Some cars are parked in a garage.', 'A woman is crossing a bridge.'], 0, '男子在街上騎腳踏車，(A) 正確。'),
    g1('store', '場景描述', ['A shopper is pushing a cart.', 'Products are displayed on shelves.', 'A cashier is counting money.', 'Boxes are being opened.'], 1, '貨架上陳列著商品，(B) 被動語態描述狀態，正確。'),
    g1('construction', '人物動作', ['Some workers are wearing helmets.', 'A building is being demolished.', 'A crane is lying on the ground.', 'The workers are eating lunch.'], 0, '工人戴著安全帽，(A) 用 wearing 描述穿戴狀態，正確。注意 putting on 才是「正在戴上」的動作。'),
    g1('presentation', '人物動作', ['A woman is addressing an audience.', 'A woman is adjusting a microphone stand.', 'The audience is leaving the room.', 'Some papers are being handed out.'], 0, '女子正在對聽眾演講，(A) address 作「對…講話」，正確。'),
    // ---------------------------------------------------------------- Part 2
    g2('Wh 問句', 'Where is the nearest post office?', ['Two blocks down on the left.', 'I\'ll mail it tomorrow.', 'It closes at five.'], 0, 'Where 問地點，(A) 正確。'),
    g2('Wh 問句', 'When will the new software be installed?', ['Over the weekend.', 'The IT department.', 'It\'s very easy to use.'], 0, 'When 問時間，(A) 這個週末，正確。'),
    g2('Yes/No 問句', 'Did you get my email about the schedule change?', ['Yes, I\'ve already updated my calendar.', 'The schedule is on the wall.', 'I\'ll change my clothes.'], 0, '問是否收到信，(A) 正確。(C) change 是同字陷阱。'),
    g2('Wh 問句', 'Who\'s going to pick up the visitors from the airport?', ['I think Jason volunteered.', 'At gate seven.', 'They\'re from Japan.'], 0, 'Who 問人，(A) 傑森自願去，正確。'),
    g2('請求建議', 'Could you review this contract before lunch?', ['I\'ll look at it right now.', 'I had a sandwich.', 'The contract was signed.'], 0, '請求在午餐前審閱合約，(A) 答應，正確。'),
    g2('選擇疑問', 'Do you want to meet on Tuesday or Wednesday?', ['Either day is fine with me.', 'Yes, we did.', 'It\'s a weekly meeting.'], 0, '問週二或週三，(A) 哪天都可以，也是有效回答。'),
    g2('直述句', 'This copier keeps jamming.', ['Let me call the repair service.', 'I\'ll have a coffee.', 'Twenty copies, please.'], 0, '影印機一直卡紙，(A) 提出叫維修，正確。'),
    g2('Wh 問句', 'Why is the lobby so crowded today?', ['There\'s a job fair on the first floor.', 'Around three hundred people.', 'Yes, it is.'], 0, 'Why 問原因，(A) 一樓有徵才博覽會，正確。'),
    g2('附加問句', 'The bank is open on Saturdays, isn\'t it?', ['Only in the morning.', 'I opened an account.', 'On Saturday night.'], 0, '確認週六有營業，(A) 只有上午，正確。'),
    g2('Wh 問句', 'How much does it cost to ship this package overseas?', ['It depends on the weight.', 'By next Friday.', 'To Canada.'], 0, 'How much 問費用，(A) 視重量而定，正確。'),
    g2('請求建議', 'Let\'s take a short break before we continue.', ['Good idea. I need some coffee.', 'It broke last week.', 'Continue to the next street.'], 0, '提議休息，(A) 贊同，正確。(B) broke 與 break 字形相近。'),
    g2('Yes/No 問句', 'Has the conference room been reserved for Friday?', ['Kevin booked it yesterday.', 'It\'s a big room.', 'I\'ll reserve my opinion.'], 0, '問會議室是否預約，(A) 凱文昨天訂了，正確。'),
    g2('Wh 問句', 'Which bus goes to the convention center?', ['Number 52.', 'The convention starts at nine.', 'I usually drive.'], 0, 'Which 問哪一班，(A) 52 號，正確。'),
    g2('直述句', 'I don\'t think we have enough chairs for the event.', ['I can borrow some from the cafeteria.', 'It was a great event.', 'Please have a seat.'], 0, '擔心椅子不夠，(A) 去餐廳借，正確。'),
    g2('Wh 問句', 'What did the customer complain about?', ['The late delivery.', 'He called this morning.', 'At the service desk.'], 0, 'What 問內容，(A) 延遲送貨，正確。'),
    g2('請求建議', 'Would you like me to print the slides for you?', ['That would be helpful, thanks.', 'I like the design.', 'The printer is new.'], 0, '主動提議幫忙，(A) 接受，正確。'),
    g2('Yes/No 問句', 'Is Ms. Huang available for a call this afternoon?', ['She\'s in meetings until four.', 'Yes, it\'s available online.', 'I called yesterday.'], 0, '問黃小姐下午能否通話，(A) 開會到四點，間接回答，正確。'),
    g2('Wh 問句', 'How often do you update the price list?', ['Once a month.', 'About ten dollars.', 'It\'s on the website.'], 0, 'How often 問頻率，(A) 每月一次，正確。'),
    g2('選擇疑問', 'Should I send the invoice by email or by post?', ['Email is faster.', 'Yes, please send it.', 'The post office is closed.'], 0, '問用電郵或郵寄，(A) 電郵比較快，暗示用電郵，正確。'),
    g2('直述句', 'The sales figures for May look much better.', ['Yes, the new campaign really worked.', 'I\'ll figure it out.', 'In May.'], 0, '五月業績變好，(A) 說明是新活動的效果，正確。'),
    g2('Wh 問句', 'Where did you buy that desk lamp?', ['At the furniture store on Fifth Avenue.', 'Last weekend.', 'It\'s very bright.'], 0, 'Where 問地點，(A) 正確。'),
    g2('附加問句', 'You\'re coming to the team dinner, aren\'t you?', ['I wouldn\'t miss it.', 'The dinner was delicious.', 'At seven-thirty.'], 0, '確認是否參加，(A)「我不會錯過」表示會去，正確。'),
    g2('Wh 問句', 'Who approved the new parking policy?', ['The building manager.', 'In the parking garage.', 'It starts next month.'], 0, 'Who 問人，(A) 大樓經理，正確。'),
    g2('請求建議', 'Can you show me how to use the new scanner?', ['Sure, it only takes a minute.', 'It\'s a new show.', 'I scanned it already.'], 0, '請對方示範掃描器，(A) 答應，正確。'),
    g2('Yes/No 問句', 'Are we still on schedule for the product launch?', ['We\'re actually a few days ahead.', 'The product is popular.', 'I\'ll launch the app.'], 0, '問是否如期，(A) 還提前幾天，正確。'),
    // ---------------------------------------------------------------- Part 3
    g34(3, `M: Hi, Ellen. I'm putting together the agenda for next week's staff meeting. Do you have anything to add?
      W: Yes, I'd like ten minutes to talk about the new expense reporting system.
      M: Sure. Is it replacing the paper forms?
      W: Exactly. Starting next month, everyone will submit receipts through the mobile app. I'll do a quick demonstration so people know how it works.`, [
      q('主旨', 'What is the man preparing?', ['A meeting agenda', 'A budget report', 'A training manual', 'A job description'], 0, '男子正在準備員工會議議程。'),
      q('細節', 'What will change next month?', ['The office location', 'The way expenses are reported', 'The meeting schedule', 'The payment date'], 1, '下個月起用手機 App 提交收據。'),
      q('細節', 'What does the woman plan to do?', ['Hire an assistant', 'Give a demonstration', 'Collect paper forms', 'Write a report'], 1, '她會做簡短示範。'),
    ]),
    g34(3, `W: Good morning. I'd like to open a business account for my bakery.
      M: Certainly. Do you have your business registration certificate with you?
      W: I have a copy on my phone. Is that OK?
      M: I'm afraid we need the original document. But I can start the application today, and you can bring the certificate when you come back to sign.`, [
      q('推論', 'Where most likely are the speakers?', ['At a bank', 'At a bakery', 'At a city office', 'At a law firm'], 0, '要開立商業帳戶，地點最可能是銀行。'),
      q('細節', 'What problem does the woman have?', ['She forgot her password.', 'She does not have an original document.', 'She is late for an appointment.', 'She lost her phone.'], 1, '她只有手機裡的影本，需要正本。'),
      q('細節', 'What does the man offer to do?', ['Start the application', 'Waive a fee', 'Call her accountant', 'Mail some forms'], 0, '今天可以先開始申請。'),
    ]),
    g34(3, `M: Rachel, have you seen the new coffee machine in the break room?
      W: I have! It makes lattes and cappuccinos. But I couldn't figure out how to use it.
      M: Neither could I. There's no instruction sheet.
      W: Well, I'll stop by the facilities office after lunch — they ordered it, so they must have the manual.`, [
      q('主旨', 'What are the speakers discussing?', ['A new appliance', 'A café menu', 'A lunch order', 'An office party'], 0, '討論休息室的新咖啡機。'),
      q('說話者意圖', 'What does the man mean when he says, "Neither could I"?', ['He also had trouble using the machine.', 'He doesn\'t drink coffee.', 'He couldn\'t find the break room.', 'He disagrees with the woman.'], 0, '回應女子「不會用」，表示他也不會用。'),
      q('下一步', 'What will the woman do after lunch?', ['Buy some coffee', 'Visit an office', 'Write instructions', 'Call a technician'], 1, '午餐後去總務辦公室拿說明書。'),
    ]),
    g34(3, `W: Hello, I'm calling about the apartment for rent on Maple Street. Is it still available?
      M: Yes, it is. It's a two-bedroom unit on the fifth floor with a balcony.
      W: Does the building have an elevator? I have a lot of heavy furniture.
      M: It does, and there's also a parking space included. Would you like to see it this weekend?
      W: Saturday morning would be great.`, [
      q('細節', 'Why is the woman calling?', ['To ask about an apartment', 'To complain about noise', 'To pay her rent', 'To order furniture'], 0, '詢問楓樹街出租的公寓。'),
      q('細節', 'What does the woman ask about?', ['A balcony', 'An elevator', 'Pets', 'The rent'], 1, '她問大樓有沒有電梯。'),
      q('細節', 'When will the woman visit?', ['Friday evening', 'Saturday morning', 'Sunday afternoon', 'Monday morning'], 1, 'Saturday morning would be great。'),
    ]),
    g34(3, `M: The sales numbers for our new energy drink came in. They're lower than we expected.
      W: I saw that. The feedback says customers like the taste, but they think the can looks too much like a soda.
      M: So they don't realize it's an energy drink?
      W: Right. I'd suggest we work with the design team on new packaging before the summer campaign.`, [
      q('細節', 'What problem are the speakers discussing?', ['Low sales', 'High costs', 'A late shipment', 'A staff shortage'], 0, '新能量飲料業績低於預期。'),
      q('推論', 'According to the woman, why are customers confused?', ['The price is unclear.', 'The packaging is misleading.', 'The taste has changed.', 'The ads are too short.'], 1, '罐子太像汽水，顧客沒發現是能量飲料，即包裝造成誤解。'),
      q('細節', 'What does the woman suggest?', ['Lowering the price', 'Changing the packaging', 'Hiring a new team', 'Canceling a campaign'], 1, '建議與設計團隊重新設計包裝。'),
    ]),
    g34(3, `W: Excuse me, I'm trying to get to the Riverside Concert Hall. Am I going in the right direction?
      M: You are, but it's a long walk — about thirty minutes from here.
      W: Oh, the concert starts in twenty minutes.
      M: Then you should take the number 8 bus. The stop is right across the street, and it goes straight there.`, [
      q('細節', 'Where does the woman want to go?', ['To a concert hall', 'To a bus station', 'To a riverside park', 'To a museum'], 0, '她要去河濱音樂廳。'),
      q('說話者意圖', 'Why does the woman say, "the concert starts in twenty minutes"?', ['To express worry about being late', 'To invite the man', 'To ask for a ticket', 'To complain about the schedule'], 0, '走路要三十分鐘但音樂會二十分鐘後開始，表達擔心遲到。'),
      q('細節', 'What does the man suggest?', ['Taking a taxi', 'Taking a bus', 'Calling the hall', 'Walking faster'], 1, '建議搭 8 號公車。'),
    ]),
    g34(3, `M: Hi, I'm Victor from the IT department. I heard your laptop won't connect to the network.
      W: That's right. It started this morning after the system update.
      M: A few people have had the same problem. I'll need to reinstall the network driver, which takes about twenty minutes.
      W: That's fine. I'll go to my meeting now, so you can work on it while I'm gone.`, [
      q('推論', 'Who is the man?', ['A technician', 'A sales representative', 'A new manager', 'A delivery worker'], 0, '資訊部門人員，來修網路問題。'),
      q('細節', 'When did the problem start?', ['Last week', 'Yesterday afternoon', 'After an update this morning', 'During a meeting'], 2, '今天早上系統更新後開始。'),
      q('細節', 'What will the woman do?', ['Buy a new laptop', 'Attend a meeting', 'Call the help desk', 'Restart her computer'], 1, '她先去開會。'),
    ]),
    g34(3, `W: Andrew, the caterer just called. They can't deliver the lunch for tomorrow's workshop until twelve-thirty.
      M: But the lunch break starts at noon. Forty people will be waiting.
      W: I know. What if we moved the afternoon speaker earlier and started lunch at twelve-thirty instead?
      M: That could work. I'll check with the speaker right now.`, [
      q('細節', 'What problem does the woman report?', ['A delivery will be late.', 'A speaker canceled.', 'A room is too small.', 'The food is too expensive.'], 0, '外燴要十二點半才能送達。'),
      q('細節', 'How many people will attend the workshop?', ['Twelve', 'Twenty', 'Thirty', 'Forty'], 3, 'Forty people will be waiting。'),
      q('下一步', 'What will the man do next?', ['Call the caterer', 'Contact a speaker', 'Order more food', 'Cancel the workshop'], 1, '他要去跟講者確認。'),
    ]),
    g34(3, `M: Welcome to Sunrise Fitness. Are you interested in a membership?
      W: Yes, but I travel a lot for work. Can I use the gym at other locations?
      M: With our premium plan, you can use any of our forty gyms across the country. It's sixty dollars a month.
      W: That sounds good. Is there a trial period?
      M: Yes, the first week is free. I just need a photo ID to set up your account.`, [
      q('推論', 'Why is the premium plan suitable for the woman?', ['She travels often.', 'She wants personal training.', 'She lives nearby.', 'She has a small budget.'], 0, '她常出差，高級方案可用全國四十家分店。'),
      q('細節', 'How much does the premium plan cost?', ['Forty dollars a month', 'Fifty dollars a month', 'Sixty dollars a month', 'Seventy dollars a month'], 2, 'It\'s sixty dollars a month。'),
      q('細節', 'What does the man ask for?', ['A credit card', 'A photo ID', 'A doctor\'s note', 'A phone number'], 1, '需要附照片的身分證件。'),
    ]),
    g34(3, `W: Paul, the regional director is visiting our store on Thursday.
      M: Thursday? I thought she was coming next month.
      W: She changed her plans. She wants to see how the new self-checkout machines are working.
      M: Then we'd better make sure all four machines are running. One of them has been showing an error message since Monday.
      W: I'll call the supplier and ask them to send someone tomorrow.`, [
      q('細節', 'Who is visiting the store?', ['A regional director', 'A new employee', 'A supplier', 'A journalist'], 0, '區域主管週四來訪。'),
      q('推論', 'What does the man imply when he says, "I thought she was coming next month"?', ['He is surprised by the date.', 'He will be on vacation.', 'He has met her before.', 'He wants to cancel the visit.'], 0, '他以為下個月才來，對日期感到意外。'),
      q('下一步', 'What will the woman do?', ['Contact a supplier', 'Buy a new machine', 'Train the staff', 'Close a checkout lane'], 0, '打給供應商請人明天來修。'),
    ]),
    g34(3, `M: I'm thinking about taking the evening accounting course at the community college.
      W: The one on Tuesdays and Thursdays? I took it last year. It was really useful.
      M: Did you find it hard to work all day and study at night?
      W: A little, but the instructor posts all the lectures online, so if you miss a class you can watch it later.`, [
      q('主旨', 'What are the speakers mainly discussing?', ['An evening course', 'A job opening', 'A tax deadline', 'A new instructor'], 0, '討論社區大學的夜間會計課。'),
      q('細節', 'What is the man worried about?', ['The cost', 'The location', 'Balancing work and study', 'The difficulty of the exams'], 2, '擔心白天工作晚上上課很辛苦。'),
      q('細節', 'According to the woman, what is helpful about the course?', ['It is free.', 'Lectures are available online.', 'Classes are short.', 'It includes a textbook.'], 1, '老師把所有課程放在網路上。'),
    ]),
    g34(3, `W: Hi, I'd like to return these headphones. The sound in the left ear cuts out.
      M: I'm sorry about that. Do you have your receipt?
      W: Here it is. I bought them two weeks ago.
      M: Thank you. Would you prefer a refund or an exchange? We have the same model in stock, or you could choose the newer version for an extra twenty dollars.
      W: I'll take the newer one.`, [
      q('細節', 'What is wrong with the headphones?', ['They are the wrong color.', 'One side does not work properly.', 'They are too large.', 'The battery does not charge.'], 1, '左耳聲音會中斷。'),
      q('細節', 'When did the woman buy the headphones?', ['Two days ago', 'Last week', 'Two weeks ago', 'Last month'], 2, 'I bought them two weeks ago。'),
      q('推論', 'What will the woman most likely do?', ['Get a full refund', 'Pay an additional amount', 'Return another day', 'Repair the headphones'], 1, '她選擇加二十元換新款，所以會多付一筆錢。'),
    ]),
    g34(3, `M: Good news, Jenny. The city approved our permit for the outdoor food festival.
      W: That's great! Now we can start contacting food vendors.
      M: Right. We have space for thirty booths. Should we send out invitations this week?
      W: Let's wait until Monday. I want to finalize the map of the booth locations first so vendors know where they'll be.`, [
      q('細節', 'What did the city approve?', ['A building plan', 'A festival permit', 'A new road', 'A budget increase'], 1, '市府核准了戶外美食節的許可。'),
      q('細節', 'How many booths will there be?', ['Thirteen', 'Twenty', 'Thirty', 'Forty'], 2, 'space for thirty booths。'),
      q('細節', 'Why does the woman want to wait until Monday?', ['To finish a map', 'To get more funding', 'To hire staff', 'To check the weather'], 0, '想先完成攤位位置圖。'),
    ]),
    // ---------------------------------------------------------------- Part 4
    g34(4, `Good evening, and welcome to tonight's performance of The Silver River. Before the show begins, please make sure your mobile phones are switched off. Photography and video recording are not permitted during the performance. The show will run for about two hours, with a fifteen-minute intermission. Refreshments will be available in the lobby during the break. Enjoy the show!`, [
      q('推論', 'Where is the announcement being made?', ['At a theater', 'At a museum', 'At an airport', 'At a restaurant'], 0, '演出前的廣播，地點是劇院。'),
      q('細節', 'What are listeners asked to do?', ['Turn off their phones', 'Take their seats quickly', 'Buy programs', 'Keep their tickets'], 0, '請關閉手機。'),
      q('細節', 'How long is the intermission?', ['Ten minutes', 'Fifteen minutes', 'Twenty minutes', 'Thirty minutes'], 1, 'a fifteen-minute intermission。'),
    ]),
    g34(4, `Hello, this is Mei from Northstar Printing. I'm calling about your order of five hundred brochures. We've finished the first print, but the blue on the cover looks a bit darker than in your design file. Before we print the rest, I'd like you to come in and check a sample. We're open until six today. If the color isn't what you wanted, we can adjust it at no extra cost.`, [
      q('推論', 'What type of business is Northstar?', ['A printing company', 'A design school', 'A paint store', 'A travel agency'], 0, '印刷公司。'),
      q('細節', 'What problem does the speaker mention?', ['A color looks different.', 'Some pages are missing.', 'The order is late.', 'The price has increased.'], 0, '封面的藍色比設計檔深。'),
      q('細節', 'What does the speaker ask the listener to do?', ['Send a new file', 'Check a sample', 'Pay a deposit', 'Cancel the order'], 1, '請對方來店確認樣品。'),
    ]),
    g34(4, `Welcome aboard the Blue Harbor ferry to Green Island. Our journey today will take about fifty minutes. The sea is a little rough this morning, so please remain seated while the ferry is moving. Life jackets are located under every seat. Snacks and drinks can be purchased at the counter on the lower deck. We will arrive at Green Island Pier at ten-forty.`, [
      q('推論', 'Who most likely is the speaker?', ['A ferry crew member', 'A tour guide on a bus', 'A flight attendant', 'A hotel manager'], 0, '渡輪上的廣播，說話者是船員。'),
      q('細節', 'Why are passengers asked to remain seated?', ['The sea is rough.', 'The ferry is crowded.', 'A safety check is under way.', 'The deck is wet.'], 0, 'The sea is a little rough。'),
      q('細節', 'Where can passengers buy snacks?', ['On the upper deck', 'On the lower deck', 'At the pier', 'At their seats'], 1, '下層甲板的櫃台。'),
    ]),
    g34(4, `Good morning. I'm calling from Westside Medical Center to remind you of your appointment with Dr. Chang on Wednesday at nine-thirty. Please arrive fifteen minutes early to complete a health questionnaire. Also, remember not to eat anything after midnight the night before, as you'll be having a blood test. If you need to reschedule, please call us at least twenty-four hours in advance.`, [
      q('主旨', 'What is the purpose of the call?', ['To confirm a payment', 'To remind someone of an appointment', 'To offer a job', 'To report test results'], 1, '提醒與張醫師的預約。'),
      q('細節', 'Why should the listener arrive early?', ['To fill out a questionnaire', 'To find parking', 'To pay a fee', 'To meet a nurse'], 0, '提早十五分鐘填健康問卷。'),
      q('細節', 'What should the listener avoid doing?', ['Drinking coffee in the morning', 'Eating after midnight', 'Exercising the day before', 'Taking medicine'], 1, '午夜後不要進食。'),
    ]),
    g34(4, `In business news today, Lumina Motors announced it will open a new electric vehicle factory in Tainan next year. The factory is expected to create about two thousand jobs. Company president Grace Lo said Tainan was chosen because of its skilled workforce and its port facilities. Construction will begin in April, and the first vehicles should come off the production line in late two thousand twenty-eight.`, [
      q('主旨', 'What is the news report mainly about?', ['A new factory', 'A company merger', 'A car recall', 'A port expansion'], 0, '宣布在台南設立電動車工廠。'),
      q('細節', 'How many jobs will be created?', ['About two hundred', 'About one thousand', 'About two thousand', 'About twenty thousand'], 2, 'about two thousand jobs。'),
      q('細節', 'Why was Tainan chosen?', ['Low land prices', 'Skilled workers and port facilities', 'Government grants', 'Its location near Taipei'], 1, 'skilled workforce and its port facilities。'),
    ]),
    g34(4, `Hi everyone, it's Brian. I wanted to let you know that our office will be closed next Friday for the building's electrical inspection. Please plan to work from home that day. If you need to come in to pick up anything, the building will be open until noon on Thursday. Also, remember to save your files to the shared drive before you leave on Thursday, since the computers will be shut down.`, [
      q('細節', 'Why will the office be closed?', ['For a holiday', 'For an inspection', 'For a renovation', 'For a company event'], 1, '大樓電力檢查。'),
      q('細節', 'What are listeners asked to do next Friday?', ['Work from home', 'Attend a training', 'Visit a client', 'Take a day off'], 0, 'plan to work from home。'),
      q('細節', 'What should listeners do before leaving on Thursday?', ['Turn off the lights', 'Save their files', 'Return their keys', 'Clean their desks'], 1, '把檔案存到共用雲端。'),
    ]),
    g34(4, `Are you looking for a reliable cleaning service for your office? At Sparkle Clean, our trained staff work in the evening, so your business is never disturbed. We use only environmentally friendly products, and every contract comes with a satisfaction guarantee. Call us this month to receive your first cleaning at half price. Visit our website to see reviews from more than three hundred local businesses.`, [
      q('細節', 'What is being advertised?', ['An office cleaning service', 'A furniture store', 'A recycling program', 'A security company'], 0, '辦公室清潔服務。'),
      q('細節', 'What is special about the company\'s products?', ['They are cheap.', 'They are environmentally friendly.', 'They are imported.', 'They are new.'], 1, '只使用環保產品。'),
      q('細節', 'What is offered this month?', ['A free consultation', 'A half-price first cleaning', 'A gift card', 'A longer contract'], 1, '本月來電首次清潔半價。'),
    ]),
    g34(4, `Welcome to our cooking class. Today we're making a classic vegetable curry. First, please wash your hands and put on the aprons hanging by the door. You'll each find a cutting board, a knife, and a bowl of vegetables at your station. I'll demonstrate each step at the front, and then you'll repeat it. At the end of the class, we'll all eat together, so don't eat too much as you cook!`, [
      q('推論', 'Who most likely are the listeners?', ['Students in a class', 'Restaurant staff', 'Food inspectors', 'Supermarket shoppers'], 0, '參加烹飪課的學員。'),
      q('細節', 'What are listeners asked to do first?', ['Choose a recipe', 'Wash their hands', 'Turn on the stove', 'Buy ingredients'], 1, 'First, please wash your hands。'),
      q('說話者意圖', 'Why does the speaker say, "don\'t eat too much as you cook"?', ['Because there will be a shared meal', 'Because the food is expensive', 'Because some food is not safe', 'Because the class is short'], 0, '課程最後大家一起吃，所以提醒不要邊做邊吃太多。'),
    ]),
    g34(4, `Thank you for calling Skyline Internet. Our offices are currently closed. Our customer service hours are Monday to Friday, eight a.m. to eight p.m. If you're experiencing a service outage, please visit our website, where you can check the status of your area. To report a technical problem, press one to leave a message, and a technician will call you back the next business day.`, [
      q('推論', 'Why is the message being played?', ['The office is closed.', 'All lines are busy.', 'The system is being upgraded.', 'The number has changed.'], 0, 'Our offices are currently closed。'),
      q('細節', 'What can callers check on the website?', ['Their bill', 'Service outages', 'New plans', 'Job openings'], 1, '可查詢所在地區的服務中斷狀況。'),
      q('細節', 'What happens if callers press one?', ['They can leave a message.', 'They can pay a bill.', 'They can speak to a manager.', 'They can hear the menu again.'], 0, '按一可留言，技術人員隔天回電。'),
    ]),
    g34(4, `Good afternoon, and thank you for attending this year's Green Business Forum. Our keynote speaker, Dr. Samuel Ortiz, has spent twenty years helping companies reduce their energy use. Unfortunately, his flight from Madrid was delayed, so he'll now speak at three o'clock instead of one. In the meantime, we've moved the panel discussion on sustainable packaging up to one o'clock. It will be held here in the main hall.`, [
      q('推論', 'What is Dr. Ortiz\'s area of expertise?', ['Energy efficiency', 'Packaging design', 'Air travel', 'Marketing'], 0, '他協助企業減少能源使用二十年。'),
      q('細節', 'Why has the schedule changed?', ['A flight was delayed.', 'A room is unavailable.', 'A speaker is sick.', 'The forum started late.'], 0, '他從馬德里的班機延誤。'),
      q('細節', 'What will happen at one o\'clock?', ['A keynote speech', 'A panel discussion', 'A lunch break', 'A product display'], 1, '永續包裝座談改到一點。'),
    ]),
  ],
}
