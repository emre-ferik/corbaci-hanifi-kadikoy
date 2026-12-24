// Source: the restaurant's own in-store digital menu (corbacihanifi.netlify.app),
// imported 13.12.2026. Prices are restaurant prices, VAT included.
// Weights come from the earlier TGO Yemek branch listing where the dish matches.
// Photos: assets/menu/*.webp (the restaurant's own product photos, square crops).
const IMG = (slug) => `assets/menu/${slug}.webp`;

export const MENU_CATEGORIES = [
  {
    id: 'en-sevilenler',
    label: 'En Sevilenler',
    subtitle: 'En çok sipariş edilenler',
    items: [
      { name: 'Beyran', price: 470, img: IMG('paca') },
      { name: 'Antep Lahmacunu', weight: '140 g', price: 220, img: IMG('antep-lahmacun') },
      { name: 'Adana Kebap', weight: '250 g', price: 800, img: IMG('adana') },
      { name: 'Karışık Kebap (2 Kişilik)', price: 3600, img: IMG('karisik-2') },
      { name: 'Başpınar Lahmacunu', price: 370, img: IMG('baspinar') },
      { name: 'Antep Yuvalama', price: 480, img: IMG('yuvalama') }
    ]
  },
  {
    id: 'corbalar',
    label: 'Çorbalar',
    subtitle: '15 saat kaynayan kemik suyu, Taşköprü sarımsağı ve tırnaklı pide eşliğinde',
    items: [
      {
        name: 'Mercimek Çorbası',
        price: 220,
        img: IMG('mercimek'),
        desc: 'Kırmızı mercimek, az pirinç ve günlük et kemik suyu; sarımsak ve pul biberle.',
        descEn: 'Red lentils, a little rice and fresh bone broth, finished with garlic and chili flakes.'
      },
      {
        name: 'Etli Mercimek Çorbası',
        price: 370,
        img: IMG('mercimek'),
        desc: 'Mercimek çorbası, yumuşacık kuzu eti ile.',
        descEn: 'Our lentil soup with tender lamb.'
      },
      {
        name: 'Beyran',
        price: 470,
        img: IMG('paca'),
        desc: 'Kuzu eti, pirinç, sarımsak ve pul biber; günlük et kemik suyunda Antep usulü.',
        descEn: 'Gaziantep classic of lamb, rice, garlic and chili in fresh bone broth.'
      },
      {
        name: 'Kelle Paça',
        price: 470,
        img: IMG('paca'),
        desc: 'Antep usulü; kuzu kelle eti, et suyu, sarımsak ve pul biber.',
        descEn: 'Antep style: lamb head meat, broth, garlic and chili flakes.'
      },
      {
        name: 'Et Paça',
        price: 470,
        img: IMG('paca'),
        desc: 'Kuzu eti ve kemik suyu, uzun saatler ağır ateşte; sarımsak ve pul biberle.',
        descEn: 'Lamb and bone broth slow-simmered for hours, with garlic and chili.'
      },
      {
        name: 'Dil Paça',
        price: 470,
        img: IMG('paca'),
        desc: 'Kuzu dil eti, et suyu, sarımsak ve pul biber.',
        descEn: 'Lamb tongue in broth with garlic and chili flakes.'
      },
      {
        name: 'Karışık Paça',
        price: 470,
        img: IMG('paca'),
        desc: 'Kuzu kelle eti, dil ve beyin bir arada; sarımsak ve pul biberle.',
        descEn: 'Lamb head meat, tongue and brain together, with garlic and chili.'
      },
      {
        // No price on the in-store menu yet: shown as "ask for price".
        name: 'Atom Çorba',
        desc: 'Gerdan eti, et paça ve kelle paça karışımı; hafif acılı, Taşköprü sarımsağı ile.',
        descEn: 'A mildly spicy blend of lamb neck, et paça and kelle paça with Taşköprü garlic.'
      },
      {
        name: 'Beyin Kavurma',
        price: 470,
        img: IMG('beyin-kavurma'),
        desc: 'Kuzu beyni, pul biberle kavrularak.',
        descEn: 'Lamb brain sautéed with chili flakes.'
      }
    ]
  },
  {
    id: 'yoresel',
    label: 'Yöresel & Güveç',
    subtitle: 'Antep yuvalama ve taş güveçte Antep tava',
    items: [
      {
        name: 'Antep Yuvalama',
        price: 480,
        img: IMG('yuvalama'),
        desc: 'Yoğurtlu terbiye, haşlanmış nohut, pirinç köfteleri ve kuzu eti; nane yağıyla.',
        descEn: 'Yogurt broth with chickpeas, tiny rice dumplings and lamb, finished with mint butter.'
      },
      {
        name: 'Antep Tava',
        price: 1200,
        img: IMG('antep-tava'),
        desc: 'Kuzu eti, domates, biber ve sarımsak; taş güveçte fırında ağır ağır.',
        descEn: 'Lamb, tomato, pepper and garlic, slow-baked in a stone casserole.'
      }
    ]
  },
  {
    id: 'lahmacun-pideler',
    label: 'Lahmacun & Pideler',
    subtitle: 'Taş fırından sıcak Antep lahmacunları ve pideler',
    items: [
      {
        name: 'Antep Lahmacunu',
        weight: '140 g',
        price: 220,
        img: IMG('antep-lahmacun'),
        desc: 'İnce hamur; zırh kıyması kuzu, domates, sarımsak, biber ve maydanoz.',
        descEn: 'Thin crust with hand-minced lamb, tomato, garlic, pepper and parsley.'
      },
      {
        name: 'Başpınar Lahmacunu',
        price: 370,
        img: IMG('baspinar'),
        desc: '1,5 porsiyon; bol iç harçlı büyük boy Antep lahmacunu.',
        descEn: '1.5 portions: a large Antep lahmacun with a generous topping.'
      },
      {
        name: 'Soğanlı Lahmacun',
        weight: '150 g',
        price: 250,
        desc: 'Bol soğan, nar ekşisi, ayva ve ceviz ile; tatlı-ekşi Antep usulü.',
        descEn: 'Onion, pomegranate molasses, quince and walnuts: sweet-sour Antep style.'
      },
      {
        name: 'Fındık Lahmacun',
        price: 180,
        img: IMG('findik'),
        desc: 'Antep lahmacununun küçük boyu; atıştırmalık ya da paylaşmalık.',
        descEn: 'Mini Antep lahmacun, for a snack or for sharing.'
      },
      {
        name: 'Vegan Lahmacun',
        weight: '140 g',
        price: 200,
        img: IMG('vegan'),
        desc: 'Domates, soğan, biber, sarımsak, maydanoz ve zeytinyağlı sebze harcı.',
        descEn: 'Vegetable topping of tomato, onion, peppers, garlic, parsley and olive oil.'
      },
      {
        name: 'Kaşarlı Pide',
        weight: '180 g',
        price: 490,
        img: IMG('kasarli-pide'),
        desc: 'Bol eritmelik kaşar peyniri.',
        descEn: 'Generous melted kaşar cheese.'
      },
      {
        name: 'Kaşarlı Sucuklu Pide',
        weight: '200 g',
        price: 530,
        desc: 'Kaşar peyniri ve dilim sucuk.',
        descEn: 'Kaşar cheese and sliced sucuk.'
      },
      {
        name: 'Kuşbaşılı Pide',
        weight: '180 g',
        price: 590,
        img: IMG('kusbasili-pide'),
        desc: 'Kuşbaşı kuzu eti, domates ve biber.',
        descEn: 'Diced lamb, tomato and pepper.'
      },
      {
        name: 'Kaşarlı Kuşbaşılı Pide',
        weight: '200 g',
        price: 640,
        img: IMG('kasarli-kusbasili-pide'),
        desc: 'Kuşbaşı kuzu eti, domates, biber ve kaşar.',
        descEn: 'Diced lamb, tomato, pepper and kaşar cheese.'
      },
      {
        name: 'Kıymalı Pide',
        weight: '180 g',
        price: 560,
        desc: 'Zırh kıyması kuzu, domates, biber ve maydanoz.',
        descEn: 'Hand-minced lamb, tomato, pepper and parsley.'
      },
      {
        name: 'Kaşarlı Kıymalı Pide',
        weight: '180 g',
        price: 610,
        desc: 'Zırh kıyması kuzu ve bol kaşar.',
        descEn: 'Hand-minced lamb with plenty of kaşar cheese.'
      },
      {
        name: 'Karışık Pide',
        weight: '180 g',
        price: 650,
        img: IMG('karisik-pide'),
        desc: 'Kıyma, kuşbaşı kuzu eti, kaşar ve sucuk.',
        descEn: 'Minced lamb, diced lamb, kaşar cheese and sucuk.'
      },
      {
        name: 'Tavuklu Pide',
        weight: '180 g',
        price: 500,
        img: IMG('tavuklu-pide'),
        desc: 'Kuşbaşı tavuk, domates ve biber.',
        descEn: 'Diced chicken, tomato and pepper.'
      },
      {
        name: 'Kaşarlı Tavuklu Pide',
        weight: '200 g',
        price: 550,
        img: IMG('kasarli-tavuklu-pide'),
        desc: 'Kuşbaşı tavuk, domates, biber ve kaşar.',
        descEn: 'Diced chicken, tomato, pepper and kaşar cheese.'
      }
    ]
  },
  {
    id: 'kebaplar',
    label: 'Kebaplar',
    subtitle: 'Köz ateşinde, çift şiş kebaplar ve paylaşmalık karışık tabaklar',
    items: [
      {
        name: 'Adana Kebap',
        weight: '250 g',
        price: 800,
        img: IMG('adana'),
        desc: 'Zırh kıyması kuzu ve kuyruk yağı, acılı; lavaş, közlenmiş domates, biber ve soğanla.',
        descEn: 'Spicy hand-minced lamb with tail fat; with lavash, charred tomato, pepper and onion.'
      },
      {
        name: 'Urfa Kebap',
        weight: '250 g',
        price: 800,
        img: IMG('urfa'),
        desc: 'Zırh kıyması kuzu ve kuyruk yağı, acısız; lavaş ve közle.',
        descEn: 'Mild hand-minced lamb with tail fat; with lavash and charred vegetables.'
      },
      {
        name: 'Beyti Kebabı',
        price: 870,
        desc: 'Zırh kıyması lavaşa sarılıp dilimlenir, fırınlanır; özel sos ve yoğurtla.',
        descEn: 'Hand-minced lamb wrapped in lavash, sliced and baked; with tomato sauce and yogurt.'
      },
      {
        name: 'Kuzu Şiş Kuşbaşı',
        weight: '250 g',
        price: 890,
        img: IMG('kuzu-sis'),
        desc: 'Marine kuşbaşı kuzu eti, dört çöp şiş; lavaş ve közle.',
        descEn: 'Marinated lamb cubes on four skewers; with lavash and charred vegetables.'
      },
      {
        name: 'Maraş Taraklığı',
        weight: '240 g',
        price: 810,
        img: IMG('maras'),
        desc: 'Kuzu kaburgadan, doğal yağ dokusuyla köz ateşinde ağır ağır.',
        descEn: 'Lamb rib cut, slow-grilled over charcoal in its own marbling.'
      },
      {
        name: 'Tavuk Şiş',
        weight: '300 g',
        price: 670,
        img: IMG('tavuk-sis'),
        desc: 'Pul biberle marine kuşbaşı tavuk, iki çöp şiş.',
        descEn: 'Chili-marinated chicken cubes on two skewers.'
      },
      {
        name: 'Tavuk Kanat',
        weight: '420 g',
        price: 700,
        img: IMG('tavuk-kanat'),
        desc: 'Pul biberle marine kanat; dışı çıtır, içi sulu.',
        descEn: 'Chili-marinated wings, crisp outside and juicy inside.'
      },
      {
        name: 'Karışık Kebap (2 Kişilik)',
        price: 3600,
        img: IMG('karisik-2'),
        desc: 'Adana, tavuk şiş, kuzu şiş ve diğer kebaplar bir tabakta.',
        descEn: 'Adana, chicken shish, lamb shish and more on one platter.'
      },
      {
        name: 'Karışık Kebap (3 Kişilik)',
        price: 4900,
        img: IMG('karisik-3'),
        desc: 'Kuzu ve tavuk kebap çeşitlerinden doyurucu, paylaşmalık tabak.',
        descEn: 'A generous sharing platter of lamb and chicken kebabs.'
      }
    ]
  },
  {
    id: 'durumler',
    label: 'Dürümler',
    subtitle: 'İnce lavaşa sarılı, köz ateşinden',
    items: [
      {
        name: 'Adana Dürüm',
        weight: '130 g',
        price: 470,
        img: IMG('durum'),
        desc: 'Acılı Adana; soğan, maydanoz ve domatesle.',
        descEn: 'Spicy Adana with onion, parsley and tomato.'
      },
      {
        name: 'Urfa Dürüm',
        weight: '130 g',
        price: 470,
        img: IMG('durum'),
        desc: 'Acısız Urfa; soğan, maydanoz ve domatesle.',
        descEn: 'Mild Urfa with onion, parsley and tomato.'
      },
      {
        name: 'Kuzu Şiş Dürüm',
        weight: '130 g',
        price: 540,
        img: IMG('durum'),
        desc: 'Köz ateşinde kuşbaşı kuzu eti.',
        descEn: 'Charcoal-grilled lamb cubes.'
      },
      {
        name: 'Maraş Taraklığı Dürüm',
        weight: '130 g',
        price: 480,
        img: IMG('durum'),
        desc: 'Kuzu kaburga eti, köz ateşinde.',
        descEn: 'Charcoal-grilled lamb rib meat.'
      },
      {
        name: 'Tavuk Şiş Dürüm',
        weight: '160 g',
        price: 420,
        img: IMG('durum'),
        desc: 'Pul biberle marine tavuk.',
        descEn: 'Chili-marinated chicken.'
      }
    ]
  },
  {
    id: 'ara-sicaklar',
    label: 'Ara Sıcaklar',
    subtitle: 'İçli köfte, dolma ve çiğ köfte',
    items: [
      {
        name: 'İçli Köfte',
        weight: '100 g',
        price: 210,
        img: IMG('icli-kofte'),
        desc: 'Bulgur ve irmik kabuk; kuzu kıyması, soğan ve cevizli iç.',
        descEn: 'Bulgur and semolina shell filled with minced lamb, onion and walnuts.'
      },
      {
        name: 'Dolma',
        price: 270,
        img: IMG('dolma'),
        desc: 'Bir porsiyon: iki patlıcan, bir biber dolması.',
        descEn: 'One portion: two stuffed aubergines and one stuffed pepper.'
      },
      {
        name: 'Çiğ Köfte Porsiyon',
        price: 320,
        desc: 'İnce bulgur, soğan, sarımsak, salça ve maydanoz ile yoğrulur.',
        descEn: 'Fine bulgur kneaded with onion, garlic, pepper paste and parsley.'
      }
    ]
  },
  {
    id: 'icecekler',
    label: 'İçecekler',
    subtitle: 'Soğuk içecekler',
    items: [
      { name: 'Ayran', price: 80, desc: '', descEn: '' },
      { name: 'Şalgam', price: 90, desc: 'Acılı ya da acısız.', descEn: 'Hot or mild.' },
      { name: 'Kola', price: 90, desc: '', descEn: '' },
      { name: 'Fanta', price: 90, desc: '', descEn: '' },
      { name: 'Su', price: 30, desc: '', descEn: '' }
    ]
  }
];
