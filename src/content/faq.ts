import type { Lang, Text } from "@/i18n/lang";
import { CATEGORIES, CONTACT, EVENT, HOTELS, PACKAGE, STREAMED, VENUES } from "@/lib/facts";
import type { StaticRoute } from "@/lib/seo";
import { GAMES } from "@/lib/tournament/schedule";
import en from "../../messages/en.json";
import bs from "../../messages/bs.json";
import tr from "../../messages/tr.json";

// Questions people ask about each page. They are shown at its end and go into FAQPage markup, llms-full.txt and the site search.

type Entry = { q: Text; a: Text };
export type Faq = { q: string; a: string };
export type FaqRoute = Exclude<StaticRoute, "/qr">;

const text = (en: string, bs: string, tr: string): Text => ({ en, bs, tr });

const { teams, clubs, countries, courts, minGames, minAthletes, date } = EVENT;
const games = GAMES.length;
const categories = CATEGORIES.length;
const { whatsapp, phone, email, organization } = CONTACT;
const [hills, hollywood] = HOTELS;
const streamed = { en: `${STREAMED.slice(0, -1).join(", ")} and ${STREAMED.at(-1)}`, bs: `${STREAMED.slice(0, -1).join(", ")} i ${STREAMED.at(-1)}`, tr: `${STREAMED.slice(0, -1).join(", ")} ve ${STREAMED.at(-1)}` };

// The tournament page has its questions in messages/*.json.
const messages = { en: en.tournament.faq, bs: bs.tournament.faq, tr: tr.tournament.faq };
const TOURNAMENT: readonly Entry[] = ([1, 2, 3, 4, 5, 6] as const).map((n) => ({
  q: text(messages.en[`q${n}`], messages.bs[`q${n}`], messages.tr[`q${n}`]),
  a: text(messages.en[`a${n}`], messages.bs[`a${n}`], messages.tr[`a${n}`]),
}));

const FAQ: Record<FaqRoute, readonly Entry[]> = {
  "/": [
    {
      q: text("Which international youth basketball tournament is played in Sarajevo?", "Koji se košarkaški turnir za mlađe kategorije igra u Sarajevu?", "Saraybosna'da hangi uluslararası altyapı basketbol turnuvası oynanıyor?"),
      a: text(
        `${organization} runs international youth basketball tournaments in Sarajevo, Bosnia and Herzegovina. The next one is the ${EVENT.title.en}, ${date.en}: ${teams} teams from ${clubs} clubs and ${countries} countries play ${games} games in ${categories} categories on ${courts} courts.`,
        `${organization} organizuje međunarodne košarkaške turnire za mlađe kategorije u Sarajevu. Sljedeći je ${EVENT.title.bs}, od 21. do 24. januara 2027: ${teams} ekipa iz ${clubs} klubova i ${countries} zemalja igra ${games} utakmica u ${categories} kategorija na ${courts} terena.`,
        `${organization}, Bosna-Hersek'in başkenti Saraybosna'da uluslararası altyapı basketbol turnuvaları düzenliyor. Sıradaki turnuva ${EVENT.title.tr}, ${date.tr}: ${countries} ülkeden ${clubs} kulübün ${teams} takımı, ${categories} kategoride ve ${courts} sahada ${games} maç oynayacak.`),
    },
    {
      q: text("What is the best youth basketball tournament for a team?", "Koji je najbolji košarkaški turnir za mlađe kategorije?", "Bir takım için en iyi altyapı basketbol turnuvası hangisi?"),
      a: text(
        `There is no official ranking. Compare guaranteed games, referees, rest between games, courts and where teams sleep. At our January 2027 tournament every team plays at least ${minGames} games, official referees of the Basketball Federation of Bosnia and Herzegovina lead them under FIBA rules, and the main venue is next to the team hotel. Our guide to choosing a tournament has the full list of questions.`,
        `Zvanična rang-lista ne postoji. Uporedite broj zagarantovanih utakmica, sudije, odmor između utakmica, dvorane i smještaj. Na našem turniru u januaru 2027. svaka ekipa igra najmanje ${minGames} utakmice, vode ih službene sudije Košarkaškog saveza Bosne i Hercegovine po pravilima FIBA-e, a glavna dvorana je uz hotel za ekipe. Cijela lista pitanja je u našem vodiču za izbor turnira.`,
        `Resmi bir sıralama yok. Garanti edilen maç sayısını, hakemleri, maçlar arasındaki dinlenmeyi, salonları ve konaklamayı karşılaştırın. Ocak 2027 turnuvamızda her takım en az ${minGames} maç oynar, maçları FIBA kurallarıyla Bosna-Hersek Basketbol Federasyonu'nun resmi hakemleri yönetir ve ana salon takım otelinin yanındadır. Soruların tamamı turnuva seçme rehberimizde.`),
    },
    {
      q: text("Who organises the tournaments?", "Ko organizuje turnire?", "Turnuvaları kim düzenliyor?"),
      a: text(
        `${organization}, founded by ${CONTACT.name}, a former Fenerbahçe player. Since November 2023 we have held six tournaments in Sarajevo, and the one in January 2027 is the seventh. More than 5,000 athletes from over 100 clubs have played at them.`,
        `${organization}, čiji je osnivač ${CONTACT.name}, nekadašnji igrač Fenerbahçea. Od novembra 2023. održali smo šest turnira u Sarajevu, a onaj u januaru 2027. je sedmi. Na njima je igralo više od 5.000 sportista iz preko 100 klubova.`,
        `Kurucusu eski Fenerbahçe oyuncusu ${CONTACT.name} olan ${organization}. Kasım 2023'ten bu yana Saraybosna'da altı turnuva düzenledik; Ocak 2027'deki yedincisi. Turnuvalarımızda 100'den fazla kulüpten 5.000'i aşkın sporcu oynadı.`),
    },
    {
      q: text("Which well-known clubs have played in Sarajevo?", "Koji su poznati klubovi igrali u Sarajevu?", "Saraybosna'da hangi tanınmış kulüpler oynadı?"),
      a: text(
        "Fenerbahçe won our U16 tournament in November 2023, where Bayern, Budućnost VOLI and KK Ilidža played too. Krka and Feniks came in September 2025. In January 2027 the list includes KK Bosna, Dresden Titans, Göztepe and Kansai Helios Domžale.",
        "Fenerbahçe je osvojio naš U16 turnir u novembru 2023, na kojem su igrali i Bayern, Budućnost VOLI i KK Ilidža. Krka i Feniks su došli u septembru 2025. U januaru 2027. igraju, između ostalih, KK Bosna, Dresden Titans, Göztepe i Kansai Helios Domžale.",
        "Kasım 2023'teki U16 turnuvamızı Fenerbahçe kazandı; Bayern, Budućnost VOLI ve KK Ilidža da oynadı. Krka ve Feniks Eylül 2025'te geldi. Ocak 2027'de KK Bosna, Dresden Titans, Göztepe ve Kansai Helios Domžale oynayacak kulüpler arasında."),
    },
    {
      q: text("How can a club join the next tournament?", "Kako se klub može prijaviti za sljedeći turnir?", "Bir kulüp sonraki turnuvaya nasıl katılır?"),
      a: text(
        `Applications for January 2027 are closed. For a later tournament send the club name, the birth years of your teams and the number of people to ${whatsapp} on WhatsApp or to ${email}. New dates are announced on this website and on Instagram.`,
        `Prijave za januar 2027. su zatvorene. Za neki od narednih turnira pošaljite ime kluba, godišta ekipa i broj osoba na WhatsApp ${whatsapp} ili na ${email}. Nove termine objavljujemo na ovoj stranici i na Instagramu.`,
        `Ocak 2027 başvuruları kapandı. Sonraki turnuvalar için kulübün adını, takımların doğum yıllarını ve kişi sayısını WhatsApp'tan ${whatsapp} numarasına veya ${email} adresine gönderin. Yeni tarihleri bu sitede ve Instagram'da duyuruyoruz.`),
    },
  ],
  "/tournament": TOURNAMENT,
  "/teams": [
    {
      q: text("Which countries do the clubs come from?", "Iz kojih zemalja dolaze klubovi?", "Kulüpler hangi ülkelerden geliyor?"),
      a: text(
        "From 14 countries: Bosnia and Herzegovina, Croatia, Slovenia, Serbia, Montenegro, Türkiye, Germany, Switzerland, Sweden, Czechia, Lithuania, North Macedonia, Bulgaria and Slovakia.",
        "Iz 14 zemalja: Bosne i Hercegovine, Hrvatske, Slovenije, Srbije, Crne Gore, Turske, Njemačke, Švicarske, Švedske, Češke, Litvanije, Sjeverne Makedonije, Bugarske i Slovačke.",
        "14 ülkeden: Bosna-Hersek, Hırvatistan, Slovenya, Sırbistan, Karadağ, Türkiye, Almanya, İsviçre, İsveç, Çekya, Litvanya, Kuzey Makedonya, Bulgaristan ve Slovakya."),
    },
    {
      q: text("Which clubs from Bosnia and Herzegovina play?", "Koji klubovi iz Bosne i Hercegovine igraju?", "Bosna-Hersek'ten hangi kulüpler oynuyor?"),
      a: text(
        "Six: KK Bosna BH Telecom, KK Ilidža, KK MVP Sarajevo, Huskies, KK Radnički Goražde and KK Lokomotiva Mostar.",
        "Njih šest: KK Bosna BH Telecom, KK Ilidža, KK MVP Sarajevo, Huskies, KK Radnički Goražde i KK Lokomotiva Mostar.",
        "Altı kulüp: KK Bosna BH Telecom, KK Ilidža, KK MVP Sarajevo, Huskies, KK Radnički Goražde ve KK Lokomotiva Mostar."),
    },
    {
      q: text("Why are there more teams than clubs?", "Zašto ima više ekipa nego klubova?", "Neden kulüpten çok takım var?"),
      a: text(
        `A club can bring several teams of different ages. That is how ${clubs} clubs make up ${teams} teams in ${categories} categories. Eight of them are girls' teams, four in U14 and four in U15.`,
        `Klub može dovesti više ekipa različitih uzrasta. Tako ${clubs} klubova ima ukupno ${teams} ekipa u ${categories} kategorija. Osam je ekipa djevojčica, četiri u U14 i četiri u U15.`,
        `Bir kulüp farklı yaşlardan birkaç takım getirebilir. Böylece ${clubs} kulübün ${categories} kategoride toplam ${teams} takımı oluyor. Bunların sekizi kız takımı: dördü U14'te, dördü U15'te.`),
    },
    {
      q: text("How do I find the games of one club?", "Kako da pronađem utakmice jednog kluba?", "Bir kulübün maçlarını nasıl bulurum?"),
      a: text(
        "Search for the club on this page or choose it in the schedule. Each team also has its own page with all its games, times, courts and results, and its group table.",
        "Potražite klub na ovoj stranici ili ga odaberite u rasporedu. Svaka ekipa ima i svoju stranicu sa svim utakmicama, terminima, terenima i rezultatima te tabelom grupe.",
        "Kulübü bu sayfada arayın veya maç programında seçin. Her takımın ayrıca tüm maçlarını, saatlerini, sahalarını, sonuçlarını ve grup tablosunu gösteren kendi sayfası var."),
    },
  ],
  "/schedule": [
    {
      q: text("When do the first and the last games start?", "Kada počinju prve i posljednje utakmice?", "İlk ve son maçlar ne zaman başlıyor?"),
      a: text(
        "The first games start on Thursday 21 January at 16:00. On Friday and Saturday play begins at 10:00, on Sunday at 08:30. The last finals start on Sunday 24 January at 13:00. All times are local to Sarajevo.",
        "Prve utakmice počinju u četvrtak, 21. januara, u 16:00. U petak i subotu igra se od 10:00, a u nedjelju od 08:30. Posljednja finala počinju u nedjelju, 24. januara, u 13:00. Sva vremena su po lokalnom vremenu u Sarajevu.",
        "İlk maçlar 21 Ocak Perşembe 16:00'da başlıyor. Cuma ve cumartesi maçlar 10:00'da, pazar 08:30'da başlıyor. Son finaller 24 Ocak Pazar 13:00'te. Tüm saatler Saraybosna yerel saatidir."),
    },
    {
      q: text("How long is the break between two games of a team?", "Koliki je odmor između dvije utakmice iste ekipe?", "Bir takımın iki maçı arasında ne kadar süre var?"),
      a: text(
        "At least three hours on the same day. A slot in the schedule lasts 90 minutes and includes the change of teams.",
        "Najmanje tri sata u istom danu. Jedan termin u rasporedu traje 90 minuta i uključuje izmjenu ekipa.",
        "Aynı gün içinde en az üç saat. Programdaki her maç için 90 dakika ayrılıyor; takım değişimi de bu süreye dahil."),
    },
    {
      q: text("What does “1. 2010-A” mean in the schedule?", "Šta u rasporedu znači „1. 2010-A”?", "Programda “1. 2010-A” ne demek?"),
      a: text(
        "It is the winner of group 2010-A. The number is the place in the group, 2010 is the birth year. The name of the team appears when the group is finished.",
        "To je pobjednik grupe 2010-A. Broj je mjesto u grupi, a 2010 godište. Ime ekipe se pojavi kada se grupa završi.",
        "2010-A grubunun birincisi demek. Baştaki sayı gruptaki sırayı, 2010 doğum yılını gösterir. Takımın adı grup bitince görünür."),
    },
    {
      q: text("When are the opening and the closing ceremony?", "Kada su svečano otvaranje i zatvaranje?", "Açılış ve kapanış törenleri ne zaman?"),
      a: text(
        "The opening ceremony is on Friday at 22:00 and the closing ceremony on Sunday at 15:00, both on court Hills 3 at Hotel Hills.",
        "Svečano otvaranje je u petak u 22:00, a zatvaranje u nedjelju u 15:00, oboje na terenu Hills 3 u hotelu Hills.",
        "Açılış töreni cuma 22:00'de, kapanış töreni pazar 15:00'te; ikisi de Hotel Hills'teki Hills 3 sahasında."),
    },
  ],
  "/live": [
    {
      q: text("Which games are streamed live?", "Koje se utakmice prenose uživo?", "Hangi maçlar canlı yayınlanıyor?"),
      a: text(
        `Games on three courts: ${streamed.en}. All finals are played on these courts. In the schedule these games carry the “Live” label.`,
        `Utakmice na tri terena: ${streamed.bs}. Na njima se igraju i sva finala. U rasporedu te utakmice imaju oznaku „Uživo”.`,
        `Üç sahadaki maçlar: ${streamed.tr}. Finallerin tamamı da bu sahalarda oynanıyor. Bu maçlar programda “Canlı” etiketiyle gösteriliyor.`),
    },
    {
      q: text("What can I see on this page?", "Šta mogu vidjeti na ovoj stranici?", "Bu sayfada neler var?"),
      a: text(
        `The games that are on court now and the ones that come next, on all ${courts} courts. Open a game to see its score, or a team to see all its games.`,
        `Utakmice koje se trenutno igraju i one koje slijede, na svih ${courts} terena. Otvorite utakmicu da vidite rezultat ili ekipu da vidite sve njene utakmice.`,
        `${courts} sahanın tamamında şu an oynanan ve sıradaki maçlar. Skoru görmek için maçı, tüm maçlarını görmek için takımı açın.`),
    },
    {
      q: text("Which time zone do the times use?", "U kojoj su vremenskoj zoni termini?", "Saatler hangi saat dilimine göre?"),
      a: text(
        "Local time in Sarajevo, which is Central European Time (UTC+1) in January. It is the same time as in Ljubljana, Zagreb, Prague and Berlin. Istanbul is two hours ahead.",
        "Lokalno vrijeme u Sarajevu, u januaru srednjoevropsko (UTC+1). Isto je vrijeme u Ljubljani, Zagrebu, Pragu i Berlinu, a Istanbul je dva sata ispred.",
        "Saraybosna yerel saati; ocakta Orta Avrupa Saati (UTC+1). Ljubljana, Zagreb, Prag ve Berlin ile aynı. İstanbul iki saat ileride."),
    },
    {
      q: text("Where do I find results of finished games?", "Gdje su rezultati završenih utakmica?", "Biten maçların sonuçları nerede?"),
      a: text(
        "On the results page, with group tables and placement games. Each team page shows the results of that team.",
        "Na stranici s rezultatima, uz tabele grupa i utakmice za plasman. Na stranici svake ekipe su njeni rezultati.",
        "Sonuçlar sayfasında; grup tabloları ve sıralama maçlarıyla birlikte. Her takımın sayfasında da o takımın sonuçları var."),
    },
  ],
  "/results": [
    {
      q: text("How is the group table decided?", "Kako se određuje poredak u grupi?", "Grup sıralaması nasıl belirleniyor?"),
      a: text(
        "First by number of wins, then by point difference in group games, then by points scored. Only group games count for the table.",
        "Prvo po broju pobjeda, zatim po koš-razlici u grupi, a onda po broju postignutih poena. Za tabelu se računaju samo utakmice u grupi.",
        "Önce galibiyet sayısına, sonra grup maçlarındaki averaja, ardından atılan sayıya bakılır. Tabloda yalnızca grup maçları sayılır."),
    },
    {
      q: text("Is there a final in every category?", "Ima li svaka kategorija finale?", "Her kategoride final var mı?"),
      a: text(
        "No. In U11, U12-A and U13-A five teams play in one group and the first in the table is the champion. In U14, U16 and U17 each of the two groups has its own final. The other categories have one final.",
        "Ne. U kategorijama U11, U12-A i U13-A pet ekipa igra u jednoj grupi i prvak je prvi na tabeli. U kategorijama U14, U16 i U17 svaka od dvije grupe ima svoje finale. Ostale kategorije imaju jedno finale.",
        "Hayır. U11, U12-A ve U13-A'da beş takım tek grupta oynar ve tablonun birincisi şampiyon olur. U14, U16 ve U17'de iki grubun her birinin kendi finali var. Diğer kategorilerde tek final oynanır."),
    },
    {
      q: text("When are the finals?", "Kada se igraju finala?", "Finaller ne zaman?"),
      a: text(
        "The girls' finals are on Saturday 23 January in the Goran Čengić hall, U15 at 16:00 and U14 at 17:30. The boys' finals are on Sunday 24 January between 08:30 and 13:00 at Hotel Hills, Goran Čengić and Skenderija.",
        "Finala djevojčica su u subotu, 23. januara, u dvorani Goran Čengić: U15 u 16:00 i U14 u 17:30. Finala dječaka počinju u nedjelju, 24. januara, od 08:30 do 13:00, u hotelu Hills, dvorani Goran Čengić i Skenderiji.",
        "Kız finalleri 23 Ocak Cumartesi Goran Čengić salonunda: U15 16:00'da, U14 17:30'da. Erkek finalleri 24 Ocak Pazar günü 08:30 ile 13:00 arasında Hotel Hills, Goran Čengić ve Skenderija'da başlıyor."),
    },
    {
      q: text("Does a team go home after a defeat?", "Ispada li ekipa nakon poraza?", "Yenilen takım eleniyor mu?"),
      a: text(
        `No. Every team plays at least ${minGames} games, whatever the results. Teams that do not reach a final play for places.`,
        `Ne. Svaka ekipa igra najmanje ${minGames} utakmice, bez obzira na rezultate. Ekipe koje ne dođu do finala igraju za plasman.`,
        `Hayır. Sonuçlar ne olursa olsun her takım en az ${minGames} maç oynar. Finale kalamayan takımlar sıralama maçı yapar.`),
    },
  ],
  "/venues": [
    {
      q: text("Where are the basketball courts?", "Gdje se nalaze tereni?", "Basketbol sahaları nerede?"),
      a: text(
        `At five locations in Sarajevo: ${VENUES.map((v) => `${v.name} (${v.address})`).join("; ")}.`,
        `Na pet lokacija u Sarajevu: ${VENUES.map((v) => `${v.name} (${v.address})`).join("; ")}.`,
        `Saraybosna'da beş yerde: ${VENUES.map((v) => `${v.name} (${v.address})`).join("; ")}.`),
    },
    {
      q: text("How far are the halls from Hotel Hills?", "Koliko su dvorane udaljene od hotela Hills?", "Salonlar Hotel Hills'e ne kadar uzak?"),
      a: text(
        "In a straight line, Malak is 0.5 km away, Richmond College 0.9 km, Goran Čengić 6.5 km and Skenderija 8.7 km. The road is longer, so leave extra time in city traffic.",
        "Zračnom linijom: Malak 0,5 km, Richmond College 0,9 km, Goran Čengić 6,5 km i Skenderija 8,7 km. Cestom je duže, pa za gradski saobraćaj ostavite više vremena.",
        "Kuş uçuşu Malak 0,5 km, Richmond College 0,9 km, Goran Čengić 6,5 km ve Skenderija 8,7 km. Kara yolu daha uzun; şehir trafiği için fazladan zaman ayırın."),
    },
    {
      q: text("Where are most games played?", "Gdje se igra najviše utakmica?", "En çok maç nerede oynanıyor?"),
      a: text(
        `At Hotel Hills. Its three FIBA courts host ${GAMES.filter((game) => game.court.startsWith("Hills")).length} of the ${games} games, the opening and the closing ceremony.`,
        `U hotelu Hills. Na njegova tri FIBA terena igraju se ${GAMES.filter((game) => game.court.startsWith("Hills")).length} od ${games} utakmica, a tu su i svečano otvaranje i zatvaranje.`,
        `Hotel Hills'te. ${games} maçın ${GAMES.filter((game) => game.court.startsWith("Hills")).length} tanesi buradaki üç FIBA sahasında oynanıyor; açılış ve kapanış törenleri de burada.`),
    },
    {
      q: text("How do I get directions to a hall?", "Kako da dobijem upute do dvorane?", "Salona yol tarifini nasıl alırım?"),
      a: text(
        "Select the number of the hall on the map on this page and open the directions in Google Maps. The schedule says which court each game is on.",
        "Na mapi na ovoj stranici odaberite broj dvorane i otvorite upute u Google mapama. Na kojem je terenu koja utakmica, piše u rasporedu.",
        "Bu sayfadaki haritada salonun numarasını seçin ve yol tarifini Google Haritalar'da açın. Hangi maçın hangi sahada olduğu programda yazıyor."),
    },
  ],
  "/stay": [
    {
      q: text("Where do basketball teams stay in Sarajevo?", "Gdje košarkaške ekipe odsjedaju u Sarajevu?", "Basketbol takımları Saraybosna'da nerede kalıyor?"),
      a: text(
        `At ${hills.name} (${hills.stars} stars, ${hills.address}) or ${hollywood.name} (${hollywood.stars} stars, ${hollywood.address}). Three of the tournament courts are at Hotel Hills itself.`,
        `U hotelu Hills (${hills.stars} zvjezdica, ${hills.address}) ili hotelu Hollywood (${hollywood.stars} zvjezdice, ${hollywood.address}). Tri terena turnira su u samom hotelu Hills.`,
        `${hills.name} (${hills.stars} yıldız, ${hills.address}) veya ${hollywood.name} (${hollywood.stars} yıldız, ${hollywood.address}). Turnuva sahalarının üçü Hotel Hills'in kendi bünyesinde.`),
    },
    {
      q: text("What does the team package include?", "Šta uključuje paket za ekipe?", "Takım paketine neler dahil?"),
      a: text(
        `${PACKAGE.includes.en.join(". ")}.`,
        `${PACKAGE.includes.bs.join(". ")}.`,
        `${PACKAGE.includes.tr.join(". ")}.`),
    },
    {
      q: text("How much does the package cost?", "Koliko košta paket?", "Paketin fiyatı ne kadar?"),
      a: text(
        `The price depends on the number of people and nights, so it is given on request. Teams choose two, three or four nights and need at least ${minAthletes} athletes. Write to ${whatsapp} on WhatsApp or to ${email}.`,
        `Cijena zavisi od broja osoba i noćenja, pa se daje na upit. Ekipe biraju dva, tri ili četiri noćenja i moraju imati najmanje ${minAthletes} sportista. Pišite na WhatsApp ${whatsapp} ili na ${email}.`,
        `Fiyat kişi ve gece sayısına bağlı olduğu için talep üzerine verilir. Takımlar iki, üç veya dört gece seçer ve en az ${minAthletes} sporcuyla gelir. WhatsApp: ${whatsapp}, e-posta: ${email}.`),
    },
    {
      q: text("How far is the airport from the hotel?", "Koliko je aerodrom udaljen od hotela?", "Havalimanı otele ne kadar uzak?"),
      a: text(
        "Sarajevo Airport and Hotel Hills are about 1.5 km apart in a straight line. Transfers to and from the airport are part of the team package. Send the organiser your flight number and the number of people.",
        "Aerodrom Sarajevo i hotel Hills udaljeni su oko 1,5 km zračnom linijom. Prijevoz od i do aerodroma dio je paketa za ekipe. Organizatoru pošaljite broj leta i broj osoba.",
        "Saraybosna Havalimanı ile Hotel Hills arası kuş uçuşu yaklaşık 1,5 km. Havalimanı transferleri takım paketine dahil. Uçuş numaranızı ve kişi sayısını organizatöre gönderin."),
    },
    {
      q: text("Can parents stay in the same hotels?", "Mogu li roditelji odsjesti u istim hotelima?", "Veliler aynı otellerde kalabilir mi?"),
      a: text(
        "Parents can ask the organiser for a special offer. The family package has a hotel room with breakfast. Entry to all games is free.",
        "Roditelji mogu od organizatora zatražiti posebnu ponudu. Porodični paket ima hotelsku sobu s doručkom. Ulaz na sve utakmice je besplatan.",
        "Veliler organizatörden özel teklif isteyebilir. Aile paketinde kahvaltı dahil otel odası var. Tüm maçlara giriş ücretsiz."),
    },
  ],
  "/family": [
    {
      q: text("What does the family package include?", "Šta uključuje porodični paket?", "Aile paketine neler dahil?"),
      a: text(
        "A hotel room with breakfast. A tour of Sarajevo can be added. Entry to all games is free for everyone, from the opening ceremony to the finals.",
        "Hotelsku sobu s doručkom, a po želji se može dodati obilazak Sarajeva. Ulaz na sve utakmice je besplatan za sve, od svečanog otvaranja do finala.",
        "Kahvaltı dahil otel odası; isteğe bağlı olarak Saraybosna turu eklenebilir. Açılış töreninden finallere kadar tüm maçlara giriş herkes için ücretsiz."),
    },
    {
      q: text("How do I book it and what does it cost?", "Kako se rezerviše i koliko košta?", "Nasıl ayırtılır, fiyatı ne kadar?"),
      a: text(
        `The price is given on request. Send your dates and the number of people to ${whatsapp} on WhatsApp or to ${email}.`,
        `Cijena se daje na upit. Pošaljite datume i broj osoba na WhatsApp ${whatsapp} ili na ${email}.`,
        `Fiyat talep üzerine verilir. Tarihlerinizi ve kişi sayısını WhatsApp'tan ${whatsapp} numarasına veya ${email} adresine gönderin.`),
    },
    {
      q: text("Can I follow the games from home?", "Mogu li utakmice pratiti od kuće?", "Maçları evden takip edebilir miyim?"),
      a: text(
        `Yes. Games on ${streamed.en} are streamed live, all finals among them. Your child's team has its own page with times, courts and results.`,
        `Da. Utakmice na terenima ${streamed.bs} prenose se uživo, među njima i sva finala. Ekipa vašeg djeteta ima svoju stranicu s terminima, terenima i rezultatima.`,
        `Evet. ${streamed.tr} sahalarındaki maçlar, finallerin tamamı dahil, canlı yayınlanıyor. Çocuğunuzun takımının saatleri, sahaları ve sonuçları gösteren kendi sayfası var.`),
    },
    {
      q: text("What can families see in Sarajevo between games?", "Šta porodice mogu obići u Sarajevu između utakmica?", "Aileler maç aralarında Saraybosna'da nereleri gezebilir?"),
      a: text(
        "Baščaršija, the old bazaar with the Sebilj fountain, is the heart of the city. The Cathedral and Vijećnica, the city hall by the Miljacka, are a short walk further. January is cold and there may be snow, so bring warm clothes and good shoes.",
        "Baščaršija sa Sebiljem je srce grada. Katedrala i Vijećnica uz Miljacku su na kratkoj šetnji odatle. Januar je hladan i može biti snijega, pa ponesite toplu odjeću i dobru obuću.",
        "Sebil Çeşmesi'nin bulunduğu eski çarşı Başçarşı şehrin kalbi. Katedral ve Miljacka kıyısındaki eski belediye binası Vijećnica kısa bir yürüyüş uzaklıkta. Ocak soğuk geçer, kar yağabilir; kalın giysi ve sağlam ayakkabı getirin."),
    },
  ],
  "/sponsors": [
    {
      q: text("How can a company support the tournament?", "Kako firma može podržati turnir?", "Bir şirket turnuvaya nasıl destek olabilir?"),
      a: text(
        "There are three partnership levels: title partner (gold), tournament partner (silver) and court partner (bronze). The table on this page shows what each one includes.",
        "Postoje tri nivoa partnerstva: glavni partner (zlatni), partner turnira (srebrni) i partner terena (bronzani). Šta svaki uključuje, piše u tabeli na ovoj stranici.",
        "Üç sponsorluk seviyesi var: ana sponsor (altın), turnuva sponsoru (gümüş) ve saha sponsoru (bronz). Her birine nelerin dahil olduğu bu sayfadaki tabloda."),
    },
    {
      q: text("Who sees a sponsor's logo?", "Ko vidi logo sponzora?", "Sponsorun logosunu kimler görür?"),
      a: text(
        `Players, coaches and families of ${teams} teams from ${countries} countries, more than ${EVENT.athletes.toLocaleString("en-GB")} athletes in January 2027. Families who stay at home follow the live stream and the website.`,
        `Igrači, treneri i porodice ${teams} ekipa iz ${countries} zemalja, više od 1.000 sportista u januaru 2027. Porodice koje ostanu kod kuće prate prijenos uživo i web stranicu.`,
        `${countries} ülkeden ${teams} takımın oyuncuları, antrenörleri ve aileleri; Ocak 2027'de 1.000'den fazla sporcu. Evde kalan aileler canlı yayını ve web sitesini takip ediyor.`),
    },
    {
      q: text("How do we arrange a partnership?", "Kako se dogovara partnerstvo?", "Sponsorluk için ne yapmalıyız?"),
      a: text(
        `Talk directly to the organiser, ${CONTACT.name}: WhatsApp ${whatsapp}, phone in Bosnia and Herzegovina ${phone}, or ${email}.`,
        `Direktno s organizatorom (${CONTACT.name}): WhatsApp ${whatsapp}, telefon u Bosni i Hercegovini ${phone} ili ${email}.`,
        `Doğrudan organizatörle (${CONTACT.name}) görüşün: WhatsApp ${whatsapp}, Bosna-Hersek telefonu ${phone} veya ${email}.`),
    },
  ],
  "/gallery": [
    {
      q: text("Which tournaments are in the gallery?", "Koji su turniri u galeriji?", "Galeride hangi turnuvalar var?"),
      a: text(
        "Four, day by day: January 2026 (16–18 January 2026), the pre-season tournament (5–7 September 2025), spring 2025 (4–6 April 2025) and January 2025 (17–19 January 2025). Older photos without a date are at the end of the page.",
        "Četiri, dan po dan: januar 2026 (16–18. januar 2026), predsezonski turnir (5–7. septembar 2025), proljeće 2025 (4–6. april 2025) i januar 2025 (17–19. januar 2025). Starije fotografije bez datuma su na kraju stranice.",
        "Gün gün dört turnuva: Ocak 2026 (16–18 Ocak 2026), sezon öncesi turnuvası (5–7 Eylül 2025), 2025 baharı (4–6 Nisan 2025) ve Ocak 2025 (17–19 Ocak 2025). Tarihi bilinmeyen eski fotoğraflar sayfanın sonunda."),
    },
    {
      q: text("Who took the photos?", "Ko je autor fotografija?", "Fotoğrafları kim çekti?"),
      a: text("The photos of these tournaments are by Hardino.ba.", "Fotografije s ovih turnira snimio je Hardino.ba.", "Bu turnuvaların fotoğrafları Hardino.ba'ya ait."),
    },
    {
      q: text("Do teams get photos and videos of their games?", "Dobijaju li ekipe fotografije i snimke utakmica?", "Takımlar maçlarının fotoğraf ve videolarını alıyor mu?"),
      a: text(
        "Yes. Photos, videos and reels are part of the team package.",
        "Da. Fotografije, videozapisi i kratki snimci za društvene mreže dio su paketa za ekipe.",
        "Evet. Fotoğraflar, videolar ve reels çekimleri takım paketine dahil."),
    },
  ],
  "/blog": [
    {
      q: text("Which guide should a coach read first?", "Koji vodič trener treba prvo pročitati?", "Antrenör önce hangi rehberi okumalı?"),
      a: text(
        "The team checklist. It covers passports, club registration, notarised parental consent, insurance and a plan for four games. After that, the guide to age categories helps you enter the right team.",
        "Listu za pripremu ekipe. U njoj su pasoši, registracija u klubu, ovjerena saglasnost roditelja, osiguranje i plan za četiri utakmice. Poslije nje vodič o kategorijama pomaže da prijavite pravu ekipu.",
        "Takım hazırlık listesini. Pasaport, kulüp lisansı, noter onaylı veli izni, sigorta ve dört maçlık plan orada. Ardından yaş kategorileri rehberi doğru takımı kaydetmenize yardımcı olur."),
    },
    {
      q: text("Is there a guide for parents?", "Ima li vodič za roditelje?", "Veliler için rehber var mı?"),
      a: text(
        "Yes. It explains how to follow every game in the hall or from home, what the family package includes and what to see in Sarajevo.",
        "Da. Objašnjava kako pratiti svaku utakmicu iz dvorane ili od kuće, šta uključuje porodični paket i šta vidjeti u Sarajevu.",
        "Evet. Maçların salondan veya evden nasıl takip edileceğini, aile paketine nelerin dahil olduğunu ve Saraybosna'da nerelerin gezileceğini anlatıyor."),
    },
    {
      q: text("In which languages are the guides?", "Na kojim su jezicima vodiči?", "Rehberler hangi dillerde?"),
      a: text(
        "English, Bosnian and Turkish. Every guide exists in all three languages.",
        "Na engleskom, bosanskom i turskom. Svaki vodič postoji na sva tri jezika.",
        "İngilizce, Boşnakça ve Türkçe. Her rehber üç dilde de var."),
    },
  ],
  "/register": [
    {
      q: text("Can my team still enter the January 2027 tournament?", "Mogu li još prijaviti ekipu za turnir u januaru 2027?", "Takımım Ocak 2027 turnuvasına hâlâ katılabilir mi?"),
      a: text(
        `No. Applications are closed and the schedule with ${teams} teams is published. Write to us if you would like to bring a team to a later tournament.`,
        `Ne. Prijave su zatvorene, a raspored sa ${teams} ekipa je objavljen. Pišite nam ako ekipu želite dovesti na neki od narednih turnira.`,
        `Hayır. Başvurular kapandı ve ${teams} takımlı program yayımlandı. Sonraki turnuvalardan birine takım getirmek isterseniz bize yazın.`),
    },
    {
      q: text("When is the next tournament?", "Kada je sljedeći turnir?", "Sonraki turnuva ne zaman?"),
      a: text(
        "The dates after January 2027 have not been announced yet. So far tournaments have been held in January, April or May, September and November. We announce new dates on this website and on Instagram.",
        "Termini nakon januara 2027. još nisu objavljeni. Dosad su se turniri igrali u januaru, aprilu ili maju, septembru i novembru. Nove termine objavljujemo na ovoj stranici i na Instagramu.",
        "Ocak 2027'den sonraki tarihler henüz açıklanmadı. Bugüne kadar turnuvalar ocak, nisan veya mayıs, eylül ve kasım aylarında oynandı. Yeni tarihleri bu sitede ve Instagram'da duyuruyoruz."),
    },
    {
      q: text("What should a club send with its enquiry?", "Šta klub treba poslati uz upit?", "Kulüp başvururken ne göndermeli?"),
      a: text(
        `The name of the club, the birth years of its teams and how many people travel. A team in our package has at least ${minAthletes} athletes.`,
        `Ime kluba, godišta ekipa i broj osoba koje putuju. Ekipa u našem paketu ima najmanje ${minAthletes} sportista.`,
        `Kulübün adını, takımların doğum yıllarını ve kaç kişinin geleceğini. Paketimizdeki takımlarda en az ${minAthletes} sporcu bulunur.`),
    },
    {
      q: text("Which documents do players need?", "Koji su dokumenti potrebni igračima?", "Oyuncular için hangi belgeler gerekiyor?"),
      a: text(
        "A valid passport and current club registration for accreditation. The club arranges travel and medical insurance. Minors who enter Bosnia and Herzegovina without a parent need notarised parental consent.",
        "Važeći pasoš i potvrda o registraciji u klubu za akreditaciju. Klub osigurava putno i zdravstveno osiguranje. Maloljetnici koji u Bosnu i Hercegovinu ulaze bez roditelja trebaju ovjerenu saglasnost roditelja.",
        "Akreditasyon için geçerli pasaport ve güncel kulüp lisansı. Seyahat ve sağlık sigortasını kulüp yaptırır. Bosna-Hersek'e velisi olmadan giren küçükler için noter onaylı veli izni gerekir."),
    },
  ],
  "/contact": [
    {
      q: text("What is the best way to reach the organiser?", "Kako najlakše doći do organizatora?", "Organizatöre en kolay nasıl ulaşılır?"),
      a: text(
        `On WhatsApp, ${whatsapp}. You can also call ${phone} in Bosnia and Herzegovina or write to ${email}.`,
        `Putem WhatsAppa, ${whatsapp}. Možete i nazvati ${phone} u Bosni i Hercegovini ili pisati na ${email}.`,
        `WhatsApp'tan, ${whatsapp}. Bosna-Hersek'teki ${phone} numarasını arayabilir veya ${email} adresine yazabilirsiniz.`),
    },
    {
      q: text("In which languages can I write?", "Na kojim jezicima mogu pisati?", "Hangi dillerde yazabilirim?"),
      a: text("English, Bosnian or Turkish.", "Na engleskom, bosanskom ili turskom.", "İngilizce, Boşnakça veya Türkçe."),
    },
    {
      q: text("What should a club write about a future tournament?", "Šta klub treba napisati za neki od narednih turnira?", "Sonraki turnuvalar için kulüp ne yazmalı?"),
      a: text(
        "Tell us the club, the birth years of your teams and how many people travel. If you fly, add the flight number as soon as you have it, so that the airport transfer can be arranged.",
        "Napišite ime kluba, godišta ekipa i koliko osoba putuje. Ako dolazite avionom, pošaljite broj leta čim ga imate, da se dogovori prijevoz s aerodroma.",
        "Kulübün adını, takımların doğum yıllarını ve kaç kişi geleceğinizi yazın. Uçakla geliyorsanız, havalimanı transferi ayarlanabilsin diye uçuş numarasını da belli olur olmaz gönderin."),
    },
    {
      q: text("Who do parents and sponsors contact?", "Kome se javljaju roditelji i sponzori?", "Veliler ve sponsorlar kime yazmalı?"),
      a: text(
        `The same contacts. Parents can ask for the family package, companies for a partnership. ${CONTACT.name}, the founder of ${organization}, is the contact person.`,
        `Na iste kontakte. Roditelji mogu tražiti porodični paket, a firme partnerstvo. Kontakt osoba je ${CONTACT.name}, osnivač ${organization}a.`,
        `Aynı iletişim bilgilerini kullanabilirler: veliler aile paketi, şirketler sponsorluk için. İlgili kişi, ${organization} kurucusu ${CONTACT.name}.`),
    },
  ],
};

export const faqsFor = (route: FaqRoute, lang: Lang): Faq[] => FAQ[route].map(({ q, a }) => ({ q: q[lang], a: a[lang] }));
export const FAQ_ROUTES = Object.keys(FAQ) as FaqRoute[];
