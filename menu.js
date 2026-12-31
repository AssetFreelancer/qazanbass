// Всё меню и все цены лежат только здесь. Цены в тенге (₸).
// Чтобы поменять цену или добавить блюдо, правьте только этот файл.
// Цены списаны со скриншота закреплённой истории «Меню» в @qazanbass_cafe.
// Владельцу: проверьте цены, они прочитаны с мелкого шрифта.
// price: число. Если у блюда две цены (порции), используйте price: 3000, price2: 3500, note: "порции".

window.SITE = {
  name: "QAZANBASS",
  city: "Тараз",
  address: "Шостакович 8Б",
  hours: "Круглосуточно",
  whatsapp: "77715936700",
  telegram: "assetfreelancer",
  phoneText: "+7 771 593 6700",
  instagram: "qazanbass_cafe",
  serviceFeePercent: 10
};

window.MENU = [
  {
    id: "hot",
    title: "Мангал и горячее",
    groups: [
      { title: "Шашлык", items: [
        { id: "sh-baran", name: "Баранина", price: 800 },
        { id: "sh-lulya", name: "Люля-кебаб", price: 600 },
        { id: "sh-okorok", name: "Окорочка", price: 600 },
        { id: "sh-alhalal", name: "Аль Халал", price: 800 },
        { id: "sh-tash", name: "Ташкентский кебаб", price: 700 },
        { id: "sh-napol", name: "Наполеон", price: 850 },
        { id: "sh-utka", name: "Утка", price: 850 }
      ]},
      { title: "Стейки и куырдак", items: [
        { id: "st-ribai", name: "Рибай", price: 5000 },
        { id: "st-tbone", name: "T-bone", price: 6000 },
        { id: "ku-konina", name: "Куырдак с кониной", price: 3200 },
        { id: "ku-baran", name: "Куырдак с бараниной", price: 3000 },
        { id: "ch6", name: "Чикен, 6 шт.", price: 1500 },
        { id: "grill", name: "Гриль", price: 3500 }
      ]},
      { title: "Первые блюда", items: [
        { id: "p-shorpa", name: "Шорпа", price: 1500 },
        { id: "p-pelmeni", name: "Пельмени по-домашнему", price: 1500 },
        { id: "p-ramen-k", name: "Рамён с курицей", price: 1700 },
        { id: "p-ramen-g", name: "Рамён с говядиной", price: 1700 },
        { id: "p-ramen-o", name: "Острый рамён", price: 1500 },
        { id: "p-solyanka", name: "Солянка", price: 1700 },
        { id: "p-golubtsy", name: "Голубцы", price: 1500 },
        { id: "p-lagman", name: "Жидкий лагман", price: 1500 }
      ]},
      { title: "Вторые блюда", items: [
        { id: "v-taiski", name: "Мясо по-тайски", price: 1800 },
        { id: "v-gribami", name: "Мясо с грибами", price: 1800 },
        { id: "v-guiru", name: "Гуйру", price: 1600 },
        { id: "v-boso", name: "Босо лагман", price: 1600 },
        { id: "v-manty", name: "Манты", price: 1600 },
        { id: "v-plov", name: "Плов", price: 1500 },
        { id: "v-brizol", name: "Бризоль", price: 1800 },
        { id: "v-kotlety", name: "Котлеты с гарниром", price: 1500 },
        { id: "v-bifsteks", name: "Бифштекс", price: 1600 },
        { id: "v-okorok", name: "Окорочка с гарниром", price: 1800 }
      ]},
      { title: "Курица", items: [
        { id: "k-gribami", name: "Курица с грибами", price: 1900 },
        { id: "k-kislo", name: "Курица в кисло-сладком соусе", price: 1900 },
        { id: "k-ovoshi", name: "Курица с овощами", price: 1900 },
        { id: "k-syr", name: "Курица под сыром", price: 1900 }
      ]},
      { title: "Рыба", items: [
        { id: "fish", name: "Жареная рыба", price: 3000, price2: 3500, note: "две порции: 3000 и 3500" }
      ]},
      { title: "Пицца", items: [
        { id: "pz-margarita", name: "Маргарита", price: 2300 },
        { id: "pz-pepperoni", name: "Пепперони", price: 2300 },
        { id: "pz-kurica", name: "Пицца с курицей", price: 2200 },
        { id: "pz-bolon", name: "Болоньезе", price: 2200 },
        { id: "pz-cezar", name: "Цезарь", price: 2200 },
        { id: "pz-4", name: "Четыре сезона", price: 2300 },
        { id: "pz-bbq", name: "Барбекю", price: 2200 }
      ]},
      { title: "Завтраки", items: [
        { id: "z-manka", name: "Каша манная", price: 1000 },
        { id: "z-ris", name: "Каша рисовая", price: 1000 },
        { id: "z-yaich", name: "Яичница с сосиской или колбасой", price: 1200 },
        { id: "z-shakshuka", name: "Шакшука по-турецки", price: 1500 }
      ]}
    ]
  },
  {
    id: "snacks",
    title: "Закуски и салаты",
    groups: [
      { title: "Салаты", items: [
        { id: "s-alhalal", name: "Фирменный салат «Аль Халал»", price: 1400 },
        { id: "s-cezar", name: "Цезарь", price: 1200 },
        { id: "s-kaprizm", name: "Мужской каприз", price: 1200 },
        { id: "s-nezh", name: "Нежность", price: 1200 },
        { id: "s-olivie", name: "Оливье", price: 1200 },
        { id: "s-pekin", name: "Пекинский острый", price: 1200 },
        { id: "s-baklazhan", name: "Хрустящий баклажан", price: 1200 },
        { id: "s-fresh", name: "Свежий салат", price: 1000 },
        { id: "s-anchuk", name: "Анчук", price: 1000 }
      ]},
      { title: "Мучное и донер", items: [
        { id: "m-lepeshka", name: "Лепёшка", price: 150 },
        { id: "m-hotdog", name: "Хот-дог", price: 600 },
        { id: "m-samsa", name: "Самса", price: 500 },
        { id: "m-doner-k", name: "Донер с курицей", price: 1200 },
        { id: "m-doner-g", name: "Донер с говядиной", price: 1300 }
      ]},
      { title: "Гарниры", items: [
        { id: "g-kartofel", name: "Картофель по-деревенски", price: 600 },
        { id: "g-pyure", name: "Пюре", price: 500 },
        { id: "g-ris", name: "Рис", price: 500 },
        { id: "g-grechka", name: "Гречка", price: 500 },
        { id: "g-fri", name: "Фри", price: 600 }
      ]},
      { title: "Соусы", items: [
        { id: "so-bbq", name: "BBQ, соус барбекю", price: 250 },
        { id: "so-ketchup", name: "Кетчуп", price: 200 },
        { id: "so-mayo", name: "Майонез", price: 200 },
        { id: "so-garlic", name: "Чесночный соус", price: 200 }
      ]}
    ]
  },
  {
    id: "drinks",
    title: "Напитки",
    groups: [
      { title: "Чай", items: [
        { id: "t-kara", name: "Кара шай", price: 500 },
        { id: "t-kok", name: "Кек шай", price: 500 },
        { id: "t-tashkent", name: "Ташкент", price: 1000 },
        { id: "t-limon", name: "Чай с лимоном", price: 600 },
        { id: "t-zhantak", name: "Жантак", price: 600 },
        { id: "t-imbir", name: "Чай с имбирём", price: 800 },
        { id: "t-fruit", name: "Фруктовый чай", price: 800 }
      ]}
    ]
  }
];
