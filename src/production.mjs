// Original photographs from the plant's report on production in Bobruisk.
// https://www.satpricep.by/o-zavode/news/proizvodstvo-samosvalnyix-priczepov/
// Source frames are kept next to this file. The HD files are AI restorations for display.
export const production={
  "plant": {
    "file": "welding.webp",
    "alt": "Сварка самосвала в цехе завода «Спецавтотехника»",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/samosval%20sat118.webp"
  },
  "frame": {
    "file": "chassis.webp",
    "alt": "Сборка шасси на заводе в Бобруйске",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/shassi%20fidmash.webp"
  },
  "design": {
    "file": "cutting.webp",
    "alt": "Участок плазменной резки металла",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/chpy%20plazma.webp"
  },
  "assembly": {
    "file": "assembly.webp",
    "alt": "Сборка осей прицепной техники в цехе завода «Спецавтотехника»",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/osi%20ychastok.webp"
  },
  "wheel": {
    "file": "axle.webp",
    "alt": "Ступица и оси в сборочном цехе",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/osi%20bpw%20blizko.webp"
  },
  "yard": {
    "file": "yard.webp",
    "alt": "Готовые кузова на территории завода в Бобруйске",
    "source": "https://www.satpricep.by/upload/dev2fun.imagecompress/webp/assets/images/news/45/kyznechiki.webp"
  }
};

export const plantImage=role=>'assets/img/hd-'+production[role].file;
export const archiveNote='<small class="archive-note">Фотографии производства восстановлены с помощью ИИ по материалам архива завода.</small>';
