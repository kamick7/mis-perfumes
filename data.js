// nombre|marca|para|estaciones PVOI|momento DN|familias|salida|corazón|fondo|descripción|recuerda a|intensidad 1-5|frasco|color|tapón|fuente
// Fuente: URL = pirámide contrastada en la web; "ref" = pirámide de referencia; "pdf" = notas del catálogo; "no" = sin datos fiables.
const RAW = {
"Lattafa":`
Khamrah|Lattafa|Unisex|OI|N|Gourmand,Especiado,Avainillado|canela, nuez moscada, bergamota|dátil, praliné, nardo|vainilla, haba tonka, mirra, benjuí, madera ámbar|Canela, dátil y praliné, con fondo de vainilla y haba tonka.||5|facet|#a4501f|#c9a15a|https://www.fragrantica.com/p/75805
Teriaq Intense|Lattafa|Unisex|OI|N|Especiado,Ambarado,Frutal|bergamota, azafrán|licor de ciruela, canela|haba tonka, ámbar, benjuí|Azafrán, licor de ciruela y canela, con ámbar y haba tonka.||5|hombro|#a8842f|#b58a4a|https://www.lattafa-usa.com/products/teriaq-intense
Asad|Lattafa|Hombre|OI|N|Especiado,Ambarado,Cuero y tabaco|pimienta negra, piña, tabaco|café, pachulí, iris|vainilla, ámbar, benjuí, maderas secas|Pimienta negra, piña y tabaco, con café, vainilla y ámbar.||5|cuad|#2b2723|#b9975b|ref
Eclaire|Lattafa|Unisex|OI|DN|Gourmand,Avainillado|caramelo, leche, azúcar|miel, flores blancas|vainilla, praliné, almizcle|Caramelo, leche y miel, con vainilla y praliné.|Bianco Latte (Giardini di Toscana)|4|redondo|#dcb3a0|#f3e6d2|https://www.fragrantica.com/p/93628
Vintage Radio|Lattafa Pride|Unisex|PO|D|Amaderado,Aromático,Especiado|lavanda, salvia, bergamota|ciruela, palo santo, pimienta negra|sándalo, oud, madera ámbar|Lavanda, salvia y ciruela, con palo santo, sándalo y oud.|Paragon (Initio)|4|lingote|#8a4a2c|#c59b55|https://lyko.com/en/lattafa/lattafa-pride-vintage-radio-edp-u-100-ml
Art of Universe|Lattafa Pride|Unisex|PV|D|Cítrico,Frutal,Amaderado|mandarina, bergamota, menta, jengibre|pera, azahar|almizcle, ámbar, cedro|Mandarina, bergamota, pera, jengibre y menta, con base suave.|Blue Talisman (Ex Nihilo)|3|redondo|#2247a5|#cfd8e4|https://www.lattafa-usa.com/products/art-of-universe
Bade'e Al Oud Oud for Glory|Lattafa|Unisex|OI|N|Oud,Especiado,Amaderado|azafrán, nuez moscada, lavanda|oud, pachulí|oud, pachulí, almizcle|Azafrán, nuez moscada y lavanda, con oud y pachulí.|Oud for Greatness (Initio)|5|hombro|#1f1d22|#c4994a|ref
Fakhar Black|Lattafa|Hombre|PVO|D|Aromático,Amaderado,Frutal|manzana, jengibre, bergamota|lavanda, salvia, geranio|haba tonka, cedro, vetiver, madera ámbar|Manzana, jengibre y lavanda, con salvia, cedro y haba tonka.|Y (Yves Saint Laurent)|3|alto|#3a3d42|#8d97a3|https://www.fragrantica.com/p/70465
Qaed Al Fursan|Lattafa|Unisex|PVO|DN|Frutal,Amaderado,Ambarado|piña, azafrán|bálsamo de abeto, jazmín|cedro, ámbar, oud|Piña y azafrán, con maderas y ámbar.||3|cuad|#4b4030|#3a2a1c|https://www.fragrantica.com/p/67996`,
"French Avenue":`
Liquid Brun|French Avenue|Hombre|OI|N|Avainillado,Especiado,Gourmand|canela, azahar, cardamomo, bergamota|vainilla bourbon, elemí|praliné, almizcle, guayaco|Canela, azahar y cardamomo, con vainilla bourbon y praliné.|Althaïr (Parfums de Marly)|5|alto|#8b4a30|#2b1c15|ref
Liquid Brun Limited Edition (150 ml)|French Avenue|Unisex|OI|N|Avainillado,Ambarado,Aromático|cítricos, lavanda, cardamomo|azahar, guayaco, rosa|vainilla, haba tonka, ámbar, musgo de roble|Lavanda, cítricos y cardamomo, con vainilla, ámbar y musgo de roble.|Althaïr (Parfums de Marly)|5|alto|#6f2f1f|#c9a15a|https://www.scento.com/perfumes/liquid-brun-limited-edition-french-avenue.md
Vulcan Feu|French Avenue|Unisex|PV|DN|Frutal,Ambarado,Oud|mango, jengibre, limón, frutos rojos|cumarina, jazmín, cedro|almizcle, ámbar, oud|Mango, jengibre, limón y frutos rojos, con ámbar y oud.|God of Fire (Stéphane Humbert Lucas)|4|facet|#3fb3b5|#3a1512|https://www.notino.co.uk/french-avenue/vulcan-feu-eau-de-parfum-unisex/
Atlantis Extrait|French Avenue|Unisex|V|D|Acuático,Cítrico,Frutal|naranja, mandarina, limón|sandía, coco|cacao, madera ámbar, ámbar gris|Naranja, limón y mandarina, con sandía, coco y ámbar gris.|Wavechild (Room 1015)|3|redondo|#1f4f80|#d9eef0|https://www.notino.co.uk/french-avenue/atlantis-extrait-perfume-extract-unisex/
Aromatix Magnetiq|French Avenue|Unisex|PO|DN|Aromático,Floral,Amaderado|bergamota, lavanda, pimienta rosa|azahar, neroli, romero, iris|cedro, ámbar, vainilla, sándalo|Bergamota, lavanda y azahar, con cedro, ámbar y vainilla.|MYSLF (Yves Saint Laurent)|4|lingote|#3a9cc2|#d5dae0|https://arabicparfums.com/en/products/magnetiq-extrait-de-parfum-aromatix-french-avenue`,
"Rayhaan y Armaf":`
Crimson|Rayhaan|Unisex|OI|N|Especiado,Avainillado,Amaderado|canela, cardamomo, pimienta rosa|sándalo, pachulí, heliotropo, geranio|benjuí, vainilla, haba tonka|Canela, cardamomo y pimienta rosa, con sándalo, vainilla y benjuí.|Centaurus (Creed)|4|cuad|#9c2329|#d3b06c|https://zaoud.it/products/rayhaan-crimson-edp
Aquatica|Rayhaan|Unisex|PV|D|Cítrico,Acuático,Frutal|lima, leche de coco, bergamota, mandarina|caña de azúcar, hibisco, jazmín|ron, almizcle, haba tonka|Lima, leche de coco y mandarina, con ron y almizcle.|Virgin Island Water (Creed)|3|cuad|#45b8bf|#e4efe8|https://www.superdrug.com/fragrance/unisex-perfume/rayhaan-aquatica-100ml-edp/p/mp-00512569
Italia|Rayhaan|Hombre|OI|DN|Cuero y tabaco,Avainillado,Aromático|lavanda, bergamota, limón|miel, canela, cachemira, jazmín|tabaco, vainilla, haba tonka|Lavanda, limón, miel y canela, con tabaco y vainilla.|Naxos (Xerjoff)|4|cuad|#b9a98a|#23402f|https://www.superdrug.com/fragrance/fragrance-for-him/mens-aftershave/rayhaan-italia-100ml-edp/p/mp-00459863
Club de Nuit Precieux I|Armaf|Unisex|PO|DN|Frutal,Amaderado,Cuero y tabaco|piña, pera, caramelo, pimienta rosa, limón|anís, jazmín, musgo de roble|cuero, vainilla, cedro, ámbar, pachulí|Piña, pera y caramelo con pimienta, sobre musgo, cuero y vainilla.|Aventus Absolu (Creed)|5|hombro|#3b3b44|#c7ccd3|https://www.notino.co.uk/armaf/club-de-nuit-precieux-perfume-extract-unisex/p-16287377
SHK II|Armaf|Unisex|OI|N|Oud,Floral,Frutal|rosa, melocotón, bergamota, azafrán|oud, caramelo, jazmín, benjuí|cuero, vainilla, pachulí, almizcle|Rosa y melocotón, con oud, azafrán, caramelo y cuero.||5|facet|#3d2f56|#c8a25d|https://arabicparfums.com/en/collections/frasco-original/products/shk-ii-by-saoud-alkaabi-armaf-60ml
Odyssey Mandarin Sky Elixir|Armaf|Hombre|PO|DN|Cítrico,Gourmand,Avainillado|mandarina, naranja, pimienta negra, cardamomo, lavanda|haba tonka, caramelo, incienso, pachulí|vainilla, vetiver|Mandarina y naranja dulce, con caramelo y haba tonka.|Scandal Pour Homme Absolu (Jean Paul Gaultier)|4|alto|#e8811a|#2c2523|https://www.notino.co.uk/armaf/odyssey-mandarin-sky-elixir-eau-de-parfum-unisex/`,
"Otras casas árabes":`
Momento|Riiffs|Unisex|OI|N|Ambarado,Oud,Gourmand|azúcar, azafrán, mandarina|haba tonka, rosa, oud|caramelo, madera ámbar, cedro|Azúcar, azafrán y mandarina, con rosa, oud y haba tonka.|Arabians Tonka (Montale)|5|lingote|#4a3a44|#1f1a18|https://www.notino.co.uk/riiffs/momento-eau-de-parfum-unisex/
9 PM Night Out|Afnan|Unisex|OI|N|Gourmand,Frutal,Aromático|pitahaya, manzana, coñac, lavanda, bergamota|toffee, cardamomo, ante, cedro|haba tonka, pachulí, ambroxan|Pitahaya, manzana y coñac, con toffee, cardamomo y haba tonka.||5|cuad|#44444a|#17141d|https://www.notino.fr/afnan/9-pm-night-out-extrait-de-parfum-mixte/p-7122497/
Phantom My Hero|Emper|Hombre|OI|N|Gourmand,Especiado|almendra, heliotropo|chocolate negro, ron|caramelo, café, caña de azúcar, sándalo|Almendra, chocolate y ron, con café y caramelo.|Black Phantom (Kilian)|4|hombro|#5f5c4e|#a9adb3|https://fragplace.com/en/fragrances/98766/emper/phantom-my-hero
Jean Lowe Azure|Maison Alhambra|Unisex|V|D|Cítrico,Acuático|naranja, mandarina, bergamota|jengibre|ámbar gris|Naranja, mandarina y bergamota, con jengibre y ámbar gris.|Afternoon Swim (Louis Vuitton)|2|alto|#1f78d1|#e9eef2|https://www.fragrantica.com/p/100480
Jean Lowe Immortel|Maison Alhambra|Hombre|PV|D|Cítrico,Aromático,Ambarado|pomelo, jengibre, bergamota|notas acuáticas, salvia, romero, geranio|ámbar, ambroxan, ládano|Pomelo, jengibre y bergamota, con salvia, romero y ámbar.|L'Immensité (Louis Vuitton)|3|alto|#d29a2c|#c9d1da|https://www.fragrantica.com/p/83666
Bharara King|Bharara|Hombre|PVO|DN|Frutal,Cítrico,Avainillado|naranja, limón, bergamota|frutas dulces|vainilla, ámbar, almizcle|Naranja, limón y frutas dulces, con vainilla, ámbar y almizcle.|Erba Pura (Xerjoff)|4|cuad|#4a3433|#d0a748|https://www.fragrantica.com/p/74184
Amber Oud Gold Edition|Al Haramain|Unisex|PV|DN|Frutal,Ambarado,Avainillado|bergamota, notas verdes|melón, piña, ámbar|vainilla, almizcle, maderas|Melón, piña y bergamota, con ámbar, vainilla y almizcle.|Erba Pura (Xerjoff)|5|lingote|#b98548|#c08d2c|https://www.fragrantica.com/p/51816
Hawas Chrome|Rasasi|Unisex|PV|D|Frutal,Ambarado|melocotón, naranja, frutas amarillas|maracuyá, mango, agua|almizcle, ámbar, vainilla|Melocotón, naranja, maracuyá y mango, con ámbar y vainilla.|Erba Gold (Xerjoff)|4|hombro|#b9c2cc|#6d7884|https://www.scento.com/perfumes/hawas-chrome-rasasi
Ateeq|Nusuk|Hombre|OI|N|Cuero y tabaco,Especiado,Aromático|miel, canela, pomelo, lima|tabaco, lavanda, jazmín|haba tonka, cedro, vainilla, almizcle|Miel, canela y pomelo, con tabaco, lavanda y haba tonka.|Naxos (Xerjoff)|5|facet|#b8735c|#2a1b13|https://www.scento.com/perfumes/ateeq-nusuk
Wadi|Maison Asrar|Unisex|PV|DN|Avainillado,Frutal,Aromático|piña, coco|salvia, lavanda|haba tonka, vainilla, pachulí|Dulce y avainillado, con coco, fruta tropical, pachulí y ámbar.||3|redondo|#117d74|#5f4630|https://www.justmylook.com/products/maison-asrar-wadi-eau-de-parfum-100ml
Lush Cherry|Fragrance World|Unisex|OI|N|Frutal,Gourmand,Avainillado|cereza negra, licor de cereza, almendra amarga|guinda, rosa, ciruela, jazmín|vainilla, haba tonka, benjuí, canela, sándalo|Cereza, almendra y frutos secos, con vainilla y ámbar.|Lost Cherry (Tom Ford)|4|cuad|#8c0f24|#571019|https://fragindex.netlify.app/fragrance/fragrance-world-lush-cherry
Deseo Absoluto|Absoluto Parfum|Sin definir||||||||||hombro|#8f7f86|#c9bfc2|no`,
"Diseñador":`
Phantom|Rabanne|Hombre|PO|DN|Aromático,Avainillado,Cítrico|limón, lavanda|manzana, pachulí, humo|vainilla, vetiver|Limón y lavanda, con vainilla cremosa.||4|hombro|#b7bcc4|#7f868f|ref
Invictus|Rabanne|Hombre|PV|D|Acuático,Cítrico,Amaderado|pomelo, notas marinas, mandarina|laurel, jazmín|guayaco, ámbar gris, musgo de roble, pachulí|Pomelo y acorde marino, con laurel, madera y ámbar gris.||3|facet|#aebfca|#8b98a3|https://www.fragrantica.com/p/18471
1 Million Black|Rabanne|Hombre|OI|N|Avainillado,Frutal,Gourmand|piña asada, naranja sanguina, cardamomo|vainilla, coco, salvia|ébano, pachulí, haba tonka|Avainillado, dulce y afrutado, con coco y toque tropical.||5|lingote|#8a6d22|#3b3a40|https://www.harrods.com/en-gb/p/rabanne-1-million-black-eau-de-parfum-200ml-000000000000276982
Le Male Elixir|Jean Paul Gaultier|Hombre|OI|N|Avainillado,Aromático,Cuero y tabaco|lavanda, menta|vainilla, benjuí|miel, haba tonka, tabaco|Lavanda y menta, con vainilla, miel, haba tonka y tabaco.||5|hombro|#a5643a|#8a5d1f|https://www.fragrantica.com/p/81642
Le Beau Le Parfum|Jean Paul Gaultier|Hombre|PV|N|Frutal,Amaderado,Avainillado|piña, jengibre, iris, ciprés|coco, maderas|haba tonka, sándalo, ámbar|Piña, jengibre e iris, con coco, haba tonka y sándalo.||4|hombro|#0f6d72|#c6a35a|https://www.fragrantica.com/p/72158
MYSLF Le Parfum|Yves Saint Laurent|Hombre|OI|N|Floral,Avainillado,Amaderado|pimienta negra|azahar|vainilla, ámbar, maderas, pachulí|Pimienta negra y azahar, con vainilla y maderas.||4|lingote|#1d1c20|#0f0e11|https://www.fragrantica.com/p/94983
I Will|Giorgio Armani|Hombre|OI|DN|Avainillado,Aromático,Cuero y tabaco|bergamota, cardamomo|lavanda, hoja de violeta|vainilla, cuero, maderas|Vainilla y lavanda, con especias, madera y cuero.||4|cuad|#a97b42|#1c222b|https://www.armani.com/en/giorgio-armani/eau-de-parfum-i-will-100-ml-cod-LF704500-NLP-100ML/
Stronger With You Intensely|Emporio Armani|Hombre|OI|N|Gourmand,Avainillado,Especiado|pimienta rosa, enebro, violeta|toffee, canela, lavanda, salvia|vainilla, haba tonka, ámbar, ante|Toffee, canela y lavanda, con vainilla, haba tonka y ante.||5|cuad|#b84a12|#3b241a|https://www.fragrantica.com/p/52802
212 VIP (mujer)|Carolina Herrera|Mujer|OI|N|Gourmand,Floral,Frutal|ron, maracuyá|gardenia, almizcle|vainilla, haba tonka|Ron y maracuyá, con gardenia, vainilla y haba tonka.||4|alto|#c99a2a|#b88b36|https://www.fragrantica.com/p/10126
Gentleman Réserve Privée|Givenchy|Hombre|OI|N|Amaderado,Floral,Ambarado|bergamota|iris, castaña|whisky, maderas, ámbar|Iris, whisky y castaña, con maderas y ámbar.||4|cuad|#8c4426|#1b1919|https://www.fragrantica.com/p/71272
Sauvage Eau de Parfum|Dior|Hombre|PVOI|DN|Aromático,Cítrico,Ambarado|bergamota|pimienta, lavanda, anís, nuez moscada|ambroxan, vainilla|Bergamota, pimienta y lavanda, con vainilla y ambroxan.||4|redondo|#22354f|#10151d|https://www.fragrantica.com/p/48100
Eros Eau de Parfum|Versace|Hombre|PO|N|Aromático,Avainillado,Frutal|menta, manzana, limón, mandarina|geranio, salvia, ambroxan|vainilla, cedro, sándalo, pachulí|Menta, manzana y limón, con vainilla, cedro y ambroxan.||4|cuad|#138a94|#c6a24e|https://www.fragrantica.com/p/62762
Uomo Born in Roma Intense|Valentino|Hombre|OI|N|Avainillado,Aromático,Amaderado|vainilla|lavanda|vetiver|Vainilla y lavanda, con vetiver.||5|facet|#7a2340|#1a1b22|https://www.fragrantica.com/p/78740
Spicebomb Extreme|Viktor & Rolf|Hombre|OI|N|Especiado,Cuero y tabaco,Avainillado|pimienta negra, pimienta de Jamaica, pomelo|lavanda, azafrán, canela, comino|tabaco, vainilla, ládano|Pimienta negra y especias, con tabaco y vainilla.||5|facet|#6e4622|#27201e|https://www.fragrantica.com/p/30499
Boss Bottled Absolu|Hugo Boss|Hombre|OI|DN|Amaderado,Cuero y tabaco,Ambarado|cuero, incienso|pachulí, mirra|cedro, davana|Cálido y amaderado, con pachulí y mirra.||4|alto|#7d6130|#b69663|https://www.parfumo.com/Perfumes/Hugo_Boss/boss-bottled-absolu
The Most Wanted (EDP Intense)|Azzaro|Hombre|OI|N|Gourmand,Especiado,Amaderado|cardamomo|toffee|madera ámbar|Cardamomo y toffee, con ámbar y maderas.||5|redondo|#33353b|#2a2523|https://www.fragrantica.com/p/66826`,
"Nicho y especiales":`
Black Phantom|Kilian|Unisex|OI|N|Gourmand,Especiado|ron|chocolate negro, café, almendra, heliotropo|caramelo, caña de azúcar, sándalo, vainilla, haba tonka, vetiver|Ron, chocolate negro, café y caramelo, con almendra y sándalo.||4|lingote|#17151a|#33313a|https://www.fragrantica.com/p/43632
Erba Gold|Xerjoff|Unisex|PV|DN|Frutal,Cítrico,Ambarado|limón, bergamota, naranja, jengibre|melón, pera, manzana verde, canela, cardamomo|almizcle, ámbar, vainilla, maderas|Cítricos y fruta madura, con ámbar, vainilla y almizcle.||5|hombro|#d8a12a|#b98827|https://www.fragrantica.com/p/76683
Titanium|Gisada|Hombre|PO|DN|Especiado,Amaderado,Aromático|pimienta rosa, salvia, cardamomo, artemisa|lavanda, cedro, cuero, canela, sándalo|vainilla, haba tonka, iris, pachulí|Pimienta rosa, salvia y cardamomo, con lavanda, cedro y cuero.||3|cuad|#7e8892|#4b535c|https://fragplace.com/en/fragrances/70105/gisada/titanium`,
"Zara":`
Solar Bossa|Zara|Unisex|PV|DN|Frutal,Amaderado,Especiado|mango|whisky|maderas exóticas|Whisky y mango maduro, con maderas exóticas.||4|alto|#b38a2e|#5a3820|https://www.zara.com/es/en/solar-bossa-parfum-100-ml---3-04-oz-p20210913.html
Tonka Temptation|Zara|Hombre|OI|DN|Avainillado,Especiado,Ambarado|cardamomo|haba tonka, ámbar|vainilla, maderas cremosas|Haba tonka, vainilla y cardamomo, con ámbar y maderas cremosas.||3|cuad|#8f897b|#3b2a22|https://www.parfumo.com/Perfumes/Zara/tonka-temptation
(Shamanilla)|Zara|Hombre|OI|DN|Avainillado,Gourmand,Amaderado|agua de coco, bergamota, cardamomo|sándalo, flor de melocotón|vainilla, algodón de azúcar, copal|Vainilla atalcada y dulce, con especias, madera y caramelo.||3|alto|#a9b0b4|#b99c74|https://www.parfumo.com/Perfumes/Zara/shamanilla
Incense Ebony|Zara|Sin definir||||||||||alto|#59504e|#2a2524|no
Sunrise on the Red Sand Dunes|Zara|Hombre|PO|D|Cítrico,Ambarado,Floral|bergamota, jengibre, mandarina|azahar, grosella negra|ámbar|Bergamota, jengibre y mandarina, con ámbar, azahar y grosella negra.||3|cuad|#c7bd98|#e7c9ab|https://www.zara.com/ca/en/sunrise-on-the-red-sand-dunes-edp-100ml--3-38-fl--oz--p20220370.html`,
"Mercadona":`
My Soul Quartz|Mercadona|Sin definir|OI|DN|Oud,Especiado,Avainillado|cardamomo|oud|haba tonka|Cardamomo y oud, con haba tonka.||3|facet|#b98a94|#e2d0d3|pdf
My Soul Noite|Mercadona|Hombre|PO|N|Oud,Frutal,Floral|guayaba|rosa|oud|Guayaba y rosa, con madera de oud.|Oud Maracujá (Maison Crivelli)|3|facet|#3b2350|#17111f|pdf
My Soul Rubis|Mercadona|Mujer|OI|N|Frutal,Especiado|cereza negra|canela|pachulí|Cereza negra y canela, con pachulí.|Lost Cherry (Tom Ford)|3|facet|#b0122f|#6c0f1f|pdf
Borealia|Mercadona|Hombre||||||||||redondo|#4a7f8c|#cfdde0|no
Fuerza|Mercadona|Hombre|OI|DN|Aromático,Avainillado,Ambarado|cardamomo|lavanda|ámbar, vainilla|Lavanda y cardamomo, con ámbar y vainilla.|Le Male (Jean Paul Gaultier)|2|alto|#6f6671|#aab4c4|pdf
Gesto|Mercadona|Hombre|PO|D|Frutal,Especiado,Amaderado|notas afrutadas|especias|maderas|Afrutado y especiado, con maderas.|Boss Bottled (Hugo Boss)|2|alto|#9c8566|#c9ccd0|pdf`,
"Lidl, Saphir y New Brand":`
Acqua Fresh (G. Bellini)|Lidl|Hombre|V|D|Cítrico,Acuático|limón, lima|notas acuáticas||Fresco y acuático, con limón y lima.||2|alto|#6fc3d9|#dfe9ec|pdf
Boost|Lidl|Sin definir||||||||||cuad|#5d6d7a|#b4bdc5|no
Oud by Saphir|Saphir|Sin definir||||||||||lingote|#6b4a36|#b28c57|no
Gold|New Brand|Hombre|OI|N|Especiado,Cuero y tabaco,Ambarado|menta, naranja sanguina, pomelo|cilantro, canela, rosa|cuero, estoraque, pachulí, maderas|Mandarina, canela, cuero y ámbar, como el original.|1 Million (Rabanne)|3|lingote|#26343a|#b5841d|https://www.fragrantica.com/p/60973`,
"Equivalencias":`
VG 127 Eau de Parfum|VG|Hombre|OI|N|Floral,Amaderado,Aromático|lavanda|iris, pera|cedro, vetiver|Lavanda, iris y pera, con cedro y vetiver, como el original.|Dior Homme Intense|3|cuad|#6b4f66|#1f1c22|ref
VG 309 Eau de Parfum|VG|Unisex|OI|N|Gourmand,Especiado,Avainillado|coñac|canela, haba tonka, roble|praliné, vainilla, sándalo|Coñac, canela y praliné, con roble y vainilla, como el original.|Angels' Share (Kilian)|4|cuad|#a85c1f|#1f1c22|ref
Equivalencia de Angels' Share|Perfumarte|Unisex|OI|N|Gourmand,Especiado,Avainillado|coñac|canela, haba tonka, roble|praliné, vainilla, sándalo|Coñac, canela y praliné, con roble y vainilla, como el original.|Angels' Share (Kilian)|4|alto|#b86a24|#c5c9ce|ref
Equivalencia de Bianco Latte|Perfumarte|Unisex|OI|DN|Gourmand,Avainillado|caramelo|miel, cumarina|vainilla, almizcle|Caramelo, miel y vainilla, con almizcle, como el original.|Bianco Latte (Giardini di Toscana)|4|alto|#ead2ae|#c5c9ce|ref
Equivalencia de Invictus|Equivalenza|Hombre|PV|D|Acuático,Cítrico,Amaderado|pomelo, notas marinas|laurel, jazmín|guayaco, ámbar gris|Pomelo, notas marinas, madera y ámbar gris, como el original.|Invictus (Rabanne)|2|alto|#9fc0d0|#33383d|ref
Les Secrets Café|Equivalenza|Sin definir|OI|DN|Gourmand,Ambarado,Avainillado|café|ámbar|almizcle, vainilla|Café, con ámbar, almizcle y vainilla.||3|redondo|#4d2f22|#d6b98f|pdf
Les Secrets Marshmallow Temptation|Equivalenza|Sin definir||||||||||redondo|#efc4cd|#f6e6e4|no`
};
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const lista = s => s ? s.split(',').map(x=>x.trim()).filter(Boolean) : [];
const PERFUMES = Object.entries(RAW).flatMap(([grupo,t]) => t.trim().split('\n').map(l => {
  const f = l.split('|'), src = f[f.length-1], pend = src==='no';
  // Las fichas pendientes solo llevan nombre, marca, para, frasco, colores y fuente.
  const [forma,color,tapon] = f.slice(-4,-1);
  return {id:slug(f[0]),n:f[0],m:f[1],para:f[2],grupo,est:pend?'':f[3],mom:pend?'':f[4],fam:pend?[]:lista(f[5]),
    sal:pend?[]:lista(f[6]),cor:pend?[]:lista(f[7]),fon:pend?[]:lista(f[8]),
    d:pend?'Todavía no hay datos fiables de sus notas. Escribe las tuyas abajo.':f[9],rec:pend?'':f[10],int:pend?3:+f[11],forma,color,tapon,src,pend};
}));
{ const b=PERFUMES.find(p=>p.id==='borealia'); b.d='Hay dos versiones, My Soul y Shine. Mira la caja y apunta abajo cuál es la tuya.'; }

// Mezclas elegidas a mano: base|encima|por qué
const MEZCLAS = `
khamrah|art-of-universe|La mandarina y el jengibre levantan el dátil y la canela, y le quitan peso.
liquid-brun|odyssey-mandarin-sky-elixir|Naranja sobre vainilla y praliné. El azahar de la base une las dos.
bade-e-al-oud-oud-for-glory|shk-ii|Rosa y melocotón sobre oud y azafrán. Muy potente: una pulverización de cada.
black-phantom|lush-cherry|Chocolate negro y ron con cereza, como un bombón de licor.
phantom-my-hero|les-secrets-cafe|Refuerza el café y suaviza el alcohol del ron.
eclaire|solar-bossa|Mango maduro con leche y caramelo.
equivalencia-de-bianco-latte|my-soul-rubis|Cereza y canela sobre vainilla láctea.
tonka-temptation|sauvage-eau-de-parfum|La bergamota y la pimienta dan aire a la haba tonka. Buena para ir a la oficina en invierno.
uomo-born-in-roma-intense|fuerza|Lavanda con lavanda: la vainilla queda más limpia y dura más.
le-male-elixir|italia|Miel, tabaco y lavanda en los dos. Una mezcla redonda para mucho frío.
le-beau-le-parfum|aquatica|Coco, piña y lima. Verano de noche junto al mar.
amber-oud-gold-edition|jean-lowe-azure|La naranja y el jengibre refrescan el melón y la vainilla.
erba-gold|jean-lowe-immortel|Pomelo y romero secan la fruta madura de la base.
wadi|atlantis-extrait|Coco con sandía y cítricos, dulce sin empalagar.
boss-bottled-absolu|vg-127-eau-de-parfum|Iris elegante sobre incienso y cuero.
titanium|fakhar-black|Salvia, lavanda y cedro en común. Limpia y fácil para entretiempo.
spicebomb-extreme|les-secrets-cafe|Tabaco, vainilla y café.
qaed-al-fursan|equivalencia-de-invictus|Piña y cedro con pomelo marino, para un día templado.
myslf-le-parfum|aromatix-magnetiq|Azahar en los dos, con la bergamota abriendo.
vulcan-feu|hawas-chrome|Mango con mango y maracuyá. Tropical y con mucha estela.
`.trim().split('\n').map(l=>{const [a,b,t]=l.split('|');return{a,b,t}});

// Fotos reales de catálogo (Fragrantica, Mercadona, Equivalenza, Perfumarte, Saphir, Deseo Absoluto) y los dos colores que mandan en cada frasco
window.FOTOS={};window.TINTAS={};`1-million-black 1-million-black #f2ce55 #967e2f
212-vip-mujer 212-vip-mujer #f2c866 #967a3a
9-pm-night-out 9-pm-night-out #b7bfcc #70767e
amber-oud-gold-edition amber-oud-gold-edition #f2b166 #966b3a
aquatica aquatica #62e9f2 #cfd6de
aromatix-magnetiq aromatix-magnetiq #6aecf2 #3d9296
art-of-universe art-of-universe #2458cf #ad251f
asad asad #f2cd6a #967d3d
ateeq ateeq #b86950 #723e2e
atlantis-extrait atlantis-extrait #1a64ad #cfd6de
bade-e-al-oud-oud-for-glory bade-e-al-oud-oud-for-glory #f2ea6a #96903d
bharara-king bharara-king #e47c64 #8d493a
black-phantom black-phantom #f2bf6a #96743d
borealia borealia #56caf2 #cfd6de 0.700
boss-bottled-absolu boss-bottled-absolu #f2d06a #967f3d
club-de-nuit-precieux-i club-de-nuit-precieux-i #b7bfcc #70767e
crimson crimson #ea3738 #911c1d
deseo-absoluto deseo-absoluto #c81011 #7c0404
eclaire eclaire #f2b6a0 #c9954a
erba-gold erba-gold #f2bc13 #967204
eros-eau-de-parfum eros-eau-de-parfum #12ace1 #04688b
fakhar-black fakhar-black #b7bfcc #70767e
fuerza fuerza #b7bfcc #70767e 0.473
gentleman-reserve-privee gentleman-reserve-privee #d85111 #852e04
gesto gesto #e98f66 #cfd6de 0.763
gold gold #dcbd60 #1f6a5c
hawas-chrome hawas-chrome #b7bfcc #70767e
i-will i-will #f2b76a #966f3d
invictus invictus #b7bfcc #70767e
italia italia #f2c76a #967a3d
jean-lowe-azure jean-lowe-azure #1394f2 #045896
jean-lowe-immortel jean-lowe-immortel #f2c75f #967a36
khamrah khamrah #f28813 #cfd6de
le-beau-le-parfum le-beau-le-parfum #0da8ad #d9ad5c
le-male-elixir le-male-elixir #f2ab6a #96673d
les-secrets-cafe les-secrets-cafe #f2c46a #96783d
les-secrets-marshmallow-temptation les-secrets-marshmallow-temptation #f2c66a #96793d
liquid-brun liquid-brun #ca7151 #7d432e
liquid-brun-limited-edition-150-ml liquid-brun-limited-edition-150-ml #ad3c27 #f2be6a
lush-cherry lush-cherry #ad2c55 #cfd6de
momento momento #e2a878 #6a5490
my-soul-noite my-soul-noite #f25615 #cfd6de 0.698
my-soul-quartz my-soul-quartz #5b92d0 #cfd6de 0.714
my-soul-rubis my-soul-rubis #ad0d17 #f2bf6a 0.698
myslf-le-parfum myslf-le-parfum #b7bfcc #70767e
odyssey-mandarin-sky-elixir odyssey-mandarin-sky-elixir #f28c13 #1266e9
oud-by-saphir oud-by-saphir #f2bf6a #cfd6de
equivalencia-de-angels-share perfumarte #b7b9cc #70727e
equivalencia-de-bianco-latte perfumarte #b7b9cc #70727e
phantom phantom #b7bbcc #70737e
phantom-my-hero phantom-my-hero #f2d96a #96853d
qaed-al-fursan qaed-al-fursan #d5aa5d #846835
sauvage-eau-de-parfum sauvage-eau-de-parfum #2f6cc4 #d99a6a
shamanilla shamanilla #ccc7b7 #7e7b70
shk-ii shk-ii #7a57c2 #f2db6a
solar-bossa solar-bossa #eeb633 #cfd6de
spicebomb-extreme spicebomb-extreme #f2b059 #966b32
stronger-with-you-intensely stronger-with-you-intensely #f26013 #cfd6de
sunrise-on-the-red-sand-dunes sunrise-on-the-red-sand-dunes #ccc7b7 #7e7b70
teriaq-intense teriaq-intense #f2c763 #967a38
the-most-wanted-edp-intense the-most-wanted-edp-intense #b7c5cc #70797e
titanium titanium #b7bfcc #70767e
tonka-temptation tonka-temptation #e8c866 #8f7b3b
uomo-born-in-roma-intense uomo-born-in-roma-intense #ad2c3e #6b1722
vintage-radio vintage-radio #e09162 #cfd6de
vulcan-feu vulcan-feu #6ae4f2 #f2c16a
wadi wadi #0dada8 #f2bb6a`.split('\n').forEach(l=>{const [i,f,a,b,c]=l.split(' ');FOTOS[i]={f:`fotos/${f}.webp`,...(c?{c:`fotos/${i}-caja.webp`,r:+c}:{})};TINTAS[i]=[a,b];const p=PERFUMES.find(p=>p.id===i);if(p)p.color=a});
