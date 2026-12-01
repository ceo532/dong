import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Send,
  UserRound,
  XCircle,
} from 'lucide-react';

interface RawQuestion {
  cau: number;
  phan: string;
  doan?: string;
  hoi: string;
  dapAn: [string, string, string, string];
  giaiThich: string;
}

interface PreparedQuestion {
  cau: number;
  phan: string;
  doan?: string;
  hoi: string;
  options: string[];
  correctAnswer: string;
  giaiThich: string;
}

const SUBMIT_URL =
  'https://script.google.com/macros/s/AKfycbw00EtPyhylfx8ZUg3o7CFvc5g44RK17byvTJqy8kMY6grcfIVpTAT7Enu9NenGnBFR/exec';

const STUDENT_NAMES = [
  'Trịnh Đông',
  'Khánh Ngọc',
  'Hoàng Quân',
  'Bảo Khuê',
  'Duy Sang',
  'Như Quỳnh',
  'Đức Nam',
  'Khôi Nguyên',
  'Minh Chi',
  'Hải Phương',
  'Tuấn Khang',
  'Support',
  'Bạn khác',
] as const;

const CLOZE_PASSAGE =
  'Last Saturday, our neighborhood started a small community garden behind the park. Many families arrived early (1) ______ clean up the yard and prepare the soil. First, we planted young tomatoes and flowers along the path. Everyone worked together (2) ______ a friendly atmosphere. My sister was excited (3) ______ she helped water the plants with a small can. Although the sun was warm, we felt happy to spend time (4) ______ instead of staying indoors. Now, people visit the garden to relax and talk with their (5) ______. Growing plants is a great way to protect nature and stay (6) ______.';

const READING_PASSAGE_1 =
  'Many students today use tablets or laptops to support their learning at home and at school. Digital tools allow learners to look up new words quickly, watch helpful science videos, and organize their notes neatly. However, spending too many hours staring at a bright screen can cause tired eyes and reduce sleep quality. For this reason, health experts suggest following the twenty-twenty-twenty rule: every twenty minutes, look at something twenty feet away for twenty seconds. It is also wise to keep electronic devices out of the bedroom at night. When students balance screen time with outdoor play and enough rest, technology becomes a truly useful partner in their daily life.';

const READING_PASSAGE_2 =
  'Last summer, Mai and her parents took a three-day trip to Hoi An, a charming old town in central Vietnam. During the day, they walked along narrow streets lined with yellow walls and traditional wooden houses. Mai enjoyed watching skilled artists make colorful paper lanterns by hand. In the evening, hundreds of glowing lanterns lit up the river, creating a magical view for visitors. Her family also rented bicycles to ride through quiet green rice fields outside the town. Before returning home, Mai bought two small lanterns as gifts for her best friends. She hopes to visit the peaceful town again next year.';

const QUESTIONS: RawQuestion[] = [
  // 1. Phát âm (3 câu)
  {
    cau: 1,
    phan: 'Phát âm',
    hoi: 'Choose the word whose underlined part differs from the other three in pronunciation.',
    dapAn: ['br<u>ea</u>k', 'cl<u>ea</u>n', 'sp<u>ea</u>k', 't<u>ea</u>ch'],
    giaiThich:
      "Phần gạch chân trong 'break' (/breɪk/) phát âm là /eɪ/, còn 'clean' (/kliːn/), 'speak' (/spiːk/) và 'teach' (/tiːtʃ/) phát âm là /iː/.",
  },
  {
    cau: 2,
    phan: 'Phát âm',
    hoi: 'Choose the word whose underlined part differs from the other three in pronunciation.',
    dapAn: ['need<u>ed</u>', 'play<u>ed</u>', 'clean<u>ed</u>', 'stay<u>ed</u>'],
    giaiThich:
      "Đuôi '-ed' sau âm /d/ trong 'needed' (/ˈniːdɪd/) phát âm là /ɪd/, còn 'played' (/pleɪd/), 'cleaned' (/kliːnd/) và 'stayed' (/steɪd/) phát âm là /d/.",
  },
  {
    cau: 3,
    phan: 'Phát âm',
    hoi: 'Choose the word whose underlined part differs from the other three in pronunciation.',
    dapAn: ['stoma<u>ch</u>', '<u>ch</u>air', 'tea<u>ch</u>er', 'wat<u>ch</u>'],
    giaiThich:
      "Âm 'ch' trong 'stomach' (/ˈstʌmək/) phát âm là /k/, còn 'chair' (/tʃeə(r)/), 'teacher' (/ˈtiːtʃə(r)/) và 'watch' (/wɒtʃ/) phát âm là /tʃ/.",
  },

  // 2. Trọng âm (3 câu)
  {
    cau: 4,
    phan: 'Trọng âm',
    hoi: 'Choose the word that differs from the other three in the position of primary stress.',
    dapAn: ['enjoy', 'happy', 'mother', 'garden'],
    giaiThich:
      "Từ 'enjoy' (/ɪnˈdʒɔɪ/) có trọng âm rơi vào âm tiết thứ hai, còn 'happy' (/ˈhæpi/), 'mother' (/ˈmʌðə(r)/) và 'garden' (/ˈɡɑːdn/) nhấn âm thứ nhất.",
  },
  {
    cau: 5,
    phan: 'Trọng âm',
    hoi: 'Choose the word that differs from the other three in the position of primary stress.',
    dapAn: ['computer', 'family', 'library', 'bicycle'],
    giaiThich:
      "Từ 'computer' (/kəmˈpjuːtə(r)/) nhấn trọng âm ở âm tiết thứ hai, còn 'family' (/ˈfæməli/), 'library' (/ˈlaɪbrəri/) và 'bicycle' (/ˈbaɪsɪkl/) nhấn âm thứ nhất.",
  },
  {
    cau: 6,
    phan: 'Trọng âm',
    hoi: 'Choose the word that differs from the other three in the position of primary stress.',
    dapAn: ['volunteer', 'important', 'delicious', 'exciting'],
    giaiThich:
      "Từ 'volunteer' (/ˌvɒlənˈtɪə(r)/) có trọng âm chính ở âm tiết thứ ba, còn 'important' (/ɪmˈpɔːtnt/), 'delicious' (/dɪˈlɪʃəs/) và 'exciting' (/ɪkˈsaɪtɪŋ/) nhấn âm thứ hai.",
  },

  // 3. Từ vựng (10 câu)
  {
    cau: 7,
    phan: 'Từ vựng',
    hoi: 'My brother usually ______ morning exercise in the park before going to school.',
    dapAn: ['does', 'makes', 'plays', 'takes'],
    giaiThich:
      "Cụm từ cố định trong tiếng Anh là 'do morning exercise' (tập thể dục buổi sáng), không dùng 'make', 'play' hay 'take'.",
  },
  {
    cau: 8,
    phan: 'Từ vựng',
    hoi: 'We should ______ plastic bottles and paper instead of throwing them away.',
    dapAn: ['recycle', 'pollute', 'waste', 'destroy'],
    giaiThich:
      "'Recycle' có nghĩa là tái chế, phù hợp với ngữ cảnh không vứt bỏ chai nhựa và giấy mà xử lý để dùng lại.",
  },
  {
    cau: 9,
    phan: 'Từ vựng',
    hoi: 'After dinner, I always help my parents ______ the dishes in the kitchen.',
    dapAn: ['wash', 'cook', 'sweep', 'iron'],
    giaiThich:
      "Cụm 'wash the dishes' nghĩa là rửa bát đĩa sau bữa ăn, hợp nghĩa với 'after dinner' và 'in the kitchen'.",
  },
  {
    cau: 10,
    phan: 'Từ vựng',
    hoi: 'Please remember to ______ your smartphone battery before we leave for the trip.',
    dapAn: ['charge', 'repair', 'install', 'invent'],
    giaiThich:
      "Động từ 'charge' đi với 'battery' có nghĩa là sạc pin điện thoại trước chuyến đi.",
  },
  {
    cau: 11,
    phan: 'Từ vựng',
    hoi: 'The village is very <u>peaceful</u> in the early morning, with only the sound of birds. What is closest in meaning to the underlined word?',
    dapAn: ['quiet', 'noisy', 'crowded', 'dangerous'],
    giaiThich:
      "'Peaceful' (yên bình) gần nghĩa nhất với 'quiet' (yên tĩnh), trái ngược với 'noisy' (ồn ào) hay 'crowded' (đông đúc).",
  },
  {
    cau: 12,
    phan: 'Từ vựng',
    hoi: 'Eating fresh vegetables every day is <u>beneficial</u> to your health. What is OPPOSITE in meaning to the underlined word?',
    dapAn: ['harmful', 'helpful', 'useful', 'natural'],
    giaiThich:
      "'Beneficial' (có lợi) trái nghĩa với 'harmful' (có hại), trong khi 'helpful' và 'useful' là các từ đồng nghĩa.",
  },
  {
    cau: 13,
    phan: 'Từ vựng',
    hoi: 'When you visit a new city, a good ______ can help you find the best museums and streets.',
    dapAn: ['guidebook', 'notebook', 'dictionary', 'calendar'],
    giaiThich:
      "'Guidebook' là sách hướng dẫn du lịch, dùng để tra cứu địa điểm tham quan và đường đi ở thành phố mới.",
  },
  {
    cau: 14,
    phan: 'Từ vựng',
    hoi: "Lan often ______ photos of flowers in her grandmother's garden on weekends.",
    dapAn: ['takes', 'draws', 'makes', 'does'],
    giaiThich:
      "Cụm từ đúng là 'take photos' (chụp ảnh), không kết hợp 'photos' với 'makes' hay 'does'.",
  },
  {
    cau: 15,
    phan: 'Từ vựng',
    hoi: 'Our school is going to ______ a tree-planting day next Sunday to make the yard greener.',
    dapAn: ['organize', 'borrow', 'forget', 'arrive'],
    giaiThich:
      "'Organize' nghĩa là tổ chức, kết hợp tự nhiên với sự kiện 'a tree-planting day'.",
  },
  {
    cau: 16,
    phan: 'Từ vựng',
    hoi: 'It is important to <u>save</u> electricity by turning off the lights when you leave a room. What is OPPOSITE in meaning to the underlined word?',
    dapAn: ['waste', 'keep', 'protect', 'collect'],
    giaiThich:
      "'Save' (tiết kiệm) trái nghĩa với 'waste' (lãng phí), phù hợp với ngữ cảnh sử dụng điện.",
  },

  // 4. Ngữ pháp (14 câu)
  {
    cau: 17,
    phan: 'Ngữ pháp',
    hoi: 'Last weekend, my family ______ a picnic by the river near our hometown.',
    dapAn: ['had', 'has', 'have', 'will have'],
    giaiThich:
      "Dấu hiệu 'Last weekend' chỉ thời gian trong quá khứ nên động từ chia ở thì quá khứ đơn là 'had'.",
  },
  {
    cau: 18,
    phan: 'Ngữ pháp',
    hoi: 'My cousin ______ in Ho Chi Minh City since 2021.',
    dapAn: ['has lived', 'lived', 'lives', 'is living'],
    giaiThich:
      "Giới từ 'since 2021' là dấu hiệu của thì hiện tại hoàn thành, dùng 'has lived' với chủ ngữ số ít 'my cousin'.",
  },
  {
    cau: 19,
    phan: 'Ngữ pháp',
    hoi: 'Look! The students ______ a colorful poster for the school festival right now.',
    dapAn: ['are making', 'make', 'made', 'will make'],
    giaiThich:
      "Các dấu hiệu 'Look!' và 'right now' diễn tả hành động đang diễn ra lúc nói, dùng thì hiện tại tiếp diễn 'are making'.",
  },
  {
    cau: 20,
    phan: 'Ngữ pháp',
    hoi: 'Next month, our class ______ the Science Museum in the city center.',
    dapAn: ['will visit', 'visited', 'visits', 'has visited'],
    giaiThich:
      "Cụm từ 'Next month' chỉ thời gian trong tương lai nên dùng thì tương lai đơn 'will visit'.",
  },
  {
    cau: 21,
    phan: 'Ngữ pháp',
    hoi: 'If it ______ sunny tomorrow, we will ride our bikes around the lake.',
    dapAn: ['is', 'will be', 'was', 'were'],
    giaiThich:
      "Trong câu điều kiện loại 1, mệnh đề 'If' chia ở thì hiện tại đơn ('is'), còn mệnh đề chính dùng 'will + V'.",
  },
  {
    cau: 22,
    phan: 'Ngữ pháp',
    hoi: 'If I ______ more free time, I would learn how to play the guitar.',
    dapAn: ['had', 'have', 'will have', 'has'],
    giaiThich:
      "Mệnh đề chính dùng 'would learn' là dấu hiệu câu điều kiện loại 2, nên mệnh đề 'If' chia quá khứ đơn là 'had'.",
  },
  {
    cau: 23,
    phan: 'Ngữ pháp',
    hoi: 'This traditional bridge ______ by local workers over fifty years ago.',
    dapAn: ['was built', 'built', 'is built', 'was building'],
    giaiThich:
      "Chủ ngữ chỉ vật 'this traditional bridge' đi với 'by local workers' và 'fifty years ago' nên dùng bị động quá khứ đơn 'was built'.",
  },
  {
    cau: 24,
    phan: 'Ngữ pháp',
    hoi: 'The friendly teacher ______ helped me with my homework lives near my house.',
    dapAn: ['who', 'which', 'whose', 'where'],
    giaiThich:
      "Đại từ quan hệ 'who' thay thế cho danh từ chỉ người 'the friendly teacher' và làm chủ ngữ cho động từ 'helped'.",
  },
  {
    cau: 25,
    phan: 'Ngữ pháp',
    hoi: 'Nam said that he ______ to the bookshop with his sister the next day.',
    dapAn: ['would go', 'will go', 'goes', 'is going'],
    giaiThich:
      "Trong câu tường thuật với động từ 'said', 'will go' lùi thì thành 'would go' khi đi với 'the next day'.",
  },
  {
    cau: 26,
    phan: 'Ngữ pháp',
    hoi: 'Traveling by train is usually ______ than traveling by bus on long trips.',
    dapAn: ['more comfortable', 'comfortable', 'most comfortable', 'as comfortable'],
    giaiThich:
      "So sánh hơn với tính từ dài 'comfortable' trước từ 'than' dùng cấu trúc 'more + tính từ'.",
  },
  {
    cau: 27,
    phan: 'Ngữ pháp',
    hoi: 'Our school English club usually meets ______ Friday afternoon.',
    dapAn: ['on', 'in', 'at', 'by'],
    giaiThich:
      "Trước thứ trong tuần kèm buổi (như 'Friday afternoon') ta luôn dùng giới từ 'on'.",
  },
  {
    cau: 28,
    phan: 'Ngữ pháp',
    hoi: 'Minh really enjoys ______ comic books in his free time.',
    dapAn: ['reading', 'to read', 'read', 'reads'],
    giaiThich: "Sau động từ 'enjoy' luôn dùng động từ dạng V-ing ('reading').",
  },
  {
    cau: 29,
    phan: 'Ngữ pháp',
    hoi: 'They decided ______ early so they could watch the sunrise from the hill.',
    dapAn: ['to leave', 'leaving', 'leave', 'left'],
    giaiThich: "Cấu trúc với động từ 'decide' là 'decide + to V' (quyết định làm gì).",
  },
  {
    cau: 30,
    phan: 'Ngữ pháp',
    hoi: 'She speaks English very ______ because she practices with her friends every day.',
    dapAn: ['clearly', 'clear', 'clarity', 'clearness'],
    giaiThich:
      "Sau động từ thường 'speaks' cần một trạng từ chỉ cách thức nên chọn 'clearly'.",
  },

  // 5. Hội thoại (4 câu)
  {
    cau: 31,
    phan: 'Hội thoại',
    hoi: "Hoa: \"What a lovely drawing you made for the art show!\"<br>Linh: \"______\"",
    dapAn: [
      "Thank you. I'm glad you like it.",
      "No, I don't think so.",
      'Never mind.',
      'Yes, please give me one.',
    ],
    giaiThich:
      "Khi nhận được lời khen về bức tranh, cách đáp lại lịch sự và tự nhiên nhất là cảm ơn ('Thank you. I'm glad you like it.').",
  },
  {
    cau: 32,
    phan: 'Hội thoại',
    hoi: 'Tom: "Why don\'t we go cycling around West Lake this Sunday morning?"<br>Phong: "______"',
    dapAn: [
      'That sounds like a great idea!',
      "You're welcome.",
      "I'm fine, thanks.",
      'Nice to meet you.',
    ],
    giaiThich:
      "Để đồng ý với lời rủ 'Why don't we...?', ta dùng câu tán thành tự nhiên như 'That sounds like a great idea!'.",
  },
  {
    cau: 33,
    phan: 'Hội thoại',
    hoi: 'Mai: "I\'m sorry I forgot to bring your dictionary back today."<br>Kien: "______"',
    dapAn: [
      'No problem. You can bring it tomorrow.',
      'Congratulations!',
      'Here you are.',
      "Yes, I'd love to.",
    ],
    giaiThich:
      "Khi bạn xin lỗi vì quên mang từ điển, câu đáp lịch sự và phù hợp ngữ cảnh là 'No problem. You can bring it tomorrow.'.",
  },
  {
    cau: 34,
    phan: 'Hội thoại',
    hoi: 'Student: "Excuse me, could you show me the way to the school library?"<br>Librarian: "______"',
    dapAn: [
      'Sure, go straight and turn left at the stairs.',
      "I'm sorry I missed the bus.",
      "It's very expensive.",
      "That's my favorite hobby.",
    ],
    giaiThich:
      'Khi có người hỏi đường tới thư viện trường, câu chỉ đường trực tiếp và lịch sự là lựa chọn phù hợp nhất.',
  },

  // 6. Điền từ vào đoạn văn (6 câu)
  {
    cau: 35,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (1).',
    dapAn: ['to', 'for', 'with', 'at'],
    giaiThich:
      "Trước động từ nguyên thể 'clean up' để chỉ mục đích, ta dùng giới từ 'to' (to + V: để làm gì).",
  },
  {
    cau: 36,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (2).',
    dapAn: ['in', 'on', 'to', 'by'],
    giaiThich:
      "Danh từ 'atmosphere' (bầu không khí) đi với giới từ 'in' để tạo thành cụm 'in a friendly atmosphere'.",
  },
  {
    cau: 37,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (3).',
    dapAn: ['because', 'but', 'although', 'or'],
    giaiThich:
      "Liên từ 'because' dùng để nối vế chỉ nguyên nhân giải thích vì sao em gái thấy hào hứng.",
  },
  {
    cau: 38,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (4).',
    dapAn: ['outdoors', 'inside', 'downstairs', 'abroad'],
    giaiThich:
      "'Outdoors' (ngoài trời) là từ phù hợp nhất về nghĩa khi đối chiếu với cụm 'instead of staying indoors' (thay vì ở trong nhà).",
  },
  {
    cau: 39,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (5).',
    dapAn: ['neighbors', 'vehicles', 'machines', 'subjects'],
    giaiThich:
      "'Neighbors' (hàng xóm) là danh từ chỉ người phù hợp để đi với động từ 'talk with' trong khu vườn cộng đồng.",
  },
  {
    cau: 40,
    phan: 'Điền từ vào đoạn văn',
    doan: CLOZE_PASSAGE,
    hoi: 'Choose the best word to fill in blank (6).',
    dapAn: ['healthy', 'health', 'healthily', 'unhealthy'],
    giaiThich:
      "Sau động từ nối 'stay' cần một tính từ hợp nghĩa tích cực nên chọn 'healthy' (khỏe mạnh).",
  },

  // 7. Đọc hiểu (8 câu: 2 bài đọc x 4 câu)
  {
    cau: 41,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_1,
    hoi: 'What is the main idea of the passage?',
    dapAn: [
      'Using digital devices wisely to learn and stay healthy',
      'How to repair broken tablets and laptops at home',
      'Why students should stop using technology completely',
      'The history of the first laptop in schools',
    ],
    giaiThich:
      'Đoạn văn nêu lợi ích học tập của thiết bị số đồng thời khuyên học sinh cân bằng thời gian nhìn màn hình để bảo vệ sức khỏe.',
  },
  {
    cau: 42,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_1,
    hoi: 'According to the passage, how long should you look away from the screen every twenty minutes?',
    dapAn: ['For twenty seconds', 'For twenty minutes', 'For twenty hours', 'For two minutes'],
    giaiThich:
      "Trong bài có chi tiết: cứ mỗi 20 phút, hãy nhìn vật ở xa trong vòng 20 giây ('for twenty seconds').",
  },
  {
    cau: 43,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_1,
    hoi: "The word 'wise' in the passage is closest in meaning to ______.",
    dapAn: ['smart', 'careless', 'strange', 'boring'],
    giaiThich:
      "Trong ngữ cảnh đưa ra lời khuyên hợp lý, 'wise' (khôn ngoan, sáng suốt) đồng nghĩa với 'smart'.",
  },
  {
    cau: 44,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_1,
    hoi: 'What can be inferred from the suggestion to keep devices out of the bedroom at night?',
    dapAn: [
      'Using screens at night can make it harder to sleep well.',
      'Tablets do not work properly inside bedrooms.',
      'Students only watch science videos before midnight.',
      'Bedrooms are too bright for reading digital notes.',
    ],
    giaiThich:
      'Bài viết nhắc việc nhìn màn hình làm giảm chất lượng giấc ngủ rồi khuyên để thiết bị ngoài phòng ngủ, suy ra dùng màn hình ban đêm khiến ngủ kém ngon.',
  },
  {
    cau: 45,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_2,
    hoi: 'What is the passage mainly about?',
    dapAn: [
      "Mai's enjoyable family trip to Hoi An",
      'How to build traditional wooden houses',
      'The weather in central Vietnam in winter',
      'A bicycle race across rice fields',
    ],
    giaiThich:
      'Toàn bộ đoạn văn kể lại những trải nghiệm thú vị của Mai và gia đình trong chuyến đi Hội An.',
  },
  {
    cau: 46,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_2,
    hoi: "How did Mai's family travel through the green rice fields?",
    dapAn: ['By bicycle', 'By boat', 'On foot', 'By train'],
    giaiThich:
      "Bài đọc nêu rõ gia đình Mai đã thuê xe đạp ('rented bicycles') để đi qua những cánh đồng lúa.",
  },
  {
    cau: 47,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_2,
    hoi: "The word 'charming' in the first sentence is closest in meaning to ______.",
    dapAn: ['lovely', 'ugly', 'modern', 'crowded'],
    giaiThich:
      "Tính từ 'charming' (duyên dáng, cuốn hút) trong đoạn văn gần nghĩa nhất với 'lovely' (đẹp đẽ, đáng mến).",
  },
  {
    cau: 48,
    phan: 'Đọc hiểu',
    doan: READING_PASSAGE_2,
    hoi: "What can be inferred about Mai's feeling toward Hoi An?",
    dapAn: [
      'She liked the town very much and wants to return.',
      'She felt bored because the streets were too narrow.',
      'She did not enjoy watching the lantern makers.',
      'She wanted to leave after just one day.',
    ],
    giaiThich:
      'Việc Mai mua quà và mong muốn quay lại Hội An vào năm sau cho thấy bạn ấy rất yêu thích nơi này.',
  },

  // 8. Viết lại / kết hợp câu (8 câu)
  {
    cau: 49,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that is closest in meaning to: 'Hung started learning to swim two years ago.'",
    dapAn: [
      'Hung has learned to swim for two years.',
      'Hung has learned to swim since two years.',
      "Hung didn't learn to swim two years ago.",
      'Hung stopped learning to swim two years ago.',
    ],
    giaiThich:
      "Cấu trúc 'started + V-ing + khoảng thời gian + ago' tương đương với thì hiện tại hoàn thành đi kèm 'for + khoảng thời gian'.",
  },
  {
    cau: 50,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that is closest in meaning to: 'Students clean the classroom every Friday afternoon.'",
    dapAn: [
      'The classroom is cleaned by students every Friday afternoon.',
      'The classroom was cleaned by students every Friday afternoon.',
      'The classroom is cleaning by students every Friday afternoon.',
      'Students are cleaned by the classroom every Friday afternoon.',
    ],
    giaiThich:
      "Khi chuyển câu hiện tại đơn sang bị động, động từ chia theo công thức 'is/are + V3/ed' ('is cleaned').",
  },
  {
    cau: 51,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that is closest in meaning to: 'My old bicycle is not as fast as my new one.'",
    dapAn: [
      'My new bicycle is faster than my old one.',
      'My old bicycle is faster than my new one.',
      'My new bicycle is as fast as my old one.',
      'My new bicycle is slower than my old one.',
    ],
    giaiThich:
      "'Xe cũ không nhanh bằng xe mới' có nghĩa tương đương với 'Xe mới nhanh hơn xe cũ' ('faster than').",
  },
  {
    cau: 52,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that is closest in meaning to: 'Although the weather was cold, they went hiking in the mountains.'",
    dapAn: [
      'Despite the cold weather, they went hiking in the mountains.',
      'Because of the cold weather, they went hiking in the mountains.',
      'Despite the weather was cold, they went hiking in the mountains.',
      "They didn't go hiking because the weather was cold.",
    ],
    giaiThich:
      "Mệnh đề sau 'Although' chuyển thành cụm danh từ 'the cold weather' sau giới từ 'Despite'.",
  },
  {
    cau: 53,
    phan: 'Viết lại / kết hợp câu',
    hoi: 'Choose the sentence that is closest in meaning to: \'"Please turn off the lights before leaving," said Mrs. Lan to her son.\'',
    dapAn: [
      'Mrs. Lan asked her son to turn off the lights before leaving.',
      'Mrs. Lan asked her son turning off the lights before leaving.',
      'Mrs. Lan asked her son turn off the lights before leaving.',
      'Mrs. Lan asked her son not to turn off the lights before leaving.',
    ],
    giaiThich:
      "Tường thuật câu đề nghị dùng cấu trúc 'ask somebody to V' ('asked her son to turn off').",
  },
  {
    cau: 54,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that best combines: 'The suitcase was very heavy. I could not lift it alone.'",
    dapAn: [
      'The suitcase was so heavy that I could not lift it alone.',
      'The suitcase was too heavy that I could not lift it alone.',
      'The suitcase was such heavy that I could not lift it alone.',
      'The suitcase was enough heavy for me to lift alone.',
    ],
    giaiThich:
      "Cấu trúc 'so + tính từ + that + mệnh đề' diễn tả mức độ quá đến nỗi dẫn tới kết quả phía sau.",
  },
  {
    cau: 55,
    phan: 'Viết lại / kết hợp câu',
    hoi: "Choose the sentence that best combines: 'The book is on the table. My father gave it to me on my birthday.'",
    dapAn: [
      'The book which my father gave to me on my birthday is on the table.',
      'The book who my father gave to me on my birthday is on the table.',
      'The book where my father gave to me on my birthday is on the table.',
      'The book whose my father gave to me on my birthday is on the table.',
    ],
    giaiThich:
      "Dùng đại từ quan hệ 'which' thay cho danh từ chỉ vật 'the book' để nối hai câu thành một câu hoàn chỉnh.",
  },
  {
    cau: 56,
    phan: 'Viết lại / kết hợp câu',
    hoi: 'Choose the sentence that is closest in meaning to: \'"Why don\'t we plant more flowers in the schoolyard?" said An.\'',
    dapAn: [
      'An suggested planting more flowers in the schoolyard.',
      'An suggested to plant more flowers in the schoolyard.',
      'An refused to plant more flowers in the schoolyard.',
      'An forgot planting more flowers in the schoolyard.',
    ],
    giaiThich:
      "Lời đề nghị 'Why don't we + V?' khi viết lại dùng cấu trúc 'suggest + V-ing' ('suggested planting').",
  },

  // 9. Sắp xếp câu (4 câu)
  {
    cau: 57,
    phan: 'Sắp xếp câu',
    hoi: "Choose the correct order to make a complete dialogue:<br>a. Mai: That's great! How long does it take you to get there?<br>b. Nam: I usually ride my bike to school every morning.<br>c. Nam: Only about fifteen minutes along the river road.",
    dapAn: ['b - a - c', 'a - b - c', 'c - b - a', 'b - c - a'],
    giaiThich:
      'Nam giới thiệu cách đi học (b), Mai hỏi thời gian di chuyển (a), và Nam trả lời khoảng 15 phút (c).',
  },
  {
    cau: 58,
    phan: 'Sắp xếp câu',
    hoi: 'Choose the correct order to make a complete dialogue:<br>a. Doctor: You should drink warm water and get plenty of rest.<br>b. Patient: I have had a sore throat since yesterday.<br>c. Doctor: Good morning. What seems to be the matter with you?<br>d. Patient: Thank you, Doctor. I will follow your advice.',
    dapAn: ['c - b - a - d', 'b - c - a - d', 'c - a - b - d', 'a - b - c - d'],
    giaiThich:
      'Bác sĩ hỏi thăm triệu chứng (c), bệnh nhân trình bày bị đau họng (b), bác sĩ khuyên nghỉ ngơi (a) và bệnh nhân cảm ơn (d).',
  },
  {
    cau: 59,
    phan: 'Sắp xếp câu',
    hoi: 'Choose the correct order to make a meaningful paragraph:<br>a. First, it gives your body enough energy to focus on your morning lessons.<br>b. Eating a healthy breakfast every day brings many benefits to students.<br>c. Therefore, you should never skip this important meal before leaving home.<br>d. Second, students who eat breakfast regularly often feel happier and less tired.',
    dapAn: ['b - a - d - c', 'a - b - d - c', 'b - d - a - c', 'c - b - a - d'],
    giaiThich:
      "Câu (b) nêu chủ đề chính về lợi ích bữa sáng, tiếp theo là ý thứ nhất (a), ý thứ hai (d) và câu kết luận bắt đầu bằng 'Therefore' (c).",
  },
  {
    cau: 60,
    phan: 'Sắp xếp câu',
    hoi: 'Choose the correct order to make a meaningful paragraph:<br>a. For example, you can turn off the tap while brushing your teeth.<br>b. Clean water is precious, so everyone should help save it at home.<br>c. Small daily actions like these can save hundreds of liters of water every month.<br>d. You can also take shorter showers instead of long baths.',
    dapAn: ['b - a - d - c', 'a - d - b - c', 'b - d - a - c', 'd - a - c - b'],
    giaiThich:
      "Câu (b) mở đầu chủ đề tiết kiệm nước, (a) đưa ví dụ đầu tiên, (d) bổ sung thêm bằng 'also' và (c) tổng kết lợi ích của các hành động đó.",
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuizSession(): PreparedQuestion[] {
  const sectionOrder: string[] = [];
  const sections = new Map<string, RawQuestion[]>();

  for (const q of QUESTIONS) {
    if (!sections.has(q.phan)) {
      sectionOrder.push(q.phan);
      sections.set(q.phan, []);
    }
    sections.get(q.phan)!.push(q);
  }

  const orderedQuestions: RawQuestion[] = [];

  for (const phan of sectionOrder) {
    const group = sections.get(phan)!;
    const hasPassage = group.some((q) => Boolean(q.doan));

    if (hasPassage) {
      // Giữ nguyên thứ tự các câu có trường "doan"; nếu có câu không có "doan" trong cùng phần thì xáo riêng chúng
      const withoutPassageShuffled = shuffleArray(group.filter((q) => !q.doan));
      let nonPassageIdx = 0;
      for (const item of group) {
        if (item.doan) {
          orderedQuestions.push(item);
        } else {
          orderedQuestions.push(withoutPassageShuffled[nonPassageIdx++]);
        }
      }
    } else {
      orderedQuestions.push(...shuffleArray(group));
    }
  }

  return orderedQuestions.map((q) => ({
    cau: q.cau,
    phan: q.phan,
    doan: q.doan,
    hoi: q.hoi,
    options: shuffleArray(q.dapAn),
    correctAnswer: q.dapAn[0],
    giaiThich: q.giaiThich,
  }));
}

function getEncouragement(score: number): string {
  if (score >= 50) {
    return 'Tuyệt vời! Em đã hoàn thành bài luyện tập rất xuất sắc và chắc chắn.';
  }
  if (score >= 38) {
    return 'Rất tốt! Em đã nắm vững nhiều kiến thức quan trọng, hãy xem lại vài câu bên dưới nhé.';
  }
  if (score >= 25) {
    return 'Cố gắng rất đáng khen! Em hãy đọc kỹ phần giải thích để ghi nhớ thêm nhé.';
  }
  return 'Cảm ơn em đã hoàn thành trọn vẹn 60 câu! Hãy xem kỹ từng giải thích bên dưới để tiến bộ mỗi ngày nhé.';
}

type Screen = 'name' | 'quiz' | 'result';

const SECTION_SUMMARY = [
  { name: 'Phát âm', count: 3 },
  { name: 'Trọng âm', count: 3 },
  { name: 'Từ vựng', count: 10 },
  { name: 'Ngữ pháp', count: 14 },
  { name: 'Hội thoại', count: 4 },
  { name: 'Điền từ vào đoạn văn', count: 6 },
  { name: 'Đọc hiểu', count: 8 },
  { name: 'Viết lại / kết hợp câu', count: 8 },
  { name: 'Sắp xếp câu', count: 4 },
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('name');
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [activeStudentName, setActiveStudentName] = useState<string>('');

  const [sessionQuestions, setSessionQuestions] = useState<PreparedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [expandedPassages, setExpandedPassages] = useState<Record<number, boolean>>({});

  const hasSubmittedRef = useRef<boolean>(false);

  const isOtherSelected = selectedOption === 'Bạn khác';
  const trimmedCustomName = customName.trim();
  const resolvedName = isOtherSelected ? trimmedCustomName : selectedOption;
  const isNameValid = Boolean(
    selectedOption && (!isOtherSelected || (trimmedCustomName.length > 0 && trimmedCustomName.length <= 30)),
  );

  const startNewQuiz = (studentName: string) => {
    hasSubmittedRef.current = false;
    setActiveStudentName(studentName);
    setSessionQuestions(buildQuizSession());
    setCurrentIndex(0);
    setSelectedAnswers({});
    setExpandedPassages({});
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNameValid) return;
    startNewQuiz(resolvedName);
  };

  const handleSelectAnswer = (option: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: option,
    }));
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextOrSubmit = () => {
    if (!selectedAnswers[currentIndex]) return;

    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (hasSubmittedRef.current) {
      return;
    }
    hasSubmittedRef.current = true;

    const rawScore = sessionQuestions.reduce((total, question, idx) => {
      return total + (selectedAnswers[idx] === question.correctAnswer ? 1 : 0);
    }, 0);

    const payload =
      activeStudentName === 'Trịnh Đông'
        ? {
            ten: 'Trịnh Đông',
            lop: '',
            diem: rawScore,
            tongCau: 60,
            url: window.location.href,
          }
        : {
            ten: activeStudentName,
            lop: '',
            diem: rawScore,
            tongCau: 60,
            url: window.location.href,
            chiTelegram: true,
          };

    try {
      fetch(SUBMIT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch((err) => {
        console.error('Lỗi gửi kết quả:', err);
      });
    } catch (err) {
      console.error('Lỗi gửi kết quả:', err);
    }

    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartSameStudent = () => {
    startNewQuiz(activeStudentName);
  };

  const handleChangeStudent = () => {
    hasSubmittedRef.current = false;
    setSelectedOption('');
    setCustomName('');
    setActiveStudentName('');
    setSessionQuestions([]);
    setSelectedAnswers({});
    setExpandedPassages({});
    setCurrentIndex(0);
    setScreen('name');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resultStats = useMemo(() => {
    if (screen !== 'result' || sessionQuestions.length === 0) {
      return { score: 0, correctIndices: [] as number[], wrongIndices: [] as number[] };
    }
    const correctIndices: number[] = [];
    const wrongIndices: number[] = [];
    sessionQuestions.forEach((question, idx) => {
      if (selectedAnswers[idx] === question.correctAnswer) {
        correctIndices.push(idx);
      } else {
        wrongIndices.push(idx);
      }
    });
    return {
      score: correctIndices.length,
      correctIndices,
      wrongIndices,
    };
  }, [screen, sessionQuestions, selectedAnswers]);

  const currentQuestion = sessionQuestions[currentIndex];
  const currentSelected = selectedAnswers[currentIndex];
  const progressPercent =
    sessionQuestions.length > 0 ? Math.round(((currentIndex + 1) / sessionQuestions.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Compact top header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 text-white shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              Luyện tập tiếng Anh – 60 câu
            </h1>
          </div>

          {screen !== 'name' && activeStudentName && (
            <div className="flex items-center gap-1.5 text-sm sm:text-base font-medium text-slate-700 shrink-0 max-w-[160px] sm:max-w-xs">
              <UserRound className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span className="truncate">{activeStudentName}</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* SCREEN 1: NAME SELECTION */}
        {screen === 'name' && (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2 text-balance">
                Chào mừng em đến với bài luyện tập
              </h2>
              <p className="text-base sm:text-lg text-slate-600 mb-6 leading-relaxed">
                Chọn đúng tên của em bên dưới để bắt đầu làm 60 câu trắc nghiệm tiếng Anh.
              </p>

              <form onSubmit={handleStartSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="student-select"
                    className="block text-base sm:text-lg font-semibold text-slate-800 mb-2"
                  >
                    Chọn tên của em
                  </label>
                  <select
                    id="student-select"
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    className="w-full min-h-[52px] px-4 py-3 text-lg bg-white border-2 border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
                  >
                    <option value="">-- Chọn tên của em --</option>
                    {STUDENT_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                {isOtherSelected && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="custom-name-input"
                        className="block text-base sm:text-lg font-semibold text-slate-800"
                      >
                        Tên của em
                      </label>
                      <span className="text-sm text-slate-500 font-mono-num">
                        {customName.length}/30
                      </span>
                    </div>
                    <input
                      id="custom-name-input"
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value.slice(0, 30))}
                      maxLength={30}
                      required
                      placeholder="Nhập họ tên của em..."
                      className="w-full min-h-[52px] px-4 py-3 text-lg bg-white border-2 border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!isNameValid}
                  className="w-full min-h-[56px] px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-lg font-semibold transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <span>Bắt đầu làm bài</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </form>
            </section>

            <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Cấu trúc 60 câu hỏi</h3>
              <ul className="divide-y divide-slate-100">
                {SECTION_SUMMARY.map((sec) => (
                  <li key={sec.name} className="py-2.5 flex items-center justify-between text-base">
                    <span className="text-slate-700">{sec.name}</span>
                    <span className="font-semibold text-blue-700 font-mono-num">
                      {sec.count} câu
                    </span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}

        {/* SCREEN 2: QUIZ */}
        {screen === 'quiz' && currentQuestion && (
          <div className="space-y-5 pb-24 sm:pb-8">
            {/* Progress & Question Section Metadata */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-base sm:text-lg">
                  <span className="font-bold text-blue-700 font-mono-num">
                    Câu {currentIndex + 1} / {sessionQuestions.length}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-medium text-slate-700">{currentQuestion.phan}</span>
                </div>
                <span className="text-sm font-medium text-slate-500 font-mono-num">
                  {progressPercent}%
                </span>
              </div>
              <div
                className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={sessionQuestions.length}
              >
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Passage if present */}
            {currentQuestion.doan && (
              <section
                aria-label="Đoạn văn"
                className="bg-sky-50 border border-sky-200 rounded-2xl p-5 sm:p-6"
              >
                <p className="text-sm font-semibold text-sky-900 mb-2">Đoạn văn đọc</p>
                <div
                  className="text-base sm:text-lg leading-relaxed text-slate-800"
                  dangerouslySetInnerHTML={{ __html: currentQuestion.doan }}
                />
              </section>
            )}

            {/* Question Card & Options */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
              <div
                className="text-xl sm:text-2xl font-semibold text-slate-900 leading-relaxed mb-6 [&_u]:underline [&_u]:decoration-2 [&_u]:underline-offset-4 [&_u]:decoration-blue-600 [&_u]:font-bold"
                dangerouslySetInnerHTML={{ __html: currentQuestion.hoi }}
              />

              <div className="space-y-3" role="radiogroup" aria-label="Các lựa chọn">
                {currentQuestion.options.map((option, optIdx) => {
                  const isSelected = currentSelected === option;
                  return (
                    <button
                      key={`${currentIndex}-${optIdx}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectAnswer(option)}
                      className={`w-full min-h-[56px] text-left px-4 sm:px-5 py-4 rounded-2xl border-2 transition-colors flex items-center gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-950 font-semibold'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span
                        className="text-base sm:text-lg leading-snug [&_u]:underline [&_u]:decoration-2 [&_u]:underline-offset-4 [&_u]:decoration-blue-600 [&_u]:font-bold"
                        dangerouslySetInnerHTML={{ __html: option }}
                      />
                    </button>
                  );
                })}
              </div>

              {!currentSelected && (
                <p className="mt-4 text-sm sm:text-base text-slate-500">
                  Em hãy chọn một đáp án trước khi chuyển câu.
                </p>
              )}
            </section>

            {/* Navigation Buttons - sticky on mobile bottom thumb zone, normal flow on desktop */}
            <div className="fixed bottom-0 left-0 right-0 z-20 sm:static bg-white/95 sm:bg-transparent backdrop-blur-sm sm:backdrop-blur-none border-t border-slate-200 sm:border-t-0 px-4 py-3 sm:p-0">
              <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  <span>Câu trước</span>
                </button>

                {currentIndex < sessionQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextOrSubmit}
                    disabled={!currentSelected}
                    className="flex-1 sm:flex-none min-h-[48px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Câu tiếp theo</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextOrSubmit}
                    disabled={!currentSelected}
                    className="flex-1 sm:flex-none min-h-[48px] px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-5 h-5" aria-hidden="true" />
                    <span>Nộp bài</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 3: RESULTS */}
        {screen === 'result' && (
          <div className="space-y-6">
            {/* Score Summary Card */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center">
              <p className="text-base sm:text-lg text-slate-600 mb-1">
                Kết quả bài làm của <span className="font-semibold text-slate-900">{activeStudentName}</span>
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-blue-700 mb-3 font-mono-num">
                Em đúng {resultStats.score} / 60 câu
              </h2>
              <p className="text-base sm:text-lg text-slate-700 max-w-2xl mx-auto leading-relaxed mb-6">
                {getEncouragement(resultStats.score)}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartSameStudent}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                  <span>Làm lại từ đầu</span>
                </button>
                <button
                  type="button"
                  onClick={handleChangeStudent}
                  className="min-h-[50px] px-6 py-3 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <UserRound className="w-5 h-5" aria-hidden="true" />
                  <span>Chọn tên khác</span>
                </button>
              </div>
            </section>

            {/* Correct Answers Compact Checkmarks */}
            {resultStats.correctIndices.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Các câu làm đúng ({resultStats.correctIndices.length} câu)</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {resultStats.correctIndices.map((idx) => (
                    <span
                      key={`correct-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm sm:text-base font-semibold font-mono-num"
                    >
                      <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" aria-hidden="true" />
                      <span>Câu {idx + 1}</span>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Incorrect Answers Detailed Review */}
            {resultStats.wrongIndices.length > 0 ? (
              <section className="space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 px-1">
                  Các câu cần xem lại ({resultStats.wrongIndices.length} câu)
                </h3>

                {resultStats.wrongIndices.map((idx) => {
                  const q = sessionQuestions[idx];
                  const userAnswer = selectedAnswers[idx] ?? '';
                  const isPassageOpen = Boolean(expandedPassages[idx]);

                  return (
                    <article
                      key={`wrong-${idx}`}
                      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base text-slate-500">
                        <div>
                          <span className="font-bold text-slate-900 font-mono-num">Câu {idx + 1}</span>
                          <span className="mx-2" aria-hidden="true">
                            ·
                          </span>
                          <span>{q.phan}</span>
                        </div>
                        {q.doan && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPassages((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800 py-1 px-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <span>{isPassageOpen ? 'Ẩn đoạn văn' : 'Xem đoạn văn'}</span>
                            {isPassageOpen ? (
                              <ChevronUp className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>

                      {q.doan && isPassageOpen && (
                        <div
                          className="bg-sky-50 border border-sky-200 rounded-xl p-4 text-base leading-relaxed text-slate-800"
                          dangerouslySetInnerHTML={{ __html: q.doan }}
                        />
                      )}

                      <div
                        className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed [&_u]:underline [&_u]:decoration-2 [&_u]:underline-offset-4 [&_u]:decoration-blue-600 [&_u]:font-bold"
                        dangerouslySetInnerHTML={{ __html: q.hoi }}
                      />

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-rose-800 mb-1">
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                            <span>Em đã chọn</span>
                          </div>
                          <div
                            className="text-base sm:text-lg text-rose-950 font-medium [&_u]:underline [&_u]:decoration-2 [&_u]:underline-offset-4"
                            dangerouslySetInnerHTML={{ __html: userAnswer }}
                          />
                        </div>

                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800 mb-1">
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Đáp án đúng</span>
                          </div>
                          <div
                            className="text-base sm:text-lg text-emerald-950 font-medium [&_u]:underline [&_u]:decoration-2 [&_u]:underline-offset-4"
                            dangerouslySetInnerHTML={{ __html: q.correctAnswer }}
                          />
                        </div>
                      </div>

                      <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 text-base text-slate-800 leading-relaxed">
                        <span className="font-semibold text-amber-900">Giải thích: </span>
                        <span>{q.giaiThich}</span>
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : (
              <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
                <p className="text-lg sm:text-xl font-semibold text-emerald-900">
                  Em đã trả lời chính xác tất cả 60 câu!
                </p>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
