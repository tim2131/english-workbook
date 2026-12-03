// Part 3 強化練習題本：13 組對話、39 題，原創題目
import { g34, q, type BookContent } from './types'

export const p1: BookContent = {
  id: 'p1',
  name: 'Part 3 強化練習題本',
  kind: '練習題本',
  minutes: 0,
  price: 120,
  onSale: true,
  sort: 3,
  intro: '專攻 Part 3 簡短對話：13 組職場與生活情境、39 題，涵蓋主旨、細節、推論、下一步與說話者意圖五種題型。不限時，每題可立即對答案。',
  points: ['選完立即對答案、看解析', '可反覆播放對話錄音', '附完整錄音稿', '購買後永久開通，不限裝置'],
  skin: ['#F6AD43', '#3D2500', '#1B6FB5'],
  groups: [
    g34(3, `W: Hi, Leo. The marketing team wants to use the large meeting room on Friday afternoon.
      M: I already booked it for the budget review, but we only need it until two.
      W: Great. They can start at two-thirty, then. I'll let them know.`, [
      q('主旨', 'What are the speakers discussing?', ['Using a meeting room', 'Hiring a marketer', 'A budget increase', 'A Friday party'], 0, '討論週五下午會議室的使用。'),
      q('細節', 'Why did the man book the room?', ['For a job interview', 'For a budget review', 'For a client visit', 'For a training session'], 1, 'I already booked it for the budget review。'),
      q('下一步', 'What will the woman do next?', ['Contact the marketing team', 'Cancel a meeting', 'Book a different room', 'Prepare a budget'], 0, 'I\'ll let them know，她會通知行銷團隊。'),
    ]),
    g34(3, `M: Excuse me, are these tomatoes grown locally?
      W: Yes, they're from a farm just outside the city. We get a fresh delivery every Tuesday and Friday.
      M: Great. I'll take two kilos. Do you accept mobile payments?
      W: We do — just scan the code next to the register.`, [
      q('推論', 'Where most likely does the conversation take place?', ['At a market', 'At a farm', 'At a restaurant', 'At a bank'], 0, '買番茄、付款，地點是市場或蔬果店。'),
      q('細節', 'How often are deliveries made?', ['Every day', 'Twice a week', 'Once a week', 'Once a month'], 1, '每週二和週五送貨，一週兩次。'),
      q('細節', 'How will the man pay?', ['In cash', 'By check', 'With his phone', 'By bank transfer'], 2, '用行動支付掃碼付款。'),
    ]),
    g34(3, `W: Sam, I've finished the first draft of the user manual. Could you look it over?
      M: I'd be happy to, but I'm leaving for a trade show tomorrow. Can it wait until Monday?
      W: The client needs it by Friday. Maybe I'll ask Nina instead.
      M: Good idea. She wrote the last manual.`, [
      q('細節', 'What has the woman finished?', ['A sales report', 'A user manual draft', 'A presentation', 'A contract'], 1, '完成使用手冊初稿。'),
      q('說話者意圖', 'Why does the woman say, "The client needs it by Friday"?', ['To explain why she cannot wait', 'To ask for a deadline extension', 'To complain about the client', 'To confirm a meeting'], 0, '男子問能否等到週一，她說客戶週五要，表示不能等。'),
      q('推論', 'What does the man imply about Nina?', ['She is on vacation.', 'She has relevant experience.', 'She is his manager.', 'She is a new employee.'], 1, '她寫過上一本手冊，暗示有相關經驗。'),
    ]),
    g34(3, `M: Hello, I'm calling to ask about the part-time barista position.
      W: Thanks for calling. We need someone who can work weekends. Are you available?
      M: Yes, I'm free on Saturdays and Sundays, and I have a year of experience.
      W: Perfect. Could you come in for an interview on Thursday at three?`, [
      q('細節', 'Why is the man calling?', ['To order coffee', 'To ask about a job', 'To make a complaint', 'To book a table'], 1, '詢問兼職咖啡師職缺。'),
      q('細節', 'What does the job require?', ['A university degree', 'Weekend availability', 'A driver\'s license', 'Language skills'], 1, '需要能在週末上班。'),
      q('下一步', 'What does the woman invite the man to do?', ['Attend an interview', 'Send a résumé', 'Try a new drink', 'Call back later'], 0, '邀請他週四三點面試。'),
    ]),
    g34(3, `W: The air conditioning on our floor has been broken since yesterday. It's so hot in here.
      M: I reported it to building maintenance this morning. They said a technician will come after lunch.
      W: Good. In the meantime, maybe we should work in the cafeteria. It's much cooler there.`, [
      q('細節', 'What is the problem?', ['The lights are off.', 'The air conditioning is broken.', 'The elevator is stuck.', 'The internet is slow.'], 1, '冷氣從昨天就壞了。'),
      q('細節', 'When will the technician arrive?', ['This morning', 'After lunch', 'Tomorrow', 'Next week'], 1, 'a technician will come after lunch。'),
      q('細節', 'What does the woman suggest?', ['Going home early', 'Working in another place', 'Buying fans', 'Calling the manager'], 1, '建議到餐廳工作。'),
    ]),
    g34(3, `M: I'd like to send this package to Hong Kong. How long will it take?
      W: Standard shipping takes about five days, or you can choose express for delivery in two days.
      M: It's a birthday present, and the birthday is on Saturday. I'll go with express.
      W: Sure. Please fill out this customs form first.`, [
      q('推論', 'Where are the speakers?', ['At a post office', 'At a gift shop', 'At an airport', 'At a hotel'], 0, '寄包裹到香港，地點是郵局或快遞門市。'),
      q('細節', 'Why does the man choose express shipping?', ['It is cheaper.', 'The package must arrive by Saturday.', 'The package is fragile.', 'Standard shipping is unavailable.'], 1, '生日在週六，需要趕上。'),
      q('下一步', 'What does the woman ask the man to do?', ['Pay in cash', 'Fill out a form', 'Weigh the package', 'Show his ID'], 1, '先填報關單。'),
    ]),
    g34(3, `W: Did you hear that the company is starting a bike-to-work program?
      M: Yes. They're installing bike racks in the parking garage and showers on the first floor.
      W: That's great. I live only fifteen minutes away by bike.
      M: Me too. Maybe we could ride together on Monday.`, [
      q('主旨', 'What are the speakers mainly discussing?', ['A new company program', 'A parking problem', 'A cycling race', 'A building renovation plan'], 0, '公司推出騎單車上班計畫。'),
      q('細節', 'What is being installed?', ['Electric chargers', 'Bike racks and showers', 'New elevators', 'Lockers'], 1, '單車架和淋浴間。'),
      q('細節', 'What does the man suggest?', ['Riding together', 'Buying new bikes', 'Driving to work', 'Asking the manager'], 0, '週一一起騎車。'),
    ]),
    g34(3, `M: Hi, I'm here to see Dr. Patel. I have an appointment at ten.
      W: Good morning. Dr. Patel is running about twenty minutes behind schedule.
      M: That's OK. Is there somewhere I can charge my phone while I wait?
      W: Sure, there's an outlet by the magazine rack.`, [
      q('細節', 'What does the woman tell the man?', ['The doctor is running late.', 'The appointment was canceled.', 'He is at the wrong office.', 'He needs to pay first.'], 0, '醫師晚了約二十分鐘。'),
      q('細節', 'What does the man want to do?', ['Read a magazine', 'Charge his phone', 'Make a call', 'Buy a drink'], 1, '想找地方幫手機充電。'),
      q('推論', 'How does the man feel about waiting?', ['He is upset.', 'He doesn\'t mind.', 'He wants to leave.', 'He wants a refund.'], 1, '他說 That\'s OK，表示不介意。'),
    ]),
    g34(3, `W: I'm planning the company's year-end party. Do you think we should have it at a hotel or a restaurant?
      M: Last year's hotel ballroom was nice, but it was really expensive.
      W: True. There's a new restaurant near the station with a private room for eighty people.
      M: That sounds perfect. We have about seventy employees.`, [
      q('主旨', 'What is the woman planning?', ['A company party', 'A business trip', 'A hotel booking for clients', 'A product launch'], 0, '規劃公司尾牙。'),
      q('細節', 'What was the problem with last year\'s venue?', ['It was too small.', 'It was too expensive.', 'It was too far away.', 'The food was bad.'], 1, '去年飯店宴會廳很貴。'),
      q('推論', 'Why does the man think the restaurant is suitable?', ['It is cheap.', 'It can hold all the employees.', 'It is near his home.', 'It serves vegetarian food.'], 1, '包廂可容納八十人，公司約七十人。'),
    ]),
    g34(3, `M: Lin, the new laptops for the design team arrived this morning.
      W: Great! Have you set them up yet?
      M: Not yet. I need to install the design software first, and that requires a license key from the vendor.
      W: I'll email the vendor right away and ask them to send the keys.`, [
      q('細節', 'What arrived this morning?', ['Office chairs', 'New laptops', 'Printer paper', 'Software manuals'], 1, '設計團隊的新筆電。'),
      q('細節', 'What does the man need?', ['A license key', 'A password', 'A power cable', 'A delivery receipt'], 0, '需要廠商提供的授權金鑰。'),
      q('下一步', 'What will the woman do?', ['Install the software', 'Contact a vendor', 'Return the laptops', 'Train the designers'], 1, '寫信給廠商。'),
    ]),
    g34(3, `W: Welcome to Pine Tree Restaurant. Do you have a reservation?
      M: No, we don't. Is there a table for four available?
      W: Indoor tables are full right now, but we have a table on the terrace. It's a little windy, though.
      M: That's fine. We'd love to sit outside.`, [
      q('推論', 'Who most likely is the woman?', ['A restaurant host', 'A chef', 'A hotel guest', 'A tour guide'], 0, '在門口詢問訂位、帶位，是餐廳接待人員。'),
      q('細節', 'How many people are in the man\'s group?', ['Two', 'Three', 'Four', 'Five'], 2, 'a table for four。'),
      q('細節', 'Where will the man\'s group sit?', ['At the bar', 'On the terrace', 'In a private room', 'Near the window'], 1, '坐在露台。'),
    ]),
    g34(3, `M: Did you finish analyzing the customer survey?
      W: Almost. The results show that most customers want longer opening hours on weekends.
      M: Interesting. We'd need more staff for that.
      W: I'll prepare a cost estimate for the meeting on Wednesday.`, [
      q('細節', 'What do most customers want?', ['Lower prices', 'Longer weekend hours', 'More parking', 'Home delivery'], 1, '週末營業時間延長。'),
      q('推論', 'What does the man mean when he says, "We\'d need more staff for that"?', ['The change would have costs.', 'He wants to hire his friend.', 'The survey is wrong.', 'Customers are unhappy with staff.'], 0, '延長營業需要更多人力，暗示會增加成本。'),
      q('下一步', 'What will the woman do for Wednesday?', ['Prepare a cost estimate', 'Conduct another survey', 'Hire new staff', 'Change the opening hours'], 0, '準備成本估算。'),
    ]),
    g34(3, `W: Hi, I booked a car with your company for this weekend, but my plans have changed.
      M: No problem. Would you like to change the dates or cancel the booking?
      W: I'd like to pick it up on Saturday afternoon instead of Friday evening.
      M: Done. Since the rental is now one day shorter, I'll refund the difference to your credit card.`, [
      q('推論', 'What kind of business is the man calling from?', ['A car rental company', 'A taxi service', 'An airline', 'A parking garage'], 0, '預約租車、取車，是租車公司。'),
      q('細節', 'What does the woman want to change?', ['The car model', 'The pickup time', 'The payment method', 'The return location'], 1, '把取車時間從週五晚上改到週六下午。'),
      q('細節', 'What will the man do?', ['Charge an extra fee', 'Give a partial refund', 'Upgrade the car', 'Send a confirmation letter'], 1, '退還少租一天的差額。'),
    ]),
  ],
}
