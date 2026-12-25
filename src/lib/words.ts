import { useLang, type Lang } from "@/i18n/lang";

// Short interface words that sit in components, outside the message files.
const WORDS = {
  en: {
    step: "Step", countryExample: "Bosnia and Herzegovina", fullName: "Full name",
    previousPhoto: "Previous photo", nextPhoto: "Next photo", coordinates: "Coordinates", courts: "Courts",
    gameLength: "Game length", venue: "Venue", map: "Map", court: "court", fibaCourts: "FIBA courts",
    stars: "stars", nights: "nights", sortBy: "Sort by", byCountry: "By country", club: "Club",
    enquire: "Enquire by email", allCountries: "All countries", clearSearch: "Clear search", boys: "Boys", girls: "Girls",
  },
  bs: {
    step: "Korak", countryExample: "Bosna i Hercegovina", fullName: "Ime i prezime",
    previousPhoto: "Prethodna fotografija", nextPhoto: "Sljedeća fotografija", coordinates: "Koordinate", courts: "Broj terena",
    gameLength: "Trajanje utakmice", venue: "Dvorana", map: "Karta", court: "teren", fibaCourts: "FIBA terena",
    stars: "zvjezdica", nights: "noćenja", sortBy: "Redoslijed", byCountry: "Po zemljama", club: "Klub",
    enquire: "Pošaljite upit e-mailom", allCountries: "Sve zemlje", clearSearch: "Obriši pretragu", boys: "Dječaci", girls: "Djevojčice",
  },
  tr: {
    step: "Adım", countryExample: "Türkiye", fullName: "Ad soyad",
    previousPhoto: "Önceki fotoğraf", nextPhoto: "Sonraki fotoğraf", coordinates: "Koordinatlar", courts: "Saha sayısı",
    gameLength: "Maç süresi", venue: "Salon", map: "Harita", court: "saha", fibaCourts: "FIBA sahası",
    stars: "yıldız", nights: "gece", sortBy: "Sıralama", byCountry: "Ülkeye göre", club: "Kulüp",
    enquire: "E-posta ile bilgi alın", allCountries: "Tüm ülkeler", clearSearch: "Aramayı temizle", boys: "Erkekler", girls: "Kızlar",
  },
} satisfies Record<Lang, Record<string, string>>;

export const useWords = () => WORDS[useLang()];
