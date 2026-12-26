export type ReaderPage = {
  id: string;
  title: string;
  content: string;
  chapterId?: string;
};

export const readerPages: Record<string, ReaderPage[]> = {
  "sample-001": [
    {
      id: "sample-001-p1",
      title: "Bölüm 1 · Kuzeyin sesi",
      content:
        "Pusula, çekmecenin dibinde yıllardır sessizce bekliyordu. Deniz onu avucuna aldığında ibre kuzeyi değil, evin arkasındaki ormanı gösterdi. Akşamın son ışığı ağaçların arasına süzülürken, uzaklardan tek bir çan sesi duyuldu.",
    },
    {
      id: "sample-001-p2",
      title: "Bölüm 1 · İz",
      content:
        "Ormana giden patika yağmurdan sonra gümüş gibi parlıyordu. Deniz her adımda pusulanın hafifçe ısındığını hissediyordu. Bir süre sonra yosunların arasında, üzerinde aynı işaret bulunan küçük bir kapı gördü.",
    },
    {
      id: "sample-001-p3",
      title: "Bölüm 1 · Kapı",
      content:
        "Kapı kilitli değildi. İçeride yıldızlarla dolu bir oda ve duvarda asılı eski bir harita vardı. Haritanın ortasında, Deniz'in bulunduğu yeri gösteren kırmızı bir nokta yanıp sönüyordu.",
    },
  ],
};

export const defaultReaderPages: ReaderPage[] = [
  {
    id: "demo-p1",
    title: "Bölüm 1 · Başlangıç",
    content:
      "Hikâye, şehrin bütün sesleri sustuğunda başladı. Penceredeki ışık, masanın üzerinde duran eski defterin kapağına vuruyordu.",
  },
  {
    id: "demo-p2",
    title: "Bölüm 1 · İlk ipucu",
    content:
      "Defterin ilk sayfasında yalnızca bir cümle vardı: Beni arıyorsan, en sessiz yere bak.",
  },
];
