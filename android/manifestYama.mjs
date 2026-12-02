import fs from 'node:fs';

const RES_STRING_POOL_TYPE = 0x0001;
const RES_XML_START_ELEMENT_TYPE = 0x0102;
const ATTR_RES_VERSION_CODE = 0x0101021b;
const ATTR_RES_VERSION_NAME = 0x0101021c;

function utf16DizgeOku(tampon, konum) {
  let imlec = konum;
  let uzunluk = tampon.readUInt16LE(imlec);
  imlec += 2;
  if (uzunluk & 0x8000) {
    uzunluk = ((uzunluk & 0x7fff) << 16) | tampon.readUInt16LE(imlec);
    imlec += 2;
  }
  return tampon.toString('utf16le', imlec, imlec + uzunluk * 2);
}

function utf8DizgeOku(tampon, konum) {
  let imlec = konum;
  let u16 = tampon[imlec++];
  if (u16 & 0x80) imlec++;
  let u8 = tampon[imlec++];
  if (u8 & 0x80) {
    u8 = ((u8 & 0x7f) << 8) | tampon[imlec++];
  }
  return tampon.toString('utf8', imlec, imlec + u8);
}

function dizgeHavuzunuCoz(tampon, baslangic) {
  const baslikBoy = tampon.readUInt16LE(baslangic + 2);
  const bolumBoy = tampon.readUInt32LE(baslangic + 4);
  const dizgeSayisi = tampon.readUInt32LE(baslangic + 8);
  const stilSayisi = tampon.readUInt32LE(baslangic + 12);
  const bayraklar = tampon.readUInt32LE(baslangic + 16);
  const dizgeBaslangic = tampon.readUInt32LE(baslangic + 20);
  const stilBaslangic = tampon.readUInt32LE(baslangic + 24);
  const utf8Mi = (bayraklar & (1 << 8)) !== 0;

  const dizgeler = [];
  for (let i = 0; i < dizgeSayisi; i++) {
    const goreli = tampon.readUInt32LE(baslangic + baslikBoy + i * 4);
    const konum = baslangic + dizgeBaslangic + goreli;
    dizgeler.push(utf8Mi ? utf8DizgeOku(tampon, konum) : utf16DizgeOku(tampon, konum));
  }

  const stilVerisi =
    stilSayisi > 0 && stilBaslangic > 0
      ? tampon.subarray(baslangic + stilBaslangic, baslangic + bolumBoy)
      : Buffer.alloc(0);

  return {
    bolumBoy,
    stilSayisi,
    bayraklar: bayraklar & ~(1 << 8),
    dizgeler,
    stilVerisi,
  };
}

function dizgeHavuzunuOlustur(dizgeler, bayraklar, stilSayisi, stilVerisi) {
  const baslikBoy = 28;
  const dizinBoy = (dizgeler.length + stilSayisi) * 4;
  const dizgeBaslangic = baslikBoy + dizinBoy;

  const ofsetler = Buffer.alloc(dizgeler.length * 4);
  const parcalar = [];
  let imlec = 0;

  for (let i = 0; i < dizgeler.length; i++) {
    ofsetler.writeUInt32LE(imlec, i * 4);
    const metin = dizgeler[i];
    const icerik = Buffer.from(metin, 'utf16le');
    const uzunluk = Buffer.alloc(2);
    uzunluk.writeUInt16LE(metin.length, 0);
    const son = Buffer.from([0x00, 0x00]);
    parcalar.push(uzunluk, icerik, son);
    imlec += 2 + icerik.length + 2;
  }

  const hamDizgeVeri = Buffer.concat(parcalar);
  const dolgu = (4 - (hamDizgeVeri.length % 4)) % 4;
  const hizaliDizgeVeri = Buffer.concat([hamDizgeVeri, Buffer.alloc(dolgu, 0)]);

  const stilBaslangic = stilSayisi > 0 ? dizgeBaslangic + hizaliDizgeVeri.length : 0;
  const stilDizin = Buffer.alloc(stilSayisi * 4, 0);
  const toplamBoy = dizgeBaslangic + hizaliDizgeVeri.length + stilVerisi.length;

  const baslik = Buffer.alloc(baslikBoy);
  baslik.writeUInt16LE(RES_STRING_POOL_TYPE, 0);
  baslik.writeUInt16LE(baslikBoy, 2);
  baslik.writeUInt32LE(toplamBoy, 4);
  baslik.writeUInt32LE(dizgeler.length, 8);
  baslik.writeUInt32LE(stilSayisi, 12);
  baslik.writeUInt32LE(bayraklar, 16);
  baslik.writeUInt32LE(dizgeBaslangic, 20);
  baslik.writeUInt32LE(stilBaslangic, 24);

  return Buffer.concat([baslik, ofsetler, stilDizin, hizaliDizgeVeri, stilVerisi]);
}

function manifestNitelikleriniBul(tampon, dizgeler, kaynakKimlikler) {
  const baslikBoy = tampon.readUInt16LE(2);
  let imlec = baslikBoy;
  while (imlec < tampon.length) {
    const tur = tampon.readUInt16LE(imlec);
    const bolumBoy = tampon.readUInt32LE(imlec + 4);
    if (tur === RES_XML_START_ELEMENT_TYPE) {
      const adIndeks = tampon.readUInt32LE(imlec + 20);
      if (dizgeler[adIndeks] === 'manifest') {
        const nitelikBas = tampon.readUInt16LE(imlec + 24);
        const nitelikBoy = tampon.readUInt16LE(imlec + 26);
        const nitelikSayisi = tampon.readUInt16LE(imlec + 28);
        let surumKoduOfset = -1;
        let surumAdiDizgeIndeks = -1;

        for (let i = 0; i < nitelikSayisi; i++) {
          const aOff = imlec + 16 + nitelikBas + i * nitelikBoy;
          const attrAdIdx = tampon.readUInt32LE(aOff + 4);
          const attrAd = dizgeler[attrAdIdx];
          const resId = kaynakKimlikler[attrAdIdx] || 0;
          if (attrAd === 'versionCode' || resId === ATTR_RES_VERSION_CODE) {
            surumKoduOfset = aOff;
          } else if (attrAd === 'versionName' || resId === ATTR_RES_VERSION_NAME) {
            const rawIdx = tampon.readInt32LE(aOff + 8);
            const valData = tampon.readUInt32LE(aOff + 16);
            surumAdiDizgeIndeks = rawIdx >= 0 ? rawIdx : valData;
          }
        }
        return { surumKoduOfset, surumAdiDizgeIndeks };
      }
    }
    imlec += bolumBoy;
  }
  throw new Error('İkili AndroidManifest.xml içinde <manifest> düğümü bulunamadı.');
}

export function ikiliManifestSurumuGuncelle(axmlTampon, surumKodu, surumAdi) {
  if (axmlTampon.readUInt16LE(0) !== 0x0003) {
    throw new Error('Geçersiz ikili AndroidManifest.xml biçimi.');
  }

  const kokBaslikBoy = axmlTampon.readUInt16LE(2);
  let imlec = kokBaslikBoy;
  let havuzOfset = -1;
  let havuz = null;
  const kaynakKimlikler = [];

  while (imlec < axmlTampon.length) {
    const tur = axmlTampon.readUInt16LE(imlec);
    const chHdr = axmlTampon.readUInt16LE(imlec + 2);
    const chSz = axmlTampon.readUInt32LE(imlec + 4);
    if (tur === RES_STRING_POOL_TYPE && havuzOfset < 0) {
      havuzOfset = imlec;
      havuz = dizgeHavuzunuCoz(axmlTampon, imlec);
    } else if (tur === 0x0180) {
      const adet = (chSz - chHdr) / 4;
      for (let i = 0; i < adet; i++) {
        kaynakKimlikler.push(axmlTampon.readUInt32LE(imlec + chHdr + i * 4));
      }
    }
    imlec += chSz;
  }

  if (!havuz || havuzOfset < 0) {
    throw new Error('AndroidManifest.xml dizge havuzu bulunamadı.');
  }

  const { surumAdiDizgeIndeks } = manifestNitelikleriniBul(axmlTampon, havuz.dizgeler, kaynakKimlikler);
  if (surumAdiDizgeIndeks >= 0) {
    havuz.dizgeler[surumAdiDizgeIndeks] = String(surumAdi);
  }

  const yeniHavuz = dizgeHavuzunuOlustur(
    havuz.dizgeler,
    havuz.bayraklar,
    havuz.stilSayisi,
    havuz.stilVerisi
  );

  const onceki = axmlTampon.subarray(0, havuzOfset);
  const sonraki = axmlTampon.subarray(havuzOfset + havuz.bolumBoy);
  const birlesik = Buffer.concat([onceki, yeniHavuz, sonraki]);
  birlesik.writeUInt32LE(birlesik.length, 4);

  const { surumKoduOfset } = manifestNitelikleriniBul(birlesik, havuz.dizgeler, kaynakKimlikler);
  if (surumKoduOfset >= 0) {
    birlesik[surumKoduOfset + 15] = 0x10;
    birlesik.writeUInt32LE(Number(surumKodu) >>> 0, surumKoduOfset + 16);
  }

  return birlesik;
}

export function kaynakManifestSurumuGuncelle(manifestYolu, surumKodu, surumAdi) {
  if (!fs.existsSync(manifestYolu)) return;
  const mevcut = fs.readFileSync(manifestYolu, 'utf8');
  const guncel = mevcut
    .replace(/android:versionCode="[^"]*"/, `android:versionCode="${surumKodu}"`)
    .replace(/android:versionName="[^"]*"/, `android:versionName="${surumAdi}"`);
  if (guncel !== mevcut) {
    fs.writeFileSync(manifestYolu, guncel, 'utf8');
  }
}
