// Tillar: uz matni index.html ning o'zida (data-i18n), qolganlari shu yerda.
// Har bir qator: [ўзбекча, русский, English, қазақша]. Tanlangan til localStorage'da saqlanadi.
(() => {
  const CODES = { uz: 'UZ', 'uz-Cyrl': 'ЎЗ', ru: 'RU', en: 'EN', kk: 'KZ' };
  const COLUMN = { 'uz-Cyrl': 0, ru: 1, en: 2, kk: 3 };

  // Footer'dagi yil har yili o'zi yangilanadi.
  const YEAR = Math.max(2026, new Date().getFullYear());
  const DEV = '<a href="https://t.me/muzaffarxon_dev" target="_blank" rel="noopener">Muzaffarxon</a>';
  const TEXT = {
    'title': ['Новая Я - Оздирувчи Кофе', 'Новая Я - Кофе для похудения', 'Новая Я - Slimming Coffee', 'Новая Я - Арықтататын кофе'],
    'skip': ['Асосий қисмга ўтиш', 'Перейти к содержанию', 'Skip to content', 'Негізгі бөлімге өту'],
    'nav.main': ['Асосий меню', 'Главное меню', 'Main menu', 'Негізгі мәзір'],
    'nav.about': ['Қаҳва ҳақида', 'О кофе', 'About', 'Кофе туралы'],
    'nav.reviews': ['Шарҳлар', 'Отзывы', 'Reviews', 'Пікірлер'],
    'nav.delivery': ['Етказиб бериш', 'Доставка', 'Delivery', 'Жеткізу'],
    'nav.faq': ['Саволлар', 'Вопросы', 'FAQ', 'Сұрақтар'],
    'nav.contact': ['Алоқа', 'Контакты', 'Contact', 'Байланыс'],
    'nav.menu': ['Меню', 'Меню', 'Menu', 'Мәзір'],
    'nav.social': ['Ижтимоий тармоқлар', 'Социальные сети', 'Social media', 'Әлеуметтік желілер'],
    'lang': ['Тил', 'Язык', 'Language', 'Тіл'],
    'order': ['Буюртма бериш', 'Заказать', 'Order now', 'Тапсырыс беру'],

    'hero.title': [
      '<span>Озиш учун</span> <span>илк қадам</span> <span><b>Новая Я</b> дан</span> <span>бошланади</span>',
      '<span>Первый шаг</span> <span>к стройности</span> <span>начинается</span> <span>с <b>«Новой Я»</b></span>',
      '<span>Your first step</span> <span>to weight loss</span> <span>starts with</span> <span><b>Новая Я</b></span>',
      '<span>Арықтауға</span> <span>алғашқы қадам</span> <span><b>Новая Я</b>-дан</span> <span>басталады</span>',
    ],
    'hero.text': [
      'Ветнамнинг энг сифатли ва хавфсиз <strong>оздирувчи қаҳваси</strong> энди Ўзбекистонда',
      'Самый качественный и безопасный вьетнамский <strong>кофе для похудения</strong> теперь в Узбекистане',
      'Vietnam’s finest and safest <strong>slimming coffee</strong> is now in Uzbekistan',
      'Вьетнамның ең сапалы әрі қауіпсіз <strong>арықтататын кофесі</strong> енді Өзбекстанда',
    ],
    'pack.alt': ['«Новая Я» қаҳвасининг тўқ сариқ қадоғи', 'Оранжевая упаковка кофе «Новая Я»', 'Orange pouch of Новая Я coffee', '«Новая Я» кофесінің қызғылт сары қаптамасы'],

    'scene1.title': ['Ветнам донидан', 'Вьетнамские зёрна', 'Vietnamese beans', 'Вьетнам дәнінен'],
    'scene1.text': ['Ветнамда етиштирилган олий навли дон. Анъанавий усулда қовурилган, таъми тўйинган.', 'Зёрна высшего сорта, выращенные во Вьетнаме. Традиционная обжарка, насыщенный вкус.', 'Premium beans grown in Vietnam. Traditionally roasted, with a rich taste.', 'Вьетнамда өсірілген жоғары сортты дән. Дәстүрлі әдіспен қуырылған, дәмі қанық.'],
    'scene2.title': ['Ортиқча ҳеч нарса', 'Ничего лишнего', 'Nothing extra', 'Артық ештеңе жоқ'],
    'scene2.text': ['Сунъий қўшимчаларсиз. Ичида қаҳванинг ўз таъми ва хушбўйлиги.', 'Без искусственных добавок. Только вкус и аромат самого кофе.', 'No artificial additives. Just the coffee’s own taste and aroma.', 'Жасанды қоспаларсыз. Тек кофенің өз дәмі мен хош иісі.'],
    'scene3.title': ['Сертификати бор', 'Есть сертификат', 'Certified quality', 'Сертификаты бар'],
    'scene3.text': ['Маҳсулот халқаро сифат стандартларига мос. Ўзбекистон бўйлаб етказиб берамиз.', 'Продукт соответствует международным стандартам качества. Доставляем по всему Узбекистану.', 'Meets international quality standards. We deliver across Uzbekistan.', 'Өнім халықаралық сапа стандарттарына сай. Өзбекстан бойынша жеткіземіз.'],

    'why.title': ['Нега айнан «Новая Я»?', 'Почему именно «Новая Я»?', 'Why Новая Я?', 'Неге дәл «Новая Я»?'],
    'why.text': [
      'Ветнам қаҳваси — олий навли ва бетакрор таъмга эга қаҳва тури бўлиб, у бошқа қаҳва ва турли қўшимчалардан кучлироқдир. Энг муҳими, бу қаҳва инсон организми учун бутунлай хавфсиз ва зарарли моддалар сақламайди. Ветнам қаҳваси табиий усулда етиштирилган, сифатига алоҳида эътибор қаратилган ҳамда у танага тетиклик ва қувват бағишлайди. Янги кунни бошлаш ёки чарчоқни чиқариш учун идеал танлов!',
      'Вьетнамский кофе — это кофе высшего сорта с неповторимым вкусом, он крепче другого кофе и различных добавок. Самое главное, этот кофе полностью безопасен для организма человека и не содержит вредных веществ. Вьетнамский кофе выращен естественным способом, его качеству уделяется особое внимание, он дарит телу бодрость и энергию. Идеальный выбор, чтобы начать новый день или снять усталость!',
      'Vietnamese coffee is a premium coffee with a unique taste, stronger than other coffees and various supplements. Most importantly, it is completely safe for the human body and contains no harmful substances. It is grown naturally, with special attention to quality, and gives the body vigour and energy. An ideal choice for starting a new day or shaking off tiredness!',
      'Вьетнам кофесі — жоғары сортты, дәмі қайталанбас кофе түрі, ол басқа кофелер мен түрлі қоспалардан күштірек. Ең бастысы, бұл кофе адам ағзасы үшін толықтай қауіпсіз және құрамында зиянды заттар жоқ. Вьетнам кофесі табиғи жолмен өсірілген, сапасына ерекше көңіл бөлінген әрі денеге сергектік пен қуат береді. Жаңа күнді бастауға немесе шаршауды басуға тамаша таңдау!',
    ],

    'reviews.title': ['Мамнун мижозларимизнинг фикрлари', 'Отзывы наших довольных клиентов', 'What our happy customers say', 'Риза болған клиенттеріміздің пікірлері'],
    'stars4': ['5 дан 4 юлдуз', '4 звезды из 5', '4 out of 5 stars', '5-тен 4 жұлдыз'],
    'stars5': ['5 дан 5 юлдуз', '5 звёзд из 5', '5 out of 5 stars', '5-тен 5 жұлдыз'],
    'review1.name': ['Сурайё Халилова', 'Сурайё Халилова', 'Surayyo Xalilova', 'Сурайё Халилова'],
    'review1.text': ['«Новая Я» - Қаҳвасини ичиб 1 ойда 12кг вазн ташладим, раҳмат коттакон, яна оламан!', 'Пила кофе «Новая Я» и за 1 месяц сбросила 12 кг, большое спасибо, куплю ещё!', 'I drank Новая Я coffee and lost 12 kg in 1 month. Thank you so much, I’ll buy it again!', '«Новая Я» кофесін ішіп, 1 айда 12 кг салмақ тастадым, үлкен рахмет, тағы аламын!'],
    'review2.name': ['Дилафруз', 'Дилафруз', 'Dilafruz', 'Дилафруз'],
    'review2.text': ['Кофега гап ёқ мени нафсим ёмон эди абетда камида 2 бўлак нон ердим, бугун биринчи кундаёқ ярим тоғрам едим, иштаҳамни блоклади зўр, ишиларга ривож!', 'Кофе — нет слов! Я не могла удержаться от еды, в обед съедала минимум 2 куска хлеба, а сегодня, в первый же день, съела полкусочка. Аппетит заблокировал, супер, успехов вам!', 'The coffee is beyond words! I couldn’t control my appetite and ate at least 2 pieces of bread at lunch, but today, on the very first day, I ate only half a slice. It blocked my appetite, great, wishing you success!', 'Кофеге сөз жоқ! Тәбетімді тыя алмайтынмын, түскі аста кемінде 2 үзім нан жейтінмін, бүгін бірінші күннің өзінде жарты тілім жедім. Тәбетімді басты, керемет, істеріңізге сәттілік!'],
    'review3.name': ['Дилноза', 'Дилноза', 'Dilnoza', 'Дилноза'],
    'review3.text': ['Бу Кофе Ҳақиқатдан ҳам Оздириши шиддатли тезликда, Ман Оздирувчи элексир деб ном қўйвоган эдим, Одамни шунақа чиройли оздириб Ёш кўрсатиб қўйди.', 'Этот кофе действительно помогает худеть стремительно быстро, я даже назвала его эликсиром стройности. Так красиво худеешь и выглядишь моложе.', 'This coffee really does slim you down at lightning speed, I even nicknamed it the slimming elixir. You lose weight so beautifully and look younger.', 'Бұл кофе шынымен де өте тез арықтатады, мен оны арықтату эликсирі деп атап алдым. Адамды сондай әдемі арықтатып, жас көрсетеді.'],

    'route.title': ['Буюртма қандай етиб боради', 'Как заказ доходит до вас', 'How your order reaches you', 'Тапсырыс қалай жетеді'],
    'step1.title': ['Рақамингизни қолдирасиз', 'Вы оставляете номер', 'You leave your number', 'Нөміріңізді қалдырасыз'],
    'step1.text': ['Исм ва телефон рақам етарли.', 'Достаточно имени и номера телефона.', 'Your name and phone number are enough.', 'Аты-жөніңіз бен телефон нөміріңіз жеткілікті.'],
    'step2.title': ['Оператор қўнғироқ қилади', 'Оператор звонит вам', 'An operator calls you', 'Оператор қоңырау шалады'],
    'step2.text': ['Манзил ва сизга қулай кунни келишиб оламиз.', 'Согласуем адрес и удобный для вас день.', 'We agree on the address and a day that suits you.', 'Мекенжай мен сізге ыңғайлы күнді келісеміз.'],
    'step3.title': ['Қаҳвани олиб борамиз', 'Привозим кофе', 'We bring the coffee', 'Кофені жеткіземіз'],
    'step3.text': ['Нақд пул, банк картаси ёки онлайн тўлайсиз.', 'Оплата наличными, картой или онлайн.', 'Pay in cash, by card or online.', 'Қолма-қол, банк картасымен немесе онлайн төлейсіз.'],
    'delivery.text1': [
      'Сифатли Ветнам қаҳваси сизга махсус қадоқларда тез ва ишончли етказиб берилади. Бизнинг етказиб бериш хизматимиз маҳсулотни ўзига хос дизайнда қадоқлаб, унинг янги ва бой таъмини сақлаб қолиш учун барча эҳтиёт чораларини кўради. Буюртмани қабул қилганимиздан сўнг, иложи борича тезроқ уйингизгача етказамиз.',
      'Качественный вьетнамский кофе доставляется вам быстро и надёжно в специальной упаковке. Наша служба доставки упаковывает продукт в фирменном дизайне и принимает все меры, чтобы сохранить его свежий и богатый вкус. После получения заказа мы как можно быстрее доставим его до вашего дома.',
      'Quality Vietnamese coffee is delivered to you quickly and reliably in special packaging. Our delivery service packs the product in its own distinctive design and takes every precaution to preserve its fresh, rich taste. Once we receive your order, we bring it to your home as quickly as possible.',
      'Сапалы Вьетнам кофесі сізге арнайы қаптамада тез әрі сенімді жеткізіледі. Жеткізу қызметіміз өнімді ерекше дизайнда қаптап, оның жаңа әрі бай дәмін сақтау үшін барлық сақтық шараларын қолданады. Тапсырысты қабылдағаннан кейін үйіңізге мүмкіндігінше тез жеткіземіз.',
    ],
    'delivery.text2': ['Агар муайян вақтда ёки қулай кунни белгиламоқчи бўлсангиз, буюртма пайтида бу ҳақда бизга хабар беринг — биз ҳаммасини сизга мослаштирамиз.', 'Если вам нужно определённое время или удобный день, сообщите нам об этом при заказе — мы всё подстроим под вас.', 'If you need a certain time or a convenient day, tell us when you order and we will arrange everything around you.', 'Белгілі бір уақытты немесе ыңғайлы күнді таңдағыңыз келсе, тапсырыс кезінде бізге айтыңыз — бәрін сізге бейімдейміз.'],
    'delivery.cta': ['Буюртма беринг ва сифатли қаҳва билан завқланинг!', 'Закажите и наслаждайтесь качественным кофе!', 'Order now and enjoy quality coffee!', 'Тапсырыс беріп, сапалы кофенің рахатын көріңіз!'],

    'faq.title': ['Тез-тез сўраладиган саволлар', 'Частые вопросы', 'Frequently asked questions', 'Жиі қойылатын сұрақтар'],
    'q1': ['Кофе таркиби қандай?', 'Какой состав у кофе?', 'What is in the coffee?', 'Кофенің құрамы қандай?'],
    'a1': ['Маҳсулотимиз соф Ветнам кофе донларидан тайёрланади, ҳеч қандай сунъий қўшимчаларсиз.', 'Наш продукт готовится из чистых вьетнамских кофейных зёрен, без каких-либо искусственных добавок.', 'Our product is made from pure Vietnamese coffee beans, with no artificial additives.', 'Өніміміз таза Вьетнам кофе дәндерінен дайындалады, ешқандай жасанды қоспасыз.'],
    'q2': ['Кофе қандай тайёрланади?', 'Как производится кофе?', 'How is the coffee made?', 'Кофе қалай дайындалады?'],
    'a2': ['Кофемиз анъанавий Ветнам усулида қовурилиб, махсус технология ёрдамида қадоқланади, бу эса унинг таъми ва хушбўйлигини сақлаб қолади.', 'Наш кофе обжаривается традиционным вьетнамским способом и упаковывается по специальной технологии, что сохраняет его вкус и аромат.', 'Our coffee is roasted the traditional Vietnamese way and packed using a special technology that preserves its taste and aroma.', 'Кофеміз дәстүрлі Вьетнам әдісімен қуырылып, арнайы технологиямен қапталады, бұл оның дәмі мен хош иісін сақтайды.'],
    'q3': ['Маҳсулотлар сертификатланганми?', 'Сертифицирована ли продукция?', 'Are the products certified?', 'Өнімдер сертификатталған ба?'],
    'a3': ['Ҳа, барча маҳсулотларимиз халқаро сифат стандартларига мос келувчи сертификатларга эга.', 'Да, вся наша продукция имеет сертификаты, соответствующие международным стандартам качества.', 'Yes, all our products have certificates that meet international quality standards.', 'Иә, барлық өнімдеріміздің халықаралық сапа стандарттарына сай сертификаттары бар.'],
    'q4': ['Буюртма бериш жараёни қандай амалга оширилади?', 'Как оформить заказ?', 'How do I place an order?', 'Тапсырыс қалай беріледі?'],
    'a4': ['Сайтимиз орқали онлайн буюртма беришингиз мумкин ёки операторларимизга мурожаат қилишингиз мумкин.', 'Вы можете оформить заказ онлайн на нашем сайте или обратиться к нашим операторам.', 'You can order online on our website or contact our operators.', 'Сайтымыз арқылы онлайн тапсырыс бере аласыз немесе операторларымызға хабарласа аласыз.'],
    'q5': ['Тўлов усуллари қандай?', 'Какие есть способы оплаты?', 'What payment methods are there?', 'Төлем тәсілдері қандай?'],
    'a5': ['Биз нақд пул, банк карталари ва онлайн тўлов тизимлари орқали тўловларни қабул қиламиз.', 'Мы принимаем наличные, банковские карты и онлайн-платежи.', 'We accept cash, bank cards and online payments.', 'Біз қолма-қол ақша, банк карталары және онлайн төлем жүйелері арқылы төлем қабылдаймыз.'],
    'q6': ['Кофе истеъмоли соғлиқ учун хавфсизми?', 'Безопасно ли употребление кофе для здоровья?', 'Is drinking the coffee safe for health?', 'Кофе ішу денсаулыққа қауіпсіз бе?'],
    'a6': ['Ҳа, маҳсулотимиз табиий ва ҳеч қандай зарарли қўшимчаларсиз тайёрланган, меъёрида истеъмол қилинганда соғлиқ учун фойдалидир.', 'Да, наш продукт натуральный и изготовлен без вредных добавок, при умеренном употреблении он полезен для здоровья.', 'Yes, our product is natural and made without harmful additives, and it is good for your health when consumed in moderation.', 'Иә, өніміміз табиғи және ешқандай зиянды қоспасыз дайындалған, мөлшерімен ішкенде денсаулыққа пайдалы.'],
    'q7': ['Маҳсулотлар аллергенларни ўз ичига оладими?', 'Содержит ли продукция аллергены?', 'Do the products contain allergens?', 'Өнімдердің құрамында аллергендер бар ма?'],
    'a7': ['Маҳсулотимиз таркибида ҳеч қандай аллерген моддалар мавжуд эмас.', 'В составе нашего продукта нет никаких аллергенов.', 'Our product contains no allergens.', 'Өніміміздің құрамында ешқандай аллерген заттар жоқ.'],

    'contact.title': ['Рақамингизни қолдиринг, ўзимиз қўнғироқ қиламиз', 'Оставьте номер, и мы сами перезвоним', 'Leave your number and we will call you', 'Нөміріңізді қалдырыңыз, өзіміз қоңырау шаламыз'],
    'contact.now': ['Ҳозир гаплашмоқчимисиз?', 'Хотите поговорить сейчас?', 'Want to talk now?', 'Қазір сөйлескіңіз келе ме?'],
    'form.name': ['Исм', 'Имя', 'Name', 'Атыңыз'],
    'form.namePlaceholder': ['Исмингизни ёзинг', 'Введите ваше имя', 'Enter your name', 'Атыңызды жазыңыз'],
    'form.phone': ['Телефон рақам', 'Номер телефона', 'Phone number', 'Телефон нөмірі'],
    'footer.text': ['«Новая Я» - Озиш учун энг самарали восита кофе билан осон ва хавфсиз!', '«Новая Я» - Самое эффективное средство для похудения: с кофе легко и безопасно!', 'Новая Я - The most effective way to lose weight: easy and safe with coffee!', '«Новая Я» - Арықтаудың ең тиімді құралы: кофемен оңай әрі қауіпсіз!'],
    'footer.channel': ['Телеграм канал', 'Телеграм-канал', 'Telegram channel', 'Телеграм арна'],
    'footer.chat': ['Телеграмда ёзиш', 'Написать в Телеграм', 'Message on Telegram', 'Телеграмда жазу'],
    'footer.dev': [`© ${YEAR} ${DEV} томонидан ишлаб чиқилган`, `© ${YEAR} Разработано ${DEV}`, `© ${YEAR} Developed by ${DEV}`, `© ${YEAR} ${DEV} әзірлеген`],
  };

  // Faqat skriptlar ishlatadigan matnlar: [o'zbekcha, ўзбекча, русский, English, қазақша].
  const MESSAGES = {
    'call': ['Qo‘ng‘iroq qilish', 'Қўнғироқ қилиш', 'Позвонить', 'Call', 'Қоңырау шалу'],
    'sending': ['Yuborilmoqda…', 'Юборилмоқда…', 'Отправляем…', 'Sending…', 'Жіберілуде…'],
    'sent.title': ['Buyurtmangiz yuborildi!', 'Буюртмангиз юборилди!', 'Заказ отправлен!', 'Your order is sent!', 'Тапсырысыңыз жіберілді!'],
    'sent.text': ['Tez orada o‘zimiz qo‘ng‘iroq qilamiz.', 'Тез орада ўзимиз қўнғироқ қиламиз.', 'Мы скоро вам перезвоним.', 'We will call you soon.', 'Жақында өзіміз қоңырау шаламыз.'],
    'error.phone': ['Telefon raqamini to‘liq kiriting: +998 va 9 ta raqam', 'Телефон рақамини тўлиқ киритинг: +998 ва 9 та рақам', 'Введите номер полностью: +998 и 9 цифр', 'Enter the full number: +998 and 9 digits', 'Телефон нөмірін толық енгізіңіз: +998 және 9 сан'],
    'error.send': ['Buyurtma yuborilmadi. Qayta urinib ko‘ring yoki qo‘ng‘iroq qiling.', 'Буюртма юборилмади. Қайта уриниб кўринг ёки қўнғироқ қилинг.', 'Заказ не отправлен. Попробуйте ещё раз или позвоните.', 'The order was not sent. Try again or call us.', 'Тапсырыс жіберілмеді. Қайталап көріңіз немесе қоңырау шалыңыз.'],
  };

  // Boshlang'ich o'zbekcha matnlar sahifaning o'zidan olinadi.
  const devLine = document.querySelector('[data-i18n="footer.dev"]');
  devLine.innerHTML = devLine.innerHTML.replace('2026', YEAR);
  const original = {};
  const targets = [];
  document.querySelectorAll('[data-i18n], [data-i18n-attr]').forEach((el) => {
    if (el.dataset.i18n) {
      targets.push([el, 'html', el.dataset.i18n]);
      original[el.dataset.i18n] ??= el.innerHTML;
    }
    if (el.dataset.i18nAttr) {
      const [attr, key] = el.dataset.i18nAttr.split(':');
      targets.push([el, attr, key]);
      original[key] ??= el.getAttribute(attr);
    }
  });

  let lang = 'uz';
  window.t = (key) => {
    if (MESSAGES[key]) return MESSAGES[key][lang === 'uz' ? 0 : COLUMN[lang] + 1];
    return (lang !== 'uz' && TEXT[key]?.[COLUMN[lang]]) || original[key];
  };

  const picker = document.getElementById('lang');
  const toggle = picker.querySelector('.lang__btn');
  const options = [...picker.querySelectorAll('[data-lang]')];

  function markCurrent() {
    options.forEach((el) => {
      if (el.dataset.lang === lang) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
  }

  function setOpen(open) {
    picker.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
  }

  function apply(next) {
    lang = CODES[next] ? next : 'uz';
    targets.forEach(([el, kind, key]) => {
      if (kind === 'html') el.innerHTML = t(key);
      else el.setAttribute(kind, t(key));
    });
    document.documentElement.lang = lang;
    markCurrent();
    document.getElementById('langCode').textContent = CODES[lang];
    dispatchEvent(new Event('langchange'));
  }

  // Brauzer xotirani bloklagan bo'lsa ham sayt ishlayveradi.
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch {}
  if (saved && saved !== 'uz') apply(saved);
  markCurrent();
  document.documentElement.classList.remove('i18n-wait');

  toggle.addEventListener('click', () => setOpen(!picker.classList.contains('is-open')));

  options.forEach((el) => el.addEventListener('click', () => {
    apply(el.dataset.lang);
    try { localStorage.setItem('lang', lang); } catch {}
    setOpen(false);
    toggle.focus();
  }));

  // Klaviatura: strelkalar bilan yurish, Escape bilan yopish.
  picker.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && picker.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    setOpen(true);
    const from = options.indexOf(document.activeElement);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const next = from < 0 ? options.findIndex((el) => el.dataset.lang === lang) : (from + step + options.length) % options.length;
    options[next].focus();
  });

  document.addEventListener('click', (e) => { if (!picker.contains(e.target)) setOpen(false); });
  picker.addEventListener('focusout', (e) => { if (e.relatedTarget && !picker.contains(e.relatedTarget)) setOpen(false); });
})();
