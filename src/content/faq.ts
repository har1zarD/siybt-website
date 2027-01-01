import type { Lang, Text } from "@/i18n/lang";
import { CATEGORIES, CONTACT, EVENT, HOTELS, PACKAGE, STREAMED, VENUES } from "@/lib/facts";
import type { StaticRoute } from "@/lib/seo";
import { GAMES } from "@/lib/tournament/schedule";
import type { Day } from "@/lib/tournament/types";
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
const on = (day: Day) => GAMES.filter((game) => game.day === day).length;
const at = (hall: string) => GAMES.filter((game) => game.court.startsWith(hall)).length;
const onAir = (day?: Day) => GAMES.filter((game) => STREAMED.includes(game.court) && (!day || game.day === day)).length;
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
    {
      q: text("Which clubs bring the most teams?", "Koji klubovi dovode najviše ekipa?", "En çok takımla gelen kulüpler hangileri?"),
      a: text(
        "KK Feniks has six teams and KK Budućnost Novi Sad five. KK Nikšić, KK Triglav, KK Vizura and KK Domžale have four each.",
        "KK Feniks ima šest ekipa, a KK Budućnost Novi Sad pet. Po četiri imaju KK Nikšić, KK Triglav, KK Vizura i KK Domžale.",
        "KK Feniks altı, KK Budućnost Novi Sad beş takımla geliyor. KK Nikšić, KK Triglav, KK Vizura ve KK Domžale'nin dörder takımı var."),
    },
    {
      q: text("How many games does each team play?", "Koliko utakmica igra svaka ekipa?", "Her takım kaç maç oynuyor?"),
      a: text(
        `At least ${minGames}, each with four ten-minute quarters. The group games come first, then the games for the places. Two games of the same team on one day are at least three hours apart.`,
        `Najmanje ${minGames}, svaka s četiri četvrtine po deset minuta. Prvo se igra u grupi, a zatim za plasman. Između dvije utakmice iste ekipe u jednom danu su najmanje tri sata.`,
        `En az ${minGames} maç; her maç on dakikalık dört çeyrek. Önce grup maçları, ardından sıralama maçları oynanır. Aynı takımın bir gündeki iki maçı arasında en az üç saat var.`),
    },
    {
      q: text("Which categories have the most teams?", "U kojim kategorijama ima najviše ekipa?", "En çok takım hangi kategorilerde?"),
      a: text(
        "Boys U14, U15-A, U16 and U17, with eight teams each. Girls play in U14 and U15, with four teams in each category.",
        "Među dječacima U14, U15-A, U16 i U17, s po osam ekipa. Djevojčice igraju u kategorijama U14 i U15, s po četiri ekipe.",
        "Erkeklerde U14, U15-A, U16 ve U17; her birinde sekiz takım var. Kızlar U14 ve U15'te, her kategoride dört takımla oynuyor."),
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
    {
      q: text("When are the games played?", "Kada se igraju utakmice?", "Maçlar hangi saatlerde oynanıyor?"),
      a: text(
        `${on("thu")} games on Thursday from 16:00, ${on("fri")} on Friday and ${on("sat")} on Saturday from 10:00, and ${on("sun")} on Sunday from 08:30. On the first three days the last games start at 20:30, on Sunday at 13:00.`,
        `U četvrtak ${on("thu")} utakmica od 16:00, u petak ${on("fri")} i u subotu ${on("sat")} od 10:00, a u nedjelju ${on("sun")} od 08:30. Prva tri dana posljednje utakmice počinju u 20:30, a u nedjelju u 13:00.`,
        `Perşembe 16:00'dan itibaren ${on("thu")}, cuma ${on("fri")} ve cumartesi ${on("sat")} maç 10:00'dan, pazar ${on("sun")} maç 08:30'dan itibaren. İlk üç gün son maçlar 20:30'da, pazar günü 13:00'te başlıyor.`),
    },
    {
      q: text("When can I watch the finals live?", "Kada mogu gledati finala uživo?", "Finalleri canlı olarak ne zaman izleyebilirim?"),
      a: text(
        "The girls' finals are on Saturday from Goran Čengić, U15 at 16:00 and U14 at 17:30. The boys' finals are on Sunday at 08:30, 10:00, 11:30 and 13:00. Up to three are played at the same time, each on a court with a stream.",
        "Finala djevojčica su u subotu iz dvorane Goran Čengić: U15 u 16:00 i U14 u 17:30. Finala dječaka su u nedjelju u 08:30, 10:00, 11:30 i 13:00. Istovremeno se igraju najviše tri, svako na terenu s prijenosom.",
        "Kız finalleri cumartesi Goran Čengić'ten: U15 16:00'da, U14 17:30'da. Erkek finalleri pazar 08:30, 10:00, 11:30 ve 13:00'te. Aynı anda en fazla üç final oynanıyor, hepsi yayın olan sahalarda."),
    },
    {
      q: text("Which courts have no stream?", "Koji tereni nemaju prijenos?", "Hangi sahalarda yayın yok?"),
      a: text(
        "Hills 2, Hills 4, Malak, Richmond College and Skenderija 2. Games on these courts are on this page too, with their scores.",
        "Hills 2, Hills 4, Malak, Richmond College i Skenderija 2. I utakmice s tih terena su na ovoj stranici, s rezultatima.",
        "Hills 2, Hills 4, Malak, Richmond College ve Skenderija 2. Bu sahalardaki maçlar da skorlarıyla birlikte bu sayfada."),
    },
    {
      q: text("What is on the page of a game?", "Šta je na stranici utakmice?", "Maç sayfasında neler var?"),
      a: text(
        "The time, court and score, points by quarter, team statistics, top scorers and player statistics. Player names and statistics appear when the game starts.",
        "Termin, teren i rezultat, poeni po četvrtinama, statistika ekipa, najbolji strijelci i statistika igrača. Imena igrača i statistika pojavljuju se kad utakmica počne.",
        "Saat, saha ve skor, çeyreklere göre sayılar, takım istatistikleri, en skorer oyuncular ve oyuncu istatistikleri. Oyuncu isimleri ve istatistikler maç başladığında görünür."),
    },
    {
      q: text("How do I follow one team?", "Kako da pratim jednu ekipu?", "Tek bir takımı nasıl takip ederim?"),
      a: text(
        "Select its name in any game, or find the club on the clubs page. The team page shows all its games with times, courts and results, and its group table. It has its own address, so you can save it or send it to the family.",
        "Odaberite njeno ime u bilo kojoj utakmici ili pronađite klub na stranici Klubovi. Na stranici ekipe su sve njene utakmice s terminima, terenima i rezultatima te tabela grupe. Ima svoju adresu, pa je možete sačuvati ili poslati porodici.",
        "Herhangi bir maçta adını seçin veya kulübü kulüpler sayfasında bulun. Takım sayfasında saatleri, sahaları ve sonuçlarıyla tüm maçları ve grup tablosu var. Kendi adresi olduğu için kaydedebilir veya ailenize gönderebilirsiniz."),
    },
    {
      q: text("Can I watch the games in the hall?", "Mogu li utakmice gledati u dvorani?", "Maçları salonda izleyebilir miyim?"),
      a: text(
        "Yes. Entry to all games is free for everyone. More games are played at Hotel Hills in Ilidža than in any other hall. The addresses of the five halls and directions are on the venues page.",
        "Da. Ulaz na sve utakmice je besplatan za sve. Najviše se igra u hotelu Hills na Ilidži. Adrese pet dvorana i upute za dolazak su na stranici Dvorane.",
        "Evet. Tüm maçlara giriş herkes için ücretsiz. En çok maç Ilidža'daki Hotel Hills'te oynanıyor. Beş salonun adresleri ve yol tarifleri salonlar sayfasında."),
    },
    {
      q: text("How long does a game last?", "Koliko traje utakmica?", "Bir maç ne kadar sürüyor?"),
      a: text(
        "Four quarters of ten minutes under FIBA rules. With breaks and the change of teams, each game has 90 minutes in the schedule.",
        "Četiri četvrtine po deset minuta, po pravilima FIBA-e. S pauzama i izmjenom ekipa za svaku je utakmicu u rasporedu predviđeno 90 minuta.",
        "FIBA kurallarıyla on dakikalık dört çeyrek. Aralar ve takım değişimiyle birlikte programda her maça 90 dakika ayrılıyor."),
    },
    {
      q: text("How many games are streamed each day?", "Koliko se utakmica prenosi po danima?", "Her gün kaç maç yayınlanıyor?"),
      a: text(
        `${onAir("thu")} on Thursday, ${onAir("fri")} on Friday, ${onAir("sat")} on Saturday and ${onAir("sun")} on Sunday. That is ${onAir()} of the ${games} games.`,
        `U četvrtak ${onAir("thu")}, u petak ${onAir("fri")}, u subotu ${onAir("sat")} i u nedjelju ${onAir("sun")}. To je ${onAir()} od ukupno ${games} utakmica.`,
        `Perşembe ${onAir("thu")}, cuma ${onAir("fri")}, cumartesi ${onAir("sat")} ve pazar ${onAir("sun")} maç. Toplamda ${games} maçın ${onAir()} tanesi.`),
    },
    {
      q: text("Why do some games have no team names yet?", "Zašto uz neke utakmice još nema imena ekipa?", "Bazı maçlarda neden henüz takım adı yok?"),
      a: text(
        "Semifinals, finals and placement games depend on the group results. Until a group is finished, the schedule shows the place in the group, such as “1. 2010-A”. After that the names of the teams appear.",
        "Polufinala, finala i utakmice za plasman zavise od rezultata u grupama. Dok se grupa ne završi, u rasporedu stoji mjesto u grupi, na primjer „1. 2010-A”. Nakon toga se pojave imena ekipa.",
        "Yarı finaller, finaller ve sıralama maçları grup sonuçlarına bağlı. Grup bitene kadar programda gruptaki sıra yazıyor, örneğin “2010-A 1.”. Ardından takımların adları görünür."),
    },
    {
      q: text("When is the opening ceremony?", "Kada je svečano otvaranje?", "Açılış töreni ne zaman?"),
      a: text(
        "On Friday 22 January at 22:00 on court Hills 3 at Hotel Hills. The closing ceremony is on Sunday at 15:00 on the same court.",
        "U petak, 22. januara, u 22:00 na terenu Hills 3 u hotelu Hills. Zatvaranje je u nedjelju u 15:00 na istom terenu.",
        "22 Ocak Cuma 22:00'de, Hotel Hills'teki Hills 3 sahasında. Kapanış töreni pazar 15:00'te aynı sahada."),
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
    {
      q: text("In which halls are the finals played?", "U kojim se dvoranama igraju finala?", "Finaller hangi salonlarda oynanıyor?"),
      a: text(
        "On three courts. Both girls' finals are in the Goran Čengić hall on Saturday. On Sunday, court Hills 3 hosts the finals of U12-B, U15-B and U18 and one of the two U17 finals. The others are at Goran Čengić and Skenderija 1.",
        "Na tri terena. Oba finala djevojčica su u subotu u dvorani Goran Čengić. U nedjelju su na terenu Hills 3 finala kategorija U12-B, U15-B i U18 te jedno od dva finala U17. Ostala su u dvorani Goran Čengić i na terenu Skenderija 1.",
        "Üç sahada. İki kız finali cumartesi günü Goran Čengić salonunda. Pazar günü Hills 3 sahasında U12-B, U15-B ve U18 finalleri ile iki U17 finalinden biri oynanıyor. Diğerleri Goran Čengić ve Skenderija 1'de."),
    },
    {
      q: text("Do spectators pay for entry?", "Plaća li se ulaz u dvorane?", "Salonlara giriş ücretli mi?"),
      a: text(
        "No. Entry is free for everyone in all five halls and on all four days, from the first group game to the finals.",
        "Ne. Ulaz je besplatan za sve, u svih pet dvorana i sva četiri dana, od prve utakmice u grupi do finala.",
        "Hayır. İlk grup maçından finallere kadar, dört gün boyunca beş salonun tamamına giriş herkes için ücretsiz."),
    },
    {
      q: text("Which hall is closest to the old town?", "Koja je dvorana najbliža starom gradu?", "Eski şehre en yakın salon hangisi?"),
      a: text(
        "Skenderija, on Terezije street. If your team plays there, you can combine the game with a walk to Baščaršija. Hotel Hills, Malak and Richmond College are in Ilidža, on the western edge of the city.",
        "Skenderija, u ulici Terezije. Ako vaša ekipa igra tamo, utakmicu možete spojiti sa šetnjom do Baščaršije. Hotel Hills, Malak i Richmond College su na Ilidži, na zapadnom rubu grada.",
        "Terezije caddesindeki Skenderija. Takımınız orada oynuyorsa maçı Başçarşı'ya bir yürüyüşle birleştirebilirsiniz. Hotel Hills, Malak ve Richmond College ise şehrin batı ucundaki Ilidža'da."),
    },
    {
      q: text("Can a team play in two halls on the same day?", "Može li ekipa u istom danu igrati u dvije dvorane?", "Bir takım aynı gün iki farklı salonda oynayabilir mi?"),
      a: text(
        "Yes. A team can play at Hotel Hills in the morning and in the city in the evening. There are at least three hours between its two games, which leaves time for a meal and the drive. Look at the court in the schedule as well as the time.",
        "Može. Ekipa ujutro može igrati u hotelu Hills, a uveče u gradu. Između njene dvije utakmice su najmanje tri sata, dovoljno za obrok i vožnju. U rasporedu zato uz termin pogledajte i teren.",
        "Evet. Bir takım sabah Hotel Hills'te, akşam şehir merkezinde oynayabilir. İki maçı arasında en az üç saat var; bu süre yemek ve yol için yeterli. Programda saatin yanında sahaya da bakın."),
    },
    {
      q: text("How many games are played in each hall?", "Koliko se utakmica igra u kojoj dvorani?", "Hangi salonda kaç maç oynanıyor?"),
      a: text(
        `${at("Hills")} at Hotel Hills on three courts, ${at("Malak")} at Malak, ${at("Skenderija")} at Skenderija on two courts, ${at("Richmond")} at Richmond College and ${at("Goran")} in the Goran Čengić hall. That is ${games} games in four days.`,
        `U hotelu Hills ${at("Hills")} na tri terena, u dvorani Malak ${at("Malak")}, u Skenderiji ${at("Skenderija")} na dva terena, u Richmond Collegeu ${at("Richmond")} i u dvorani Goran Čengić ${at("Goran")}. To je ukupno ${games} utakmica u četiri dana.`,
        `Hotel Hills'te üç sahada ${at("Hills")}, Malak'ta ${at("Malak")}, Skenderija'da iki sahada ${at("Skenderija")}, Richmond College'da ${at("Richmond")} ve Goran Čengić salonunda ${at("Goran")} maç. Dört günde toplam ${games} maç.`),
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
        "Parents can ask the organiser for a special offer. The family package has a hotel room with breakfast. Entry to all games is free for everyone.",
        "Roditelji mogu od organizatora zatražiti posebnu ponudu. Porodični paket ima hotelsku sobu s doručkom. Ulaz na sve utakmice je besplatan za sve.",
        "Veliler organizatörden özel teklif isteyebilir. Aile paketinde kahvaltı dahil otel odası var. Tüm maçlara giriş herkes için ücretsiz."),
    },
    {
      q: text("How many nights does a team need?", "Koliko noćenja treba ekipi?", "Takım kaç gece kalmalı?"),
      a: text(
        "The first games start on Thursday 21 January at 16:00, and the last finals on Sunday 24 January at 13:00. A stay from Thursday to Sunday is three nights. Choose four if you arrive a day earlier or leave on Monday.",
        "Prve utakmice počinju u četvrtak, 21. januara, u 16:00, a posljednja finala u nedjelju, 24. januara, u 13:00. Od četvrtka do nedjelje su tri noćenja. Četiri odaberite ako dolazite dan ranije ili odlazite u ponedjeljak.",
        "İlk maçlar 21 Ocak Perşembe 16:00'da, son finaller 24 Ocak Pazar 13:00'te başlıyor. Perşembeden pazara üç gece eder. Bir gün erken gelecek veya pazartesi dönecekseniz dört gece seçin."),
    },
    {
      q: text("When should we arrive?", "Kada trebamo stići?", "Ne zaman gelmeliyiz?"),
      a: text(
        "Accreditation is on Thursday, before the first games. Try to be at the hotel by midday, so that players can eat and rest. January mornings in Sarajevo can be foggy and early flights are sometimes late, so do not land just before your first game.",
        "Akreditacija je u četvrtak, prije prvih utakmica. Pokušajte biti u hotelu do podneva, da igrači ručaju i odmore se. Januarska jutra u Sarajevu znaju biti maglovita i rani letovi ponekad kasne, pa nemojte slijetati neposredno prije prve utakmice.",
        "Akreditasyon perşembe günü, ilk maçlardan önce. Oyuncuların yemek yiyip dinlenmesi için öğlene kadar otelde olmaya çalışın. Saraybosna'da ocak sabahları sisli olabilir ve erken uçuşlar bazen gecikir; ilk maçtan hemen önce inecek bir uçuş seçmeyin."),
    },
    {
      q: text("What should players pack?", "Šta igrači trebaju ponijeti?", "Oyuncular yanlarına ne almalı?"),
      a: text(
        "Two sets of jerseys in different colours, indoor shoes, a warm jacket for the trip between halls, a refillable bottle and a towel. Add swimwear and slippers for the hotel's indoor pool. The full list is in our team checklist.",
        "Dva kompleta dresova različite boje, patike za dvoranu, toplu jaknu za put između dvorana, flašicu za vodu i peškir. Za zatvoreni hotelski bazen dodajte kupaći i papuče. Cijeli spisak je u našoj listi za pripremu ekipe.",
        "Farklı renkte iki takım forma, salon ayakkabısı, salonlar arası yol için kalın bir mont, su matarası ve havlu. Otelin kapalı havuzu için mayo ve terlik de ekleyin. Listenin tamamı takım hazırlık rehberimizde."),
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
    {
      q: text("How many photos and videos are there?", "Koliko ima fotografija i snimaka?", "Kaç fotoğraf ve video var?"),
      a: text(
        "The four tournaments have more than 280 photos and 14 short videos. The largest album is January 2026, with more than 100 photos.",
        "Na četiri turnira je više od 280 fotografija i 14 kratkih snimaka. Najveća je galerija iz januara 2026, s više od 100 fotografija.",
        "Dört turnuvada 280'den fazla fotoğraf ve 14 kısa video var. En büyüğü, 100'den fazla fotoğrafla Ocak 2026 albümü."),
    },
    {
      q: text("How do I find the photos of one day?", "Kako da pronađem fotografije jednog dana?", "Bir günün fotoğraflarını nasıl bulurum?"),
      a: text(
        "Open a tournament and choose the day. Every album is divided into days, and the award ceremony has its own part. A short text says what happened that day.",
        "Otvorite turnir i odaberite dan. Svaka galerija je podijeljena po danima, a dodjela nagrada ima svoj dio. Kratak tekst kaže šta se tog dana dešavalo.",
        "Turnuvayı açın ve günü seçin. Her albüm günlere ayrılmıştır, ödül töreninin de kendi bölümü var. Kısa bir metin o gün neler olduğunu anlatır."),
    },
    {
      q: text("Which teams are in the photos?", "Koje su ekipe na fotografijama?", "Fotoğraflarda hangi takımlar var?"),
      a: text(
        "In January 2026, among others, RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija and Budućnost Novi Sad. In September 2025 Krka, Feniks and a team from Podgorica.",
        "Iz januara 2026, između ostalih, RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija i Budućnost Novi Sad. Iz septembra 2025. Krka, Feniks i ekipa iz Podgorice.",
        "Ocak 2026'da RIM Basket Košice, Troti, İstanbul, Limaspor, Avcılar, Ilirija ve Budućnost Novi Sad bunlardan bazıları. Eylül 2025'te Krka, Feniks ve Podgorica'dan bir takım."),
    },
    {
      q: text("Where were the photos taken?", "Gdje su snimljene fotografije?", "Fotoğraflar nerede çekildi?"),
      a: text(
        "At Hotel Hills in Ilidža, the main venue of our tournaments, and in other halls where games were played. The last games of spring 2025 were also at Malak. Some teams took their photos in the old town of Sarajevo.",
        "U hotelu Hills na Ilidži, glavnoj dvorani naših turnira, i u drugim dvoranama u kojima se igralo. Posljednje utakmice u proljeće 2025. igrane su i u dvorani Malak. Neke ekipe su se slikale u starom dijelu Sarajeva.",
        "Turnuvalarımızın ana salonu olan Ilidža'daki Hotel Hills'te ve maç oynanan diğer salonlarda. 2025 baharının son maçları Malak'ta da oynandı. Bazı takımlar fotoğraflarını Saraybosna'nın eski şehrinde çektirdi."),
    },
    {
      q: text("How big were these tournaments?", "Koliko su bili veliki ti turniri?", "Bu turnuvalar ne kadar büyüktü?"),
      a: text(
        "In January 2025 more than 500 players came from 7 countries. In spring 2025, 22 teams from 13 clubs and 6 countries played 44 games. The January 2026 tournament opened under the flags of eight countries.",
        "U januaru 2025. igralo je više od 500 igrača iz 7 zemalja. U proljeće 2025. su 22 ekipe iz 13 klubova i 6 zemalja odigrale 44 utakmice. Turnir u januaru 2026. otvoren je pod zastavama osam zemalja.",
        "Ocak 2025'e 7 ülkeden 500'den fazla oyuncu katıldı. 2025 baharında 6 ülkeden 13 kulübün 22 takımı 44 maç oynadı. Ocak 2026 turnuvası sekiz ülkenin bayrakları altında açıldı."),
    },
    {
      q: text("Why are some tournaments missing?", "Zašto neki turniri nemaju galeriju?", "Neden bazı turnuvaların albümü yok?"),
      a: text(
        "Two tournaments have no album of their own: the U16 tournament in November 2023, which Fenerbahçe won, and Sarajevo Spring in May 2026. You can read about both on the tournament page.",
        "Dva turnira nemaju svoju galeriju: U16 turnir iz novembra 2023, koji je osvojio Fenerbahçe, i Sarajevo Spring iz maja 2026. O oba možete čitati na stranici turnira.",
        "İki turnuvanın kendi albümü yok: Fenerbahçe'nin kazandığı Kasım 2023 U16 turnuvası ve Mayıs 2026'daki Sarajevo Spring. İkisi hakkında turnuva sayfasında bilgi bulabilirsiniz."),
    },
    {
      q: text("Are there photos of the award ceremonies?", "Ima li fotografija s dodjele nagrada?", "Ödül törenlerinin fotoğrafları var mı?"),
      a: text(
        "Yes, from all four tournaments. They show the trophies and medals, the individual awards, the teams with their flags and the confetti for the winners.",
        "Da, sa sva četiri turnira. Na njima su pehari i medalje, pojedinačna priznanja, ekipe sa svojim zastavama i konfete za pobjednike.",
        "Evet, dört turnuvanın hepsinden var: kupalar ve madalyalar, bireysel ödüller, bayraklarıyla takımlar ve şampiyonlar için konfeti."),
    },
    {
      q: text("What do the videos show?", "Šta je na snimcima?", "Videolarda neler var?"),
      a: text(
        "Short clips of the tournament days. January 2025 also has a video of the opening, and in September 2025 players say what they think of the tournament.",
        "Kratki snimci pojedinih dana turnira. Iz januara 2025. je i snimak otvaranja, a u septembru 2025. igrači govore šta misle o turniru.",
        "Turnuva günlerinden kısa görüntüler. Ocak 2025'te açılışın videosu da var; Eylül 2025'te oyuncular turnuva hakkındaki düşüncelerini anlatıyor."),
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
    {
      q: text("Who is behind BT Organization?", "Ko stoji iza BT Organizationa?", "BT Organization'ın arkasında kim var?"),
      a: text(
        `${CONTACT.name}, its founder and a former Fenerbahçe player. Since November 2023 the organisation has held six youth basketball tournaments in Sarajevo. The seventh is played on ${date.en}.`,
        `${CONTACT.name}, osnivač i nekadašnji igrač Fenerbahçea. Od novembra 2023. održano je šest košarkaških turnira za mlađe kategorije u Sarajevu. Sedmi se igra od 21. do 24. januara 2027.`,
        `Kurucusu, eski Fenerbahçe oyuncusu ${CONTACT.name}. Kasım 2023'ten bu yana Saraybosna'da altı altyapı basketbol turnuvası düzenlendi. Yedincisi ${date.tr} tarihlerinde oynanıyor.`),
    },
    {
      q: text("How much is entry for spectators?", "Koliko košta ulaz za gledaoce?", "Seyirciler için giriş ücreti ne kadar?"),
      a: text(
        "Nothing. Entry to all games is free for everyone: parents, friends and basketball fans. Times and courts are in the schedule, and the addresses of the halls are on the venues page.",
        "Ništa. Ulaz na sve utakmice je besplatan za sve: roditelje, prijatelje i ljubitelje košarke. Termini i tereni su u rasporedu, a adrese dvorana na stranici Dvorane.",
        "Giriş ücretsiz. Veliler, arkadaşlar ve basketbolseverler, herkes tüm maçları ücretsiz izleyebilir. Saatler ve sahalar programda, salonların adresleri salonlar sayfasında."),
    },
    {
      q: text("How do I get a price for the team package?", "Kako da dobijem cijenu paketa za ekipu?", "Takım paketi için nasıl fiyat alırım?"),
      a: text(
        `Send the number of people and choose two, three or four nights. A team needs at least ${minAthletes} athletes. The package covers full board, airport transfers and all tournament costs, and one coach per team stays free.`,
        `Pošaljite broj osoba i odaberite dva, tri ili četiri noćenja. Ekipa mora imati najmanje ${minAthletes} sportista. Paket pokriva puni pansion, prijevoz od i do aerodroma i sve troškove turnira, a jedan trener po ekipi boravi besplatno.`,
        `Kişi sayısını gönderin ve iki, üç veya dört gece seçin. Bir takımda en az ${minAthletes} sporcu olmalı. Paket tam pansiyonu, havalimanı transferlerini ve tüm turnuva giderlerini kapsar; takım başına bir antrenör ücretsiz konaklar.`),
    },
    {
      q: text("Can I still enter the January 2027 tournament?", "Mogu li se još prijaviti za turnir u januaru 2027?", "Ocak 2027 turnuvasına hâlâ başvurabilir miyim?"),
      a: text(
        `No, applications are closed and ${teams} teams are in the schedule. Write to us if you are interested in a later tournament. Its dates have not been announced yet.`,
        `Ne, prijave su zatvorene i u rasporedu je ${teams} ekipa. Javite nam se ako vas zanima neki od narednih turnira. Njihovi termini još nisu objavljeni.`,
        `Hayır, başvurular kapandı ve programda ${teams} takım var. Sonraki turnuvalarla ilgileniyorsanız bize yazın. Tarihleri henüz açıklanmadı.`),
    },
    {
      q: text("What does the organiser need before we arrive?", "Šta organizatoru treba prije našeg dolaska?", "Gelmeden önce organizatöre ne bildirmeliyiz?"),
      a: text(
        "Your arrival time and the number of people. At accreditation on Thursday, bring a valid passport and a current club registration for every player. Each club also arranges travel and medical insurance for its delegation.",
        "Vrijeme dolaska i broj osoba. Na akreditaciju u četvrtak donesite važeći pasoš i potvrdu o registraciji u klubu za svakog igrača. Svaki klub osigurava i putno i zdravstveno osiguranje za svoju delegaciju.",
        "Varış saatinizi ve kişi sayısını. Perşembe günkü akreditasyona her oyuncunun geçerli pasaportunu ve güncel kulüp lisansını getirin. Her kulüp kafilesi için seyahat ve sağlık sigortasını da yaptırır."),
    },
    {
      q: text("Where is the main venue?", "Gdje je glavna dvorana?", "Ana salon nerede?"),
      a: text(
        `Hills Sports Center is at Hotel Hills, ${hills.address}, near Sarajevo Airport. It has three of the ${courts} courts. The other halls are Malak, Richmond College, Goran Čengić and Skenderija.`,
        `Hills Sports Center je u hotelu Hills, ${hills.address}, blizu aerodroma Sarajevo. U njemu su tri od ${courts} terena. Ostale dvorane su Malak, Richmond College, Goran Čengić i Skenderija.`,
        `Hills Sports Center, Saraybosna Havalimanı yakınındaki Hotel Hills'te: ${hills.address}. ${courts} sahanın üçü burada. Diğer salonlar Malak, Richmond College, Goran Čengić ve Skenderija.`),
    },
    {
      q: text("Where do you publish news and results?", "Gdje objavljujete novosti i rezultate?", "Haberleri ve sonuçları nerede yayımlıyorsunuz?"),
      a: text(
        "New dates are announced on this website and on our Instagram profile, bt.org_sarajevo.basketball. During the tournament, scores are on the live page, and group tables and final results on the results page.",
        "Nove termine objavljujemo na ovoj web stranici i na Instagram profilu bt.org_sarajevo.basketball. Tokom turnira su rezultati na stranici Uživo, a tabele grupa i konačni rezultati na stranici Rezultati.",
        "Yeni tarihleri bu sitede ve bt.org_sarajevo.basketball Instagram hesabımızda duyuruyoruz. Turnuva boyunca skorlar canlı sayfasında, grup tabloları ve kesin sonuçlar sonuçlar sayfasında."),
    },
    {
      q: text("Can I follow the tournament if I cannot come?", "Mogu li pratiti turnir ako ne mogu doći?", "Gelemezsem turnuvayı takip edebilir miyim?"),
      a: text(
        `Yes. Games on ${streamed.en} are streamed live, all finals among them. The live page shows the games on all ${courts} courts, and every team has its own page with times, courts and results.`,
        `Da. Utakmice s terena ${streamed.bs} prenose se uživo, među njima i sva finala. Na stranici Uživo su utakmice sa svih ${courts} terena, a svaka ekipa ima svoju stranicu s terminima, terenima i rezultatima.`,
        `Evet. ${streamed.tr} sahalarındaki maçlar, finallerin tamamı dahil, canlı yayınlanıyor. Canlı sayfasında ${courts} sahanın tüm maçları var; her takımın da saatleri, sahaları ve sonuçları gösteren kendi sayfası var.`),
    },
    {
      q: text("What can a company ask about?", "Šta firma može dogovoriti?", "Şirketler hangi konularda yazabilir?"),
      a: text(
        `About a partnership at one of three levels: title partner (gold), tournament partner (silver) or court partner (bronze). The sponsors page shows what each one includes. The details are agreed directly with ${CONTACT.name}.`,
        `Partnerstvo na jednom od tri nivoa: glavni partner (zlatni), partner turnira (srebrni) ili partner terena (bronzani). Šta svaki uključuje, piše na stranici za sponzore. Detalji se dogovaraju direktno s organizatorom (${CONTACT.name}).`,
        `Üç seviyeden birinde sponsorluk için: ana sponsor (altın), turnuva sponsoru (gümüş) veya saha sponsoru (bronz). Her birine nelerin dahil olduğu sponsorlar sayfasında. Ayrıntılar doğrudan ${CONTACT.name} ile görüşülür.`),
    },
  ],
};

export const faqsFor = (route: FaqRoute, lang: Lang): Faq[] => FAQ[route].map(({ q, a }) => ({ q: q[lang], a: a[lang] }));
export const FAQ_ROUTES = Object.keys(FAQ) as FaqRoute[];
