export interface Brand {
  id: string;
  name: string;
  logoUrl: string;
}

export interface PhoneModel {
  id: string;
  brandId: string;
  modelName: string;
  lcdScreenCode: string;
  imageUrl?: string;
  batteryImageUrl?: string;
  icChipCode?: string;
  screenProtectorCode?: string;
  batteryCode?: string;
  fpcPins?: string;
  displayType?: string;
  screenSize?: string;
  alternativeNames?: string;
  repairDifficulty?: 'Easy' | 'Medium' | 'Hard' | 'سهل' | 'متوسط' | 'صعب';
  touchIcModel?: string;
}

export function getCategoryCode(model: PhoneModel, category: string): string {
  switch (category) {
    case 'LCD':
      return model.lcdScreenCode;
    case 'IC':
      return model.icChipCode || `${model.lcdScreenCode.replace('-LCD', '')}-IC`;
    case 'SCREEN_PROTECTOR':
      return model.screenProtectorCode || `${model.lcdScreenCode.replace('-LCD', '')}-GLASS`;
    case 'BATTERY':
      return model.batteryCode || `${model.lcdScreenCode.replace('-LCD', '')}-BATT`;
    default:
      return model.lcdScreenCode;
  }
}

export function formatDisplayCode(code: string, language: 'en' | 'ar'): string {
  if (!code) return '';
  const mapping: { [key: string]: string } = {
    'SAM-A02S-LCD': 'Samsung A02s / A03 / A03s / A04e / M03s / M04 / F04',
    'SAM-A12-LCD': 'Samsung A12 / A32 5G / A02 / A04s / M12 / M02 (A125F/A127F)',
    'XIA-14C-LCD': 'Redmi 14C 4G/5G / 14R / A3 Pro / Poco C75 / 14C S 5G',
    'XIA-RA3-LCD': 'Redmi A3 4G/5G / A3X / A3X India / Poco C61',
    'OPPO-C30_C31-LCD': 'Realme C30 / C31 / C30s / C33 / Narzo 50i Prime',
    'UNI-X6515-LCD': 'X6515 / X6516 / X6517 / X663 / X669 / 669*C*D',
    'UNI-X6531-LCD': 'X6531 / X6532 / X6720 / LK 5',
    'UNI-X6816-LCD': 'X6816 / X6825 / LG 6',
    'UNI-X6525-LCD': 'X6525 / X6528',
    'UNI-X688-LCD': 'X688',
    'UNI-X650-LCD': 'X650',
    'UNI-X653-LCD': 'X653 / BB4K',
    'UNI-KE5-LCD': 'KE5',
    'UNI-X657-LCD': 'X657',
    'UNI-X668-LCD': 'X668 / BE8',
    'UNI-X682-LCD': 'X682',
    'UNI-X689-LCD': 'X689',
    'UNI-KG6K-LCD': 'KG6K / X6511',
    'UNI-X6812-LCD': 'X6812 / X6815 / X6827 / CG 7',
    'UNI-X693-LCD': 'X693 / X697',
    'UNI-LC7-LCD': 'LC7',
    'UNI-X680-LCD': 'X680',
    'UNI-X6512-LCD': 'X6512',
    'UNI-X6511-LCD': 'X6511',
    'UNI-X660-LCD': 'X660',
    'UNI-RLM-C55-LCD': 'Realme C55 / C67 / Oppo A58 / A79 / A98 / OnePlus Nord N30',
    'BN5X': 'BN5X (Redmi 14C / Poco C75 / Redmi A3 Pro)',
    'BN56-BN5F-BN5G': 'BN56-BN5F-BN5G (Redmi 9A, 9C, A1, A2, 10A, Poco C3 / C31)',
    'BN46': 'BN46 (Redmi Note 8, Note 8T, Note 6 / Pro, Redmi 7)',
    'GGL-PX9_9PRO-GLASS': 'Google Pixel 9 / Pixel 9 Pro',
    'GGL-PX9_9PRO-BATT': 'Google Pixel 9 / Pixel 9 Pro',
    'IPA-12_12PRO-OLED': 'iPhone 12 / iPhone 12 Pro (Screen)',
    'IPA-12_12PRO-GLASS': 'iPhone 12 / iPhone 12 Pro (Screen Protector)',
    'IPA-13_14-GLASS': 'iPhone 13 / 13 Pro / 14 (Screen Protector)',
    'IPA-13PM_14PLUS-GLASS': 'iPhone 13 Pro Max / 14 Plus (Screen Protector)',
    'IPA-14PRO_15-GLASS': 'iPhone 14 Pro / iPhone 15 (Screen Protector)',
    'IPA-14PROM_15PLUS-GLASS': 'iPhone 14 Pro Max / iPhone 15 Plus (Screen Protector)',
    'SAM-S25_S25P-GLASS': 'Samsung Galaxy S25 / S25+ (Screen Protector)',
    'SAM-S24_S23-GLASS': 'Samsung Galaxy S24 / S23 (Screen Protector)',
    'SAM-S24P_S23P-GLASS': 'Samsung Galaxy S24+ / S23+ (Screen Protector)',
    'XIA-N14P-GLASS': 'Redmi Note 14 Pro / Note 14 Pro+ (Screen Protector)',
    'OPP-A18-LCD': 'Oppo A18 / A38 (CPH2591, CPH2579)',
    'XIA-R13C-LCD': 'Redmi 13C / Poco C65',
    'UNI-SPK20_HOT40-LCD': 'Tecno Spark 20 / Spark 20 Pro / Infinix Hot 40 / Hot 40 Pro',
    'IPA-7_8_SE-LCD': 'iPhone 7 / iPhone 8 / iPhone SE 2020 / iPhone SE 2022',
    'IPA-7P_8P-LCD': 'iPhone 7 Plus / iPhone 8 Plus',
    'IPA-X_XS-OLED': 'iPhone X / iPhone XS',
    'IPA-XR_11-LCD': 'iPhone XR / iPhone 11',
    'IPA-11P_XSM-OLED': 'iPhone 11 Pro / iPhone XS Max',
    'IPA-16P_16PM-OLED': 'iPhone 16 Pro / iPhone 16 Pro Max',
    'OPP-A3S_RLM_C1-LCD': 'Oppo A3s / Oppo A5 / Realme C1 / Realme 2',
    'OPP-A5S_A12-LCD': 'Oppo A5s / Oppo A7 / Oppo A12 / Oppo A11k / Realme 3 / Realme C2',
    'OPP-A53_A32-LCD': 'Oppo A53 / Oppo A32 / Oppo A33 (90Hz)',
    'SAM-J7PRIME-LCD': 'Samsung Galaxy J7 Prime / On7 2016 (G610F / G610M)',
    'SAM-J5PRIME-LCD': 'Samsung Galaxy J5 Prime / On5 2016 (G570F)',
    'SAM-GRANDPRIME-LCD': 'Samsung Galaxy Grand Prime Plus (G532F / G530)',
    'SAM-A50_A30_A20-AMOLED': 'Samsung Galaxy A50 / A30s / A30 / A20 (OLED 6.4")',
    'SAM-A51_A50S-AMOLED': 'Samsung Galaxy A51 4G / A50s',
    'SAM-A54_A55-AMOLED': 'Samsung Galaxy A54 5G / Galaxy A55 5G',
    'SAM-S24U_S23U-GLASS': 'Samsung Galaxy S24 Ultra / Galaxy S23 Ultra',
    'XIA-RN8_8T-LCD': 'Xiaomi Redmi Note 8 / Redmi Note 8T',
    'XIA-RN7_7P-LCD': 'Xiaomi Redmi Note 7 / Redmi Note 7 Pro',
    'XIA-RN13_12-AMOLED': 'Xiaomi Redmi Note 13 4G / Redmi Note 12 4G',
    'HW-NOVA3I-LCD': 'Huawei Nova 3i / P Smart Plus',
    'HW-Y7_2019-LCD': 'Huawei Y7 2019 / Y7 Prime / Y7 Pro 2019',
    'HW-Y6_2019-LCD': 'Huawei Y6 2019 / Y6 Prime 2019 / Y6s / Honor 8A',
    'HON-X7B_HON90L-LCD': 'Honor X7b / Honor 90 Lite'
  };
  
  if (mapping[code]) {
    return `${language === 'ar' ? 'توافق: ' : 'Universal: '}${mapping[code]}`;
  }
  return code;
}

export interface CommunitySuggestion {
  id: string;
  brand: string;
  model: string;
  suggestedCompatibleCode: string;
  likesCount: number;
  dislikesCount: number;
  isApproved: boolean;
  imageUrl?: string;
}

export const brands: Brand[] = [
  { id: 'b1', name: 'Samsung', logoUrl: '/brands/samsung.svg' },
  { id: 'b2', name: 'Apple', logoUrl: '/brands/apple.svg' },
  { id: 'b3', name: 'Huawei', logoUrl: '/brands/huawei.svg' },
  { id: 'b4', name: 'Xiaomi', logoUrl: '/brands/xiaomi.svg' },
  { id: 'b5', name: 'Oppo', logoUrl: '/brands/oppo.svg' },
  { id: 'b6', name: 'Vivo', logoUrl: '/brands/vivo.svg' },
  { id: 'b7', name: 'Realme', logoUrl: '/brands/realme.svg' },
  { id: 'b8', name: 'Infinix', logoUrl: '/brands/infinix.svg' },
  { id: 'b9', name: 'Tecno', logoUrl: '/brands/tecno.svg' },
  { id: 'b10', name: 'Itel', logoUrl: '/brands/itel.svg' },
  { id: 'b11', name: 'HONOR', logoUrl: '/brands/honor.svg' },
  { id: 'b12', name: 'OnePlus', logoUrl: '/brands/oneplus.svg' },
  { id: 'b13', name: 'Google', logoUrl: '/brands/google.svg' },
{ id: 'b14', name: 'ZTE', logoUrl: '/brands/zte.svg' },
];

export const phoneModels: PhoneModel[] = [
  // --- HONOR ---
  { id: 'h1', brandId: 'b11', modelName: 'Honor 10', lcdScreenCode: 'HON-10-LCD', imageUrl: '/models/h1.webp', batteryImageUrl: '/models/h1-battery.webp' },
  { id: 'h2', brandId: 'b11', modelName: 'Honor 10i', lcdScreenCode: 'HW-6.21-LCD', imageUrl: '/models/h2.webp', batteryImageUrl: '/models/h2-battery.webp' },
  { id: 'h3', brandId: 'b11', modelName: 'Honor 10 Lite', lcdScreenCode: 'HW-6.21-LCD', imageUrl: '/models/h2.webp', batteryImageUrl: '/models/h2-battery.webp' },
  { id: 'h4', brandId: 'b11', modelName: 'Honor 20i', lcdScreenCode: 'HW-6.21-LCD', imageUrl: '/models/h2.webp', batteryImageUrl: '/models/h2-battery.webp' },
  { id: 'h5', brandId: 'b11', modelName: 'Honor 8A', lcdScreenCode: 'HW-6.09-LCD', imageUrl: '/models/h5.webp', batteryImageUrl: '/models/h5-battery.webp' },
  { id: 'h6', brandId: 'b11', modelName: 'Honor 8S', lcdScreenCode: 'HW-5.71-LCD', imageUrl: '/models/h6.webp', batteryImageUrl: '/models/h6-battery.webp' },
  { id: 'h7', brandId: 'b11', modelName: 'Honor 8X', lcdScreenCode: 'HON-8X-LCD', imageUrl: '/models/h7.webp', batteryImageUrl: '/models/h7-battery.webp' },
  { id: 'h8', brandId: 'b11', modelName: 'Honor 7A 5.45', lcdScreenCode: 'HW-5.45-LCD', imageUrl: '/models/h8.webp', batteryImageUrl: '/models/h9-battery.webp' },
  { id: 'h9', brandId: 'b11', modelName: 'Honor 7s', lcdScreenCode: 'HW-5.45-LCD', imageUrl: '/models/h8.webp', batteryImageUrl: '/models/h9-battery.webp' },
  { id: 'h10', brandId: 'b11', modelName: 'Honor 9 Lite', lcdScreenCode: 'HUW-P-SMART-LCD', imageUrl: '/models/h10.webp', batteryImageUrl: '/models/h10-battery.webp' },
  { id: 'h11', brandId: 'b11', modelName: 'Honor X7a', lcdScreenCode: 'HON-X7A-LCD', imageUrl: '/models/h11.webp', batteryImageUrl: '/models/h11-battery.webp' },
  { id: 'h12', brandId: 'b11', modelName: 'Honor X8', lcdScreenCode: 'HON-X8-LCD', imageUrl: '/models/h12.webp', batteryImageUrl: '/models/h12-battery.webp' },
  { id: 'h13', brandId: 'b11', modelName: 'Honor 90 Lite', lcdScreenCode: 'HON-90L-LCD', imageUrl: '/models/h13.webp', batteryImageUrl: '/models/h13-battery.webp' },
  { id: 'h14', brandId: 'b11', modelName: 'Honor Magic 5 Lite', lcdScreenCode: 'HON-M5L-LCD', imageUrl: '/models/h14.webp', batteryImageUrl: '/models/h14-battery.webp' },

  // --- SAMSUNG ---
  { id: 'sa1', brandId: 'b1', modelName: 'Samsung A01 (A015F)', lcdScreenCode: 'SAM-A01-LCD', imageUrl: '/models/sa1.webp', batteryImageUrl: '/models/sa1-battery.webp' },
  { id: 'sa2', brandId: 'b1', modelName: 'Samsung A01 Core', lcdScreenCode: 'SAM-A01C-LCD', imageUrl: '/models/sa2.webp', batteryImageUrl: '/models/sa2-battery.webp' },
  { id: 'sa3', brandId: 'b1', modelName: 'Samsung A02 (A022F)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa4', brandId: 'b1', modelName: 'Samsung A02s (A025F)', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sa5', brandId: 'b1', modelName: 'Samsung A03 (A035F)', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sa6', brandId: 'b1', modelName: 'Samsung A03 Core (A032F)', lcdScreenCode: 'SAM-A03C-LCD', imageUrl: '/models/sa6.webp', batteryImageUrl: '/models/sa6-battery.webp' },
  { id: 'sa7', brandId: 'b1', modelName: 'Samsung A03s (A037F)', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sa8', brandId: 'b1', modelName: 'Samsung A04 (A045F)', lcdScreenCode: 'SAM-A04-LCD', imageUrl: '/models/sa8.webp', batteryImageUrl: '/models/sa8-battery.webp' },
  { id: 'sa9', brandId: 'b1', modelName: 'Samsung A04e (A042F)', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sa10', brandId: 'b1', modelName: 'Samsung A04s (A047F)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa11', brandId: 'b1', modelName: 'Samsung A05 (A055F)', lcdScreenCode: 'SAM-A05-LCD', imageUrl: '/models/sa11.webp', batteryImageUrl: '/models/sa11-battery.webp' },
  { id: 'sa12', brandId: 'b1', modelName: 'Samsung A05s (A057F)', lcdScreenCode: 'SAM-A05S-LCD' , imageUrl: '/models/sa12.webp', batteryImageUrl: '/models/sa12-battery.webp' },
  { id: 'sa13', brandId: 'b1', modelName: 'Samsung A10 (A105F)', lcdScreenCode: 'SAM-A10-LCD', imageUrl: '/models/sa13.webp', batteryImageUrl: '/models/sa13-battery.webp' },
  { id: 'sa14', brandId: 'b1', modelName: 'Samsung A10s (A107F)', lcdScreenCode: 'SAM-A10S-LCD', imageUrl: '/models/sa14.webp', batteryImageUrl: '/models/sa14-battery.webp' },
  { id: 'sa15', brandId: 'b1', modelName: 'Samsung A11 (A115F)', lcdScreenCode: 'SAM-A11-LCD', imageUrl: '/models/sa15.webp', batteryImageUrl: '/models/sa15-battery.webp' },
  { id: 'sa16', brandId: 'b1', modelName: 'Samsung A12 (A125F)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa17', brandId: 'b1', modelName: 'Samsung A12 Nacho (A127F)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa18', brandId: 'b1', modelName: 'Samsung A13 4G (A135F)', lcdScreenCode: 'SAM-A13-LCD', imageUrl: '/models/sa18.webp', batteryImageUrl: '/models/sa18-battery.webp' },
  { id: 'sa19', brandId: 'b1', modelName: 'Samsung A13 5G (A136B)', lcdScreenCode: 'SAM-A13C-LCD', imageUrl: '/models/sa19.webp', batteryImageUrl: '/models/sa19-battery.webp' },
  { id: 'sa20', brandId: 'b1', modelName: 'Samsung A14 4G (A145F)', lcdScreenCode: 'SAM-A14-LCD', imageUrl: '/models/sa20.webp', batteryImageUrl: '/models/sa20-battery.webp' },
  { id: 'sa21', brandId: 'b1', modelName: 'Samsung A14 5G (A146B)', lcdScreenCode: 'SAM-A14-LCD', imageUrl: '/models/sa20.webp', batteryImageUrl: '/models/sa20-battery.webp' },
  { id: 'sa22', brandId: 'b1', modelName: 'Samsung A15 4G/5G', lcdScreenCode: 'SAM-A15-AMOLED', imageUrl: '/models/sa22.webp', batteryImageUrl: '/models/sa22-battery.webp' },
  { id: 'sa23', brandId: 'b1', modelName: 'Samsung A20 (A205F)', lcdScreenCode: 'SAM-A20-AMOLED', imageUrl: '/models/sa23.webp', batteryImageUrl: '/models/sa23-battery.webp' },
  { id: 'sa24', brandId: 'b1', modelName: 'Samsung A20e', lcdScreenCode: 'SAM-A20E-LCD', imageUrl: '/models/sa24.webp', batteryImageUrl: '/models/sa24-battery.webp' },
  { id: 'sa25', brandId: 'b1', modelName: 'Samsung A20s (A207F)', lcdScreenCode: 'SAM-A20S-LCD', imageUrl: '/models/sa25.webp', batteryImageUrl: '/models/sa25-battery.webp' },
  { id: 'sa26', brandId: 'b1', modelName: 'Samsung A21s (A217F)', lcdScreenCode: 'SAM-A21S-LCD' , imageUrl: '/models/sa26.webp', batteryImageUrl: '/models/sa26-battery.webp' },
  { id: 'sa27', brandId: 'b1', modelName: 'Samsung A22 4G (A225F)', lcdScreenCode: 'SAM-A22-AMOLED', imageUrl: '/models/sa27.webp', batteryImageUrl: '/models/sa27-battery.webp' },
  { id: 'sa28', brandId: 'b1', modelName: 'Samsung A22 5G (A226B)', lcdScreenCode: 'SAM-A22-LCD', imageUrl: '/models/sa28.webp', batteryImageUrl: '/models/sa28-battery.webp' },
  { id: 'sa29', brandId: 'b1', modelName: 'Samsung A23 4G (A235F)', lcdScreenCode: 'SAM-A23-LCD', imageUrl: '/models/sa29.webp', batteryImageUrl: '/models/sa29-battery.webp' },
  { id: 'sa30', brandId: 'b1', modelName: 'Samsung A23 5G (A236B)', lcdScreenCode: 'SAM-A23-LCD', imageUrl: '/models/sa29.webp', batteryImageUrl: '/models/sa29-battery.webp' },
  { id: 'sa31', brandId: 'b1', modelName: 'Samsung A24 4G (A245F)', lcdScreenCode: 'SAM-A24-AMOLED', imageUrl: '/models/sa31.webp', batteryImageUrl: '/models/sa31-battery.webp' },
  { id: 'sa32', brandId: 'b1', modelName: 'Samsung A25 5G (A256B)', lcdScreenCode: 'SAM-A25-AMOLED', imageUrl: '/models/sa32.webp', batteryImageUrl: '/models/sa32-battery.webp' },
  { id: 'sa33', brandId: 'b1', modelName: 'Samsung A30 (A305F)', lcdScreenCode: 'SAM-A30-AMOLED', imageUrl: '/models/sa34.webp', batteryImageUrl: '/models/sa33-battery.webp' },
  { id: 'sa34', brandId: 'b1', modelName: 'Samsung A30s (A307F)', lcdScreenCode: 'SAM-A30-AMOLED' , imageUrl: '/models/sa34.webp', batteryImageUrl: '/models/sa33-battery.webp' },
  { id: 'sa35', brandId: 'b1', modelName: 'Samsung A31 (A315F)', lcdScreenCode: 'SAM-A31-AMOLED', imageUrl: '/models/sa35.webp', batteryImageUrl: '/models/sa35-battery.webp' },
  { id: 'sa36', brandId: 'b1', modelName: 'Samsung A32 4G (A325F)', lcdScreenCode: 'SAM-A32-AMOLED', imageUrl: '/models/sa36.webp', batteryImageUrl: '/models/sa36-battery.webp' },
  { id: 'sa37', brandId: 'b1', modelName: 'Samsung A32 5G (A326B)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa38', brandId: 'b1', modelName: 'Samsung A33 5G (A336B)', lcdScreenCode: 'SAM-A33-AMOLED', imageUrl: '/models/sa38.webp', batteryImageUrl: '/models/sa38-battery.webp' },
  { id: 'sa39', brandId: 'b1', modelName: 'Samsung A34 5G (A346B)', lcdScreenCode: 'SAM-A34-AMOLED', imageUrl: '/models/sa39.webp', batteryImageUrl: '/models/sa39-battery.webp' },
  { id: 'sa40', brandId: 'b1', modelName: 'Samsung A35 5G (A356B)', lcdScreenCode: 'SAM-A35-AMOLED', imageUrl: '/models/sa40.webp', batteryImageUrl: '/models/sa40-battery.webp' },
  { id: 'sa41', brandId: 'b1', modelName: 'Samsung A50 (A505F)', lcdScreenCode: 'SAM-A50-AMOLED', imageUrl: '/models/sa41.webp', batteryImageUrl: '/models/sa41-battery.webp' },
  { id: 'sa42', brandId: 'b1', modelName: 'Samsung A51 4G (A515F)', lcdScreenCode: 'SAM-A51-AMOLED', imageUrl: '/models/sa42.webp', batteryImageUrl: '/models/sa42-battery.webp' },
  { id: 'sa43', brandId: 'b1', modelName: 'Samsung A51 5G (A516B)', lcdScreenCode: 'SAM-A51-AMOLED', imageUrl: '/models/sa42.webp', batteryImageUrl: '/models/sa42-battery.webp' },
  { id: 'sa44', brandId: 'b1', modelName: 'Samsung A52 4G/5G', lcdScreenCode: 'SAM-A52-AMOLED', imageUrl: '/models/sa44.webp', batteryImageUrl: '/models/sa44-battery.webp' },
  { id: 'sa45', brandId: 'b1', modelName: 'Samsung A52s 5G (A528B)', lcdScreenCode: 'SAM-A52-AMOLED', imageUrl: '/models/sa44.webp', batteryImageUrl: '/models/sa44-battery.webp' },
  { id: 'sa46', brandId: 'b1', modelName: 'Samsung A53 5G (A536B)', lcdScreenCode: 'SAM-A53-AMOLED', imageUrl: '/models/sa46.webp', batteryImageUrl: '/models/sa46-battery.webp' },
  { id: 'sa47', brandId: 'b1', modelName: 'Samsung A54 5G (A546B)', lcdScreenCode: 'SAM-A54-AMOLED', imageUrl: '/models/sa47.webp', batteryImageUrl: '/models/sa47-battery.webp' },
  { id: 'sa48', brandId: 'b1', modelName: 'Samsung A55 5G (A556B)', lcdScreenCode: 'SAM-A55-AMOLED', imageUrl: '/models/sa48.webp', batteryImageUrl: '/models/sa48-battery.webp' },
  { id: 'sa49', brandId: 'b1', modelName: 'Samsung A70 (A705F)', lcdScreenCode: 'SAM-A70-AMOLED', imageUrl: '/models/sa49.webp', batteryImageUrl: '/models/sa49-battery.webp' },
  { id: 'sa50', brandId: 'b1', modelName: 'Samsung A71 4G (A715F)', lcdScreenCode: 'SAM-A71-AMOLED', imageUrl: '/models/sam_a71.webp', batteryImageUrl: '/models/sam_a71-battery.webp' },
  { id: 'sa51', brandId: 'b1', modelName: 'Samsung A72 4G/5G (A725F)', lcdScreenCode: 'SAM-A72-AMOLED', imageUrl: '/models/sa51.webp', batteryImageUrl: '/models/sa51-battery.webp' },
  { id: 'sa52', brandId: 'b1', modelName: 'Samsung A73 5G (A736B)', lcdScreenCode: 'SAM-A73-AMOLED', imageUrl: '/models/sa52.webp', batteryImageUrl: '/models/sa52-battery.webp' },
  { id: 'sa53', brandId: 'b1', modelName: 'Samsung M10 (M105F)', lcdScreenCode: 'SAM-A10-LCD', imageUrl: '/models/sa13.webp', batteryImageUrl: '/models/sa13-battery.webp' },
  { id: 'sa54', brandId: 'b1', modelName: 'Samsung M11 (M115F)', lcdScreenCode: 'SAM-A11-LCD', imageUrl: '/models/sa15.webp', batteryImageUrl: '/models/sa15-battery.webp' },
  { id: 'sa55', brandId: 'b1', modelName: 'Samsung M12 (M127F)', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'sa56', brandId: 'b1', modelName: 'Samsung M20 (M205F)', lcdScreenCode: 'SAM-M20-LCD', imageUrl: '/models/sa56.webp', batteryImageUrl: '/models/sa56-battery.webp' },
  { id: 'sa57', brandId: 'b1', modelName: 'Samsung M21 (M215F)', lcdScreenCode: 'SAM-M21-AMOLED', imageUrl: '/models/sa57.webp', batteryImageUrl: '/models/sa57-battery.webp' },
  { id: 'sa58', brandId: 'b1', modelName: 'Samsung M30 (M305F)', lcdScreenCode: 'SAM-M30-AMOLED', imageUrl: '/models/sa59.webp', batteryImageUrl: '/models/sa58-battery.webp' },
  { id: 'sa59', brandId: 'b1', modelName: 'Samsung M30s (M307F)', lcdScreenCode: 'SAM-M30-AMOLED' , imageUrl: '/models/sa59.webp', batteryImageUrl: '/models/sa58-battery.webp' },
  { id: 'sa60', brandId: 'b1', modelName: 'Samsung M31 (M315F)', lcdScreenCode: 'SAM-M31-AMOLED', imageUrl: '/models/sa60.webp', batteryImageUrl: '/models/sa60-battery.webp' },
  { id: 'sa61', brandId: 'b1', modelName: 'Samsung M31s (M317F)', lcdScreenCode: 'SAM-M31S-AMOLED', imageUrl: '/models/sa61.webp', batteryImageUrl: '/models/sa61-battery.webp' },
  { id: 'sa62', brandId: 'b1', modelName: 'Samsung M51 (M515F)', lcdScreenCode: 'SAM-M51-AMOLED', imageUrl: '/models/sa62.webp', batteryImageUrl: '/models/sa62-battery.webp' },

  // --- SAMSUNG HIGH-END SERIES ---
  { id: 'sa_s23', brandId: 'b1', modelName: 'Samsung Galaxy S23', lcdScreenCode: 'SAM-S23-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.1 inches', alternativeNames: 'SM-S911B', screenProtectorCode: 'SAM-S24_S23-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/sa_s23.webp', batteryImageUrl: '/models/sa_s23-battery.webp' },
  { id: 'sa_s23_plus', brandId: 'b1', modelName: 'Samsung Galaxy S23+', lcdScreenCode: 'SAM-S23P-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.6 inches', alternativeNames: 'SM-S916B', screenProtectorCode: 'SAM-S24P_S23P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/sa_s23_plus.webp', batteryImageUrl: '/models/sa_s23_plus-battery.webp' },
  { id: 'sa_s23_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S23 Ultra', lcdScreenCode: 'SAM-S23U-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.8 inches', alternativeNames: 'SM-S918B', repairDifficulty: 'صعب', imageUrl: '/models/sa_s23_ultra.webp', batteryImageUrl: '/models/sa_s23_ultra-battery.webp' },

  { id: 'sa_s24', brandId: 'b1', modelName: 'Samsung Galaxy S24', lcdScreenCode: 'SAM-S24-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.2 inches', alternativeNames: 'SM-S921B', screenProtectorCode: 'SAM-S24_S23-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sa_s24.webp', batteryImageUrl: '/models/sa_s24-battery.webp' },
  { id: 'sa_s24_plus', brandId: 'b1', modelName: 'Samsung Galaxy S24+', lcdScreenCode: 'SAM-S24P-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.7 inches', alternativeNames: 'SM-S926B', screenProtectorCode: 'SAM-S24P_S23P-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sa_s24_plus.webp', batteryImageUrl: '/models/sa_s24_plus-battery.webp' },
  { id: 'sa_s24_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S24 Ultra', lcdScreenCode: 'SAM-S24U-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.8 inches', alternativeNames: 'SM-S928B', repairDifficulty: 'صعب' , imageUrl: '/models/sa_s24_ultra.webp', batteryImageUrl: '/models/sa_s24_ultra-battery.webp' },

  { id: 'sa_s25', brandId: 'b1', modelName: 'Samsung Galaxy S25', lcdScreenCode: 'SAM-S25-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.2 inches', alternativeNames: 'SM-S931B', screenProtectorCode: 'SAM-S25_S25P-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sa_s25.webp', batteryImageUrl: '/models/sa_s25-battery.webp' },
  { id: 'sa_s25_plus', brandId: 'b1', modelName: 'Samsung Galaxy S25+', lcdScreenCode: 'SAM-S25P-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.7 inches', alternativeNames: 'SM-S936B', screenProtectorCode: 'SAM-S25_S25P-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sa_s25_plus.webp', batteryImageUrl: '/models/sa_s25_plus-battery.webp' },
  { id: 'sa_s25_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S25 Ultra', lcdScreenCode: 'SAM-S25U-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.9 inches', alternativeNames: 'SM-S938B', repairDifficulty: 'صعب', imageUrl: '/models/sa_s25_ultra.webp', batteryImageUrl: '/models/sa_s25_ultra-battery.webp' },

  { id: 'sa_a16_5g', brandId: 'b1', modelName: 'Samsung Galaxy A16 5G', lcdScreenCode: 'SAM-A16-AMOLED', displayType: 'Super AMOLED (90Hz)', screenSize: '6.7 inches', alternativeNames: 'SM-A166B', repairDifficulty: 'سهل', imageUrl: '/models/sa_a16_5g.webp', batteryImageUrl: '/models/sa_a16_5g-battery.webp' },

  // --- APPLE ---
  { id: 'ap_x', brandId: 'b2', modelName: 'iPhone X', lcdScreenCode: 'IPA-X-OLED', displayType: 'Super Retina OLED', screenSize: '5.8 inches', alternativeNames: 'A1865, A1901', repairDifficulty: 'متوسط', imageUrl: '/models/ap_x.webp', batteryImageUrl: '/models/ap_x-battery.webp' },
  { id: 'ap_xs', brandId: 'b2', modelName: 'iPhone XS', lcdScreenCode: 'IPA-X-OLED', displayType: 'Super Retina OLED', screenSize: '5.8 inches', alternativeNames: 'A1920, A2097', repairDifficulty: 'متوسط', imageUrl: '/models/ap_x.webp', batteryImageUrl: '/models/ap_x-battery.webp' },
  { id: 'ap_xr', brandId: 'b2', modelName: 'iPhone XR', lcdScreenCode: 'IPA-XR-LCD', displayType: 'Liquid Retina IPS LCD', screenSize: '6.1 inches', alternativeNames: 'A1984, A2105', repairDifficulty: 'متوسط', imageUrl: '/models/ap_xr.webp', batteryImageUrl: '/models/ap_xr-battery.webp' },
  { id: 'ap_xs_max', brandId: 'b2', modelName: 'iPhone XS Max', lcdScreenCode: 'IPA-XSMAX-OLED', displayType: 'Super Retina OLED', screenSize: '6.5 inches', alternativeNames: 'A1921, A2101', repairDifficulty: 'متوسط', imageUrl: '/models/ap_xs_max.webp', batteryImageUrl: '/models/ap_xs_max-battery.webp' },
  
  { id: 'ap_11', brandId: 'b2', modelName: 'iPhone 11', lcdScreenCode: 'IPA-11-LCD', displayType: 'Liquid Retina IPS LCD', screenSize: '6.1 inches', alternativeNames: 'A2111, A2221', repairDifficulty: 'متوسط', imageUrl: '/models/ap_11.webp', batteryImageUrl: '/models/ap_11-battery.webp' },
  { id: 'ap_11_pro', brandId: 'b2', modelName: 'iPhone 11 Pro', lcdScreenCode: 'IPA-11PRO-OLED', displayType: 'Super Retina XDR OLED', screenSize: '5.8 inches', alternativeNames: 'A2160, A2215', repairDifficulty: 'متوسط', imageUrl: '/models/ap_11_pro.webp', batteryImageUrl: '/models/ap_11_pro-battery.webp' },
  { id: 'ap_11_pro_max', brandId: 'b2', modelName: 'iPhone 11 Pro Max', lcdScreenCode: 'IPA-11PROM-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.5 inches', alternativeNames: 'A2161, A2218', repairDifficulty: 'متوسط' , imageUrl: '/models/ap_11_pro_max.webp', batteryImageUrl: '/models/ap_11_pro_max-battery.webp' },

  { id: 'ap_12_mini', brandId: 'b2', modelName: 'iPhone 12 mini', lcdScreenCode: 'IPA-12MINI-OLED', displayType: 'Super Retina XDR OLED', screenSize: '5.4 inches', alternativeNames: 'A2176, A2399', repairDifficulty: 'صعب' , imageUrl: '/models/ap_12_mini.webp', batteryImageUrl: '/models/ap_12_mini-battery.webp' },
  { id: 'ap_12', brandId: 'b2', modelName: 'iPhone 12', lcdScreenCode: 'IPA-12_12PRO-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A2172, A2403', screenProtectorCode: 'IPA-12_12PRO-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_12.webp', batteryImageUrl: '/models/ap_12-battery.webp' },
  { id: 'ap_12_pro', brandId: 'b2', modelName: 'iPhone 12 Pro', lcdScreenCode: 'IPA-12_12PRO-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A2341, A2407', screenProtectorCode: 'IPA-12_12PRO-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_12.webp', batteryImageUrl: '/models/ap_12-battery.webp' },
  { id: 'ap_12_pro_max', brandId: 'b2', modelName: 'iPhone 12 Pro Max', lcdScreenCode: 'IPA-12PROM-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.7 inches', alternativeNames: 'A2342, A2411', repairDifficulty: 'متوسط', imageUrl: '/models/ap_12_pro_max.webp', batteryImageUrl: '/models/ap_12_pro_max-battery.webp' },

  { id: 'ap_13_mini', brandId: 'b2', modelName: 'iPhone 13 mini', lcdScreenCode: 'IPA-13MINI-OLED', displayType: 'Super Retina XDR OLED', screenSize: '5.4 inches', alternativeNames: 'A2481, A2628', repairDifficulty: 'صعب', imageUrl: '/models/ap_13_mini.webp', batteryImageUrl: '/models/ap_13_mini-battery.webp' },
  { id: 'ap_13', brandId: 'b2', modelName: 'iPhone 13', lcdScreenCode: 'IPA-13_14-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A2482, A2633', screenProtectorCode: 'IPA-13_14-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_14.webp', batteryImageUrl: '/models/ap_13-battery.webp' },
  { id: 'ap_13_pro', brandId: 'b2', modelName: 'iPhone 13 Pro', lcdScreenCode: 'IPA-13PRO-LTPO', displayType: 'Super Retina XDR OLED (120Hz)', screenSize: '6.1 inches', alternativeNames: 'A2483, A2638', screenProtectorCode: 'IPA-13_14-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_13_pro.webp', batteryImageUrl: '/models/ap_13_pro-battery.webp' },
  { id: 'ap_13_pro_max', brandId: 'b2', modelName: 'iPhone 13 Pro Max', lcdScreenCode: 'IPA-13PROM-LTPO', displayType: 'Super Retina XDR OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A2484, A2643', screenProtectorCode: 'IPA-13PM_14PLUS-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_13_pro_max.webp', batteryImageUrl: '/models/ap_13_pro_max-battery.webp' },

  { id: 'ap_14', brandId: 'b2', modelName: 'iPhone 14', lcdScreenCode: 'IPA-13_14-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A2649, A2882', screenProtectorCode: 'IPA-13_14-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/ap_14.webp', batteryImageUrl: '/models/ap_13-battery.webp' },
  { id: 'ap_14_plus', brandId: 'b2', modelName: 'iPhone 14 Plus', lcdScreenCode: 'IPA-14PLUS-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.7 inches', alternativeNames: 'A2632, A2886', screenProtectorCode: 'IPA-13PM_14PLUS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_14_plus.webp', batteryImageUrl: '/models/ap_14_plus-battery.webp' },
  { id: 'ap_14_pro', brandId: 'b2', modelName: 'iPhone 14 Pro', lcdScreenCode: 'IPA-14PRO-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.1 inches', alternativeNames: 'A2650, A2890', screenProtectorCode: 'IPA-14PRO_15-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_14_pro.webp', batteryImageUrl: '/models/ap_14_pro-battery.webp' },
  { id: 'ap_14_pro_max', brandId: 'b2', modelName: 'iPhone 14 Pro Max', lcdScreenCode: 'IPA-14PROM-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A2651, A2894', screenProtectorCode: 'IPA-14PROM_15PLUS-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_14_pro_max.webp', batteryImageUrl: '/models/ap_14_pro_max-battery.webp' },

  { id: 'ap_15', brandId: 'b2', modelName: 'iPhone 15', lcdScreenCode: 'IPA-15-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A2846, A3090', screenProtectorCode: 'IPA-14PRO_15-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/ap_15.webp', batteryImageUrl: '/models/ap_15-battery.webp' },
  { id: 'ap_15_plus', brandId: 'b2', modelName: 'iPhone 15 Plus', lcdScreenCode: 'IPA-15PLUS-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.7 inches', alternativeNames: 'A2847, A3094', screenProtectorCode: 'IPA-14PROM_15PLUS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_15_plus.webp', batteryImageUrl: '/models/ap_15_plus-battery.webp' },
  { id: 'ap_15_pro', brandId: 'b2', modelName: 'iPhone 15 Pro', lcdScreenCode: 'IPA-15PRO-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.1 inches', alternativeNames: 'A2848, A3102', screenProtectorCode: 'IPA-15PRO-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_15_pro.webp', batteryImageUrl: '/models/ap_15_pro-battery.webp' },
  { id: 'ap_15_pro_max', brandId: 'b2', modelName: 'iPhone 15 Pro Max', lcdScreenCode: 'IPA-15PROM-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A2849, A3106', screenProtectorCode: 'IPA-15PROM-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_15_pro_max.webp', batteryImageUrl: '/models/ap_15_pro_max-battery.webp' },

  { id: 'ap_16', brandId: 'b2', modelName: 'iPhone 16', lcdScreenCode: 'IPA-16-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A3081, A3287', screenProtectorCode: 'IPA-16-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_16.webp', batteryImageUrl: '/models/ap_16-battery.webp' },
  { id: 'ap_16_plus', brandId: 'b2', modelName: 'iPhone 16 Plus', lcdScreenCode: 'IPA-16PLUS-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.7 inches', alternativeNames: 'A3082, A3290', screenProtectorCode: 'IPA-16PLUS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_16_plus.webp', batteryImageUrl: '/models/ap_16_plus-battery.webp' },
  { id: 'ap_16_pro', brandId: 'b2', modelName: 'iPhone 16 Pro', lcdScreenCode: 'IPA-16PRO-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'A3083, A3293', screenProtectorCode: 'IPA-16PRO-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_16_pro.webp', batteryImageUrl: '/models/ap_16_pro-battery.webp' },
  { id: 'ap_16_pro_max', brandId: 'b2', modelName: 'iPhone 16 Pro Max', lcdScreenCode: 'IPA-16PROM-LTPO', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.9 inches', alternativeNames: 'A3084, A3296', screenProtectorCode: 'IPA-16PROM-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/ap_16_pro_max.webp', batteryImageUrl: '/models/ap_16_pro_max-battery.webp' },

  // --- HUAWEI ---
  { id: 'hw1', brandId: 'b3', modelName: 'Huawei Enjoy 7s', lcdScreenCode: 'HUW-P-SMART-LCD', imageUrl: '/models/h10.webp', batteryImageUrl: '/models/h10-battery.webp' },
  { id: 'hw2', brandId: 'b3', modelName: 'Huawei P Smart (2019)', lcdScreenCode: 'HW-6.21-LCD', imageUrl: '/models/h2.webp', batteryImageUrl: '/models/h2-battery.webp' },
  { id: 'hw3', brandId: 'b3', modelName: 'Huawei Y6 (2019)', lcdScreenCode: 'HW-6.09-LCD', imageUrl: '/models/h5.webp', batteryImageUrl: '/models/h5-battery.webp' },
  { id: 'hw4', brandId: 'b3', modelName: 'Huawei Y5 (2019)', lcdScreenCode: 'HW-5.71-LCD', imageUrl: '/models/h6.webp', batteryImageUrl: '/models/h6-battery.webp' },
  { id: 'hw5', brandId: 'b3', modelName: 'Huawei Y5 (2018)', lcdScreenCode: 'HW-5.45-LCD', imageUrl: '/models/h8.webp', batteryImageUrl: '/models/h9-battery.webp' },
  { id: 'hw6', brandId: 'b3', modelName: 'Huawei Y5 Prime (2018)', lcdScreenCode: 'HW-5.45-LCD', imageUrl: '/models/h8.webp', batteryImageUrl: '/models/h9-battery.webp' },
  { id: 'hw7', brandId: 'b3', modelName: 'Huawei P Smart Plus', lcdScreenCode: 'HUW-PS-PLUS-LCD', imageUrl: '/models/hw7.webp', batteryImageUrl: '/models/hw7-battery.webp' },
  { id: 'hw8', brandId: 'b3', modelName: 'Huawei Nova Lite (2017)', lcdScreenCode: 'HUW-P8L-LCD', imageUrl: '/models/hw8.webp', batteryImageUrl: '/models/hw8-battery.webp' },
  { id: 'hw9', brandId: 'b3', modelName: 'Huawei P20 Lite', lcdScreenCode: 'HUW-P20L-LCD', imageUrl: '/models/hw9.webp', batteryImageUrl: '/models/hw9-battery.webp' },
  { id: 'hw10', brandId: 'b3', modelName: 'Huawei P40 Lite', lcdScreenCode: 'HUW-P40L-LCD', imageUrl: '/models/hw10.webp', batteryImageUrl: '/models/hw22-battery.webp' },
  { id: 'hw11', brandId: 'b3', modelName: 'Huawei Y70', lcdScreenCode: 'HUW-Y70-LCD', imageUrl: '/models/hw11.webp', batteryImageUrl: '/models/hw11-battery.webp' },
  { id: 'hw12', brandId: 'b3', modelName: 'Huawei Y6 Pro (2019)', lcdScreenCode: 'HW-6.09-LCD', imageUrl: '/models/h5.webp', batteryImageUrl: '/models/h5-battery.webp' },
  { id: 'hw13', brandId: 'b3', modelName: 'Huawei Y6p', lcdScreenCode: 'HUW-Y6P-LCD', imageUrl: '/models/hw13.webp', batteryImageUrl: '/models/hw13-battery.webp' },
  { id: 'hw14', brandId: 'b3', modelName: 'Huawei Y6s (2019)', lcdScreenCode: 'HW-6.09-LCD', imageUrl: '/models/h5.webp', batteryImageUrl: '/models/h5-battery.webp' },
  { id: 'hw15', brandId: 'b3', modelName: 'Huawei Y7 (2018)', lcdScreenCode: 'HUW-Y7-LCD', imageUrl: '/models/hw17.webp', batteryImageUrl: '/models/hw15-battery.webp' },
  { id: 'hw16', brandId: 'b3', modelName: 'Huawei Y7 (2019)', lcdScreenCode: 'HUW-Y7-LCD', imageUrl: '/models/hw17.webp', batteryImageUrl: '/models/hw15-battery.webp' },
  { id: 'hw17', brandId: 'b3', modelName: 'Huawei Y7 Prime (2018)', lcdScreenCode: 'HUW-Y7-LCD' , imageUrl: '/models/hw17.webp', batteryImageUrl: '/models/hw15-battery.webp' },
  { id: 'hw18', brandId: 'b3', modelName: 'Huawei Y7P', lcdScreenCode: 'HUW-Y7P-LCD', imageUrl: '/models/hw18.webp' },
  { id: 'hw19', brandId: 'b3', modelName: 'Huawei Y7a', lcdScreenCode: 'HUW-Y7A-LCD', imageUrl: '/models/hw19.webp' },
  { id: 'hw20', brandId: 'b3', modelName: 'Huawei Y8p', lcdScreenCode: 'HUW-Y8P-OLED', imageUrl: '/models/hw20.webp', batteryImageUrl: '/models/hw20-battery.webp' },
  { id: 'hw21', brandId: 'b3', modelName: 'Huawei Y9 Prime (2019)', lcdScreenCode: 'HUW-Y9P-LCD', imageUrl: '/models/hw21.webp', batteryImageUrl: '/models/hw21-battery.webp' },
  { id: 'hw22', brandId: 'b3', modelName: 'Huawei Nova 7i', lcdScreenCode: 'HUW-P40L-LCD', imageUrl: '/models/hw10.webp', batteryImageUrl: '/models/hw22-battery.webp' },
  { id: 'hw23', brandId: 'b3', modelName: 'Huawei Nova 8i', lcdScreenCode: 'HUW-N8I-LCD', imageUrl: '/models/hw23.webp', batteryImageUrl: '/models/hw23-battery.webp' },
  { id: 'hw24', brandId: 'b3', modelName: 'Huawei Nova 9 SE', lcdScreenCode: 'HUW-N9SE-LCD', imageUrl: '/models/hw24.webp', batteryImageUrl: '/models/hw24-battery.webp' },
  { id: 'hw25', brandId: 'b3', modelName: 'Huawei Nova Y70', lcdScreenCode: 'HUW-Y70-LCD', imageUrl: '/models/hw11.webp', batteryImageUrl: '/models/hw11-battery.webp' },
  { id: 'hw26', brandId: 'b3', modelName: 'Huawei Nova Y90', lcdScreenCode: 'HUW-Y90-LCD', imageUrl: '/models/hw26.webp', batteryImageUrl: '/models/hw26-battery.webp' },
  { id: 'm7', brandId: 'b3', modelName: 'P30 Lite', lcdScreenCode: 'HUW-P30L-LCD', imageUrl: '/models/m7.webp', batteryImageUrl: '/models/m8-battery.webp' },
  { id: 'm8', brandId: 'b3', modelName: 'Nova 4e', lcdScreenCode: 'HUW-P30L-LCD', imageUrl: '/models/m7.webp', batteryImageUrl: '/models/m8-battery.webp' },

  // --- XIAOMI / REDMI ---
  { id: 'xi1', brandId: 'b4', modelName: 'Redmi 10 (2022)', lcdScreenCode: 'XIA-R10-LCD', imageUrl: '/models/xi1.webp', batteryImageUrl: '/models/xi1-battery.webp' },
  { id: 'xi2', brandId: 'b4', modelName: 'Redmi 10 5G', lcdScreenCode: 'XIA-R10-5G-LCD', imageUrl: '/models/xi2.webp', batteryImageUrl: '/models/xi2-battery.webp' },
  { id: 'xi3', brandId: 'b4', modelName: 'Redmi 10A', lcdScreenCode: 'XIA-R10A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi3.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi4', brandId: 'b4', modelName: 'Redmi 10C', lcdScreenCode: 'XIA-R10C-LCD', imageUrl: '/models/xi4.webp', batteryImageUrl: '/models/xi4-battery.webp' },
  { id: 'xi5', brandId: 'b4', modelName: 'Redmi 12 4G', lcdScreenCode: 'XIA-R12-LCD', imageUrl: '/models/xi5.webp', batteryImageUrl: '/models/xi5-battery.webp' },
  { id: 'xi6', brandId: 'b4', modelName: 'Redmi 12 5G', lcdScreenCode: 'XIA-R12-LCD', imageUrl: '/models/xi5.webp', batteryImageUrl: '/models/xi5-battery.webp' },
  { id: 'xi7', brandId: 'b4', modelName: 'Redmi 12C', lcdScreenCode: 'XIA-R12C-LCD', imageUrl: '/models/xi7.webp', batteryImageUrl: '/models/xi7-battery.webp' },
  { id: 'xi8', brandId: 'b4', modelName: 'Redmi 13C', lcdScreenCode: 'XIA-R13C-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'redmi 13c, 2310FPCA4G, lcd compatible redmi 13c', repairDifficulty: 'متوسط' , imageUrl: '/models/xi8.webp', batteryImageUrl: '/models/xi_poco_c65-battery.webp' },
  { id: 'xi_poco_c65', brandId: 'b4', modelName: 'Poco C65', lcdScreenCode: 'XIA-R13C-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'poco c65, 2310FPCA4G, lcd compatible poco c65', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_poco_c65.webp', batteryImageUrl: '/models/xi_poco_c65-battery.webp' },
  { id: 'xi9', brandId: 'b4', modelName: 'Redmi Note 10 4G', lcdScreenCode: 'XIA-N10-AMOLED' , imageUrl: '/models/xi9.webp', batteryImageUrl: '/models/xi31-battery.webp' },
  { id: 'xi10', brandId: 'b4', modelName: 'Redmi Note 10 5G', lcdScreenCode: 'XIA-N10-5G-LCD', imageUrl: '/models/xi10.webp', batteryImageUrl: '/models/xi10-battery.webp' },
  { id: 'xi11', brandId: 'b4', modelName: 'Redmi Note 10 Pro', lcdScreenCode: 'XIA-N10P-AMOLED', imageUrl: '/models/xi11.webp', batteryImageUrl: '/models/xi11-battery.webp' },
  { id: 'xi12', brandId: 'b4', modelName: 'Redmi Note 11 4G', lcdScreenCode: 'XIA-N11-AMOLED', imageUrl: '/models/xi12.webp', batteryImageUrl: '/models/xi13-battery.webp' },
  { id: 'xi13', brandId: 'b4', modelName: 'Redmi Note 11s', lcdScreenCode: 'XIA-N11-AMOLED', imageUrl: '/models/xi12.webp', batteryImageUrl: '/models/xi13-battery.webp' },
  { id: 'xi14', brandId: 'b4', modelName: 'Redmi Note 12 4G', lcdScreenCode: 'XIA-N12-AMOLED', imageUrl: '/models/xi14.webp', batteryImageUrl: '/models/xi14-battery.webp' },
  { id: 'xi15', brandId: 'b4', modelName: 'Redmi Note 12 Pro 5G', lcdScreenCode: 'XIA-N12P-OLED', imageUrl: '/models/xi15.webp', batteryImageUrl: '/models/xi15-battery.webp' },
  { id: 'xi16', brandId: 'b4', modelName: 'Redmi Note 12 5G', lcdScreenCode: 'XIA-N12-AMOLED', imageUrl: '/models/xi14.webp', batteryImageUrl: '/models/xi14-battery.webp' },
  { id: 'xi17', brandId: 'b4', modelName: 'Redmi Note 12 Pro 4G', lcdScreenCode: 'XIA-N12P-OLED', imageUrl: '/models/xi15.webp', batteryImageUrl: '/models/xi15-battery.webp' },
  { id: 'xi18', brandId: 'b4', modelName: 'Redmi Note 12s', lcdScreenCode: 'XIA-N12S-AMOLED', imageUrl: '/models/xi18.webp', batteryImageUrl: '/models/xi18-battery.webp' },
  { id: 'xi19', brandId: 'b4', modelName: 'Redmi Note 13 4G', lcdScreenCode: 'XIA-N13-AMOLED', imageUrl: '/models/xi19.webp', batteryImageUrl: '/models/xi19-battery.webp' },
  { id: 'xi20', brandId: 'b4', modelName: 'Redmi Note 13 5G', lcdScreenCode: 'XIA-N13-AMOLED', imageUrl: '/models/xi19.webp', batteryImageUrl: '/models/xi19-battery.webp' },
  { id: 'xi21', brandId: 'b4', modelName: 'Redmi Note 13 Pro 4G', lcdScreenCode: 'XIA-N13P-AMOLED', imageUrl: '/models/xi21.webp', batteryImageUrl: '/models/xi21-battery.webp' },
  { id: 'xi22', brandId: 'b4', modelName: 'Redmi Note 13 Pro 5G', lcdScreenCode: 'XIA-N13P-AMOLED', imageUrl: '/models/xi21.webp', batteryImageUrl: '/models/xi21-battery.webp' },
  { id: 'xi23', brandId: 'b4', modelName: 'Redmi Note 13 Pro Plus 5G', lcdScreenCode: 'XIA-N13PP-OLED', imageUrl: '/models/xi23.webp', batteryImageUrl: '/models/xi23-battery.webp' },
  { id: 'xi_n14', brandId: 'b4', modelName: 'Redmi Note 14 5G', lcdScreenCode: 'XIA-N14-OLED', displayType: 'OLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'Note 14 5G', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_n14.webp', batteryImageUrl: '/models/xi_n14-battery.webp' },
  { id: 'xi_n14p', brandId: 'b4', modelName: 'Redmi Note 14 Pro 5G', lcdScreenCode: 'XIA-N14P-OLED', displayType: 'OLED (120Hz, Curved)', screenSize: '6.67 inches', alternativeNames: 'Note 14 Pro', screenProtectorCode: 'XIA-N14P-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/xi_n14p.webp', batteryImageUrl: '/models/xi_n14p-battery.webp' },
  { id: 'xi_n14pp', brandId: 'b4', modelName: 'Redmi Note 14 Pro Plus 5G', lcdScreenCode: 'XIA-N14PP-OLED', displayType: 'OLED (120Hz, Curved)', screenSize: '6.67 inches', alternativeNames: 'Note 14 Pro+', screenProtectorCode: 'XIA-N14P-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/xi_n14pp.webp', batteryImageUrl: '/models/xi_n14pp-battery.webp' },
  { id: 'xi24', brandId: 'b4', modelName: 'Redmi Note 8 (2019)', lcdScreenCode: 'XIA-N8-LCD', batteryCode: 'BN46', imageUrl: '/models/xi24.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi25', brandId: 'b4', modelName: 'Redmi Note 8 Pro', lcdScreenCode: 'XIA-N8P-LCD', imageUrl: '/models/xi25.webp', batteryImageUrl: '/models/xi25-battery.webp' },
  { id: 'xi26', brandId: 'b4', modelName: 'Redmi Note 8T', lcdScreenCode: 'XIA-N8-LCD', batteryCode: 'BN46', imageUrl: '/models/xi24.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi27', brandId: 'b4', modelName: 'Redmi Note 9', lcdScreenCode: 'XIA-N9-LCD', imageUrl: '/models/xi27.webp', batteryImageUrl: '/models/xi27-battery.webp' },
  { id: 'xi28', brandId: 'b4', modelName: 'Redmi Note 9 Pro', lcdScreenCode: 'XIA-N9P-LCD', imageUrl: '/models/xi28.webp', batteryImageUrl: '/models/xi29-battery.webp' },
  { id: 'xi29', brandId: 'b4', modelName: 'Redmi Note 9s', lcdScreenCode: 'XIA-N9P-LCD', imageUrl: '/models/xi28.webp', batteryImageUrl: '/models/xi29-battery.webp' },
  { id: 'xi30', brandId: 'b4', modelName: 'Redmi Note 9T', lcdScreenCode: 'XIA-N9T-LCD', imageUrl: '/models/xi30.webp', batteryImageUrl: '/models/xi30-battery.webp' },
  { id: 'xi31', brandId: 'b4', modelName: 'Redmi Note 10s', lcdScreenCode: 'XIA-N10-AMOLED', imageUrl: '/models/xi9.webp', batteryImageUrl: '/models/xi31-battery.webp' },
  { id: 'xi32', brandId: 'b4', modelName: 'Redmi Note 11 5G', lcdScreenCode: 'XIA-N11-LCD', imageUrl: '/models/xi32.webp', batteryImageUrl: '/models/xi32-battery.webp' },
  { id: 'xi33', brandId: 'b4', modelName: 'Redmi Note 11 Pro 4G', lcdScreenCode: 'XIA-N11P-AMOLED', imageUrl: '/models/xi33.webp', batteryImageUrl: '/models/xi33-battery.webp' },
  { id: 'xi34', brandId: 'b4', modelName: 'Redmi Note 11 Pro 5G', lcdScreenCode: 'XIA-N11P-AMOLED', imageUrl: '/models/xi33.webp', batteryImageUrl: '/models/xi33-battery.webp' },
  { id: 'xi35', brandId: 'b4', modelName: 'Redmi Note 11 Pro Plus 5G', lcdScreenCode: 'XIA-N11P-AMOLED', imageUrl: '/models/xi33.webp', batteryImageUrl: '/models/xi33-battery.webp' },
  { id: 'xi36', brandId: 'b4', modelName: 'Redmi 9', lcdScreenCode: 'XIA-R9-LCD', imageUrl: '/models/xi36.webp', batteryImageUrl: '/models/xi36-battery.webp' },
  { id: 'xi37', brandId: 'b4', modelName: 'Redmi 9A', lcdScreenCode: 'XIA-R9A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi37.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi38', brandId: 'b4', modelName: 'Redmi 9C', lcdScreenCode: 'XIA-R9A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi37.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi39', brandId: 'b4', modelName: 'Redmi 9T', lcdScreenCode: 'XIA-R9T-LCD', displayType: 'IPS LCD', screenSize: '6.53 inches', alternativeNames: 'redmi 9t, M2010J19SG, lcd compatible redmi 9t', repairDifficulty: 'متوسط' , imageUrl: '/models/xi39.webp', batteryImageUrl: '/models/xi39-battery.webp' },
  { id: 'xi40', brandId: 'b4', modelName: 'Redmi A1 / A1 Plus', lcdScreenCode: 'XIA-RA1-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi40.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi41', brandId: 'b4', modelName: 'Redmi A2 / A2 Plus', lcdScreenCode: 'XIA-RA1-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi40.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi42', brandId: 'b4', modelName: 'Redmi A3 4G', lcdScreenCode: 'XIA-RA3-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.71 inches', alternativeNames: 'redmi a3, 23129RN51X, lcd compatible redmi a3', repairDifficulty: 'سهل', imageUrl: '/models/xi42.webp', batteryImageUrl: '/models/xi_pc61-battery.webp' },
  { id: 'm5', brandId: 'b4', modelName: 'Redmi Note 7', lcdScreenCode: 'XIA-N7-LCD' , imageUrl: '/models/m5.webp', batteryImageUrl: '/models/m5-battery.webp' },
  { id: 'm6', brandId: 'b4', modelName: 'Redmi Note 7 Pro', lcdScreenCode: 'XIA-N7-LCD', imageUrl: '/models/m5.webp', batteryImageUrl: '/models/m5-battery.webp' },
  { id: 'm19', brandId: 'b4', modelName: 'Mi 11', lcdScreenCode: 'XIA-M11-OLED', imageUrl: '/models/m19.webp', batteryImageUrl: '/models/m19-battery.webp' },

  // --- NEW COMPATIBLE XIAOMI/REDMI BATTERY MODELS ---
  { id: 'xi_14c_4g', brandId: 'b4', modelName: 'Redmi 14C 4G', lcdScreenCode: 'XIA-14C-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_14c_4g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },
  { id: 'xi_14c_5g', brandId: 'b4', modelName: 'Redmi 14C 5G', lcdScreenCode: 'XIA-14C-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_14c_4g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },
  { id: 'xi_a3_pro', brandId: 'b4', modelName: 'Redmi A3 Pro', lcdScreenCode: 'XIA-14C-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_14c_4g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },
  { id: 'xi_a4_5g', brandId: 'b4', modelName: 'Redmi A4 5G', lcdScreenCode: 'XIA-RA4-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_a4_5g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },
  { id: 'xi_pc75_4g', brandId: 'b4', modelName: 'Poco C75 4G', lcdScreenCode: 'XIA-14C-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_14c_4g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },
  { id: 'xi_pc75_5g', brandId: 'b4', modelName: 'Poco C75 5G', lcdScreenCode: 'XIA-14C-LCD', batteryCode: 'BN5X', imageUrl: '/models/xi_14c_4g.webp', batteryImageUrl: '/models/xi_a4_5g-battery.webp' },

  { id: 'xi_r9i', brandId: 'b4', modelName: 'Redmi 9i', lcdScreenCode: 'XIA-R9A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi37.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi_poco_c3', brandId: 'b4', modelName: 'Poco C3', lcdScreenCode: 'XIA-R9A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi37.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi_poco_c31', brandId: 'b4', modelName: 'Poco C31', lcdScreenCode: 'XIA-R9A-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi37.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi_poco_m2', brandId: 'b4', modelName: 'Poco M2', lcdScreenCode: 'XIA-PCO-M2-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi_poco_m2.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },
  { id: 'xi_poco_c51', brandId: 'b4', modelName: 'Poco C51', lcdScreenCode: 'XIA-RA1-LCD', batteryCode: 'BN56-BN5F-BN5G', imageUrl: '/models/xi40.webp', batteryImageUrl: '/models/xi_poco_c3-battery.webp' },

  { id: 'xi_rn6', brandId: 'b4', modelName: 'Redmi Note 6', lcdScreenCode: 'XIA-N6-LCD', batteryCode: 'BN46', imageUrl: '/models/xi_rn6.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi_rn6pro', brandId: 'b4', modelName: 'Redmi Note 6 Pro', lcdScreenCode: 'XIA-N6-LCD', batteryCode: 'BN46', imageUrl: '/models/xi_rn6.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi_r7', brandId: 'b4', modelName: 'Redmi 7', lcdScreenCode: 'XIA-R7-LCD', batteryCode: 'BN46', imageUrl: '/models/xi_r7.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },

  // --- OPPO ---
  { id: 'op1', brandId: 'b5', modelName: 'Oppo A12', lcdScreenCode: 'OPP-A12-LCD', imageUrl: '/models/op1.webp', batteryImageUrl: '/models/op1-battery.webp' },
  { id: 'op2', brandId: 'b5', modelName: 'Oppo A15', lcdScreenCode: 'OPP-A15-LCD', displayType: 'IPS LCD', screenSize: '6.52 inches', alternativeNames: 'oppo a15, CPH2185, lcd compatible oppo a15', repairDifficulty: 'متوسط' , imageUrl: '/models/op2.webp', batteryImageUrl: '/models/op2-battery.webp' },
  { id: 'op3', brandId: 'b5', modelName: 'Oppo A15s', lcdScreenCode: 'OPP-A15-LCD', imageUrl: '/models/op2.webp', batteryImageUrl: '/models/op2-battery.webp' },
  { id: 'op4', brandId: 'b5', modelName: 'Oppo A16', lcdScreenCode: 'OPP-A15-LCD', imageUrl: '/models/op2.webp', batteryImageUrl: '/models/op2-battery.webp' },
  { id: 'op5', brandId: 'b5', modelName: 'Oppo A17', lcdScreenCode: 'OPP-A17-LCD', imageUrl: '/models/op5.webp', batteryImageUrl: '/models/op5-battery.webp' },
  { id: 'op6', brandId: 'b5', modelName: 'Oppo A18', lcdScreenCode: 'OPP-A18-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'oppo a18, CPH2591, lcd compatible oppo a18', repairDifficulty: 'متوسط' , imageUrl: '/models/op6.webp', batteryImageUrl: '/models/op6-battery.webp' },
  { id: 'op7', brandId: 'b5', modelName: 'Oppo A31', lcdScreenCode: 'OPP-A31-LCD', imageUrl: '/models/op7.webp', batteryImageUrl: '/models/op52-battery.webp' },
  { id: 'op8', brandId: 'b5', modelName: 'Oppo A38', lcdScreenCode: 'OPP-A18-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'oppo a38, CPH2579, lcd compatible oppo a38', repairDifficulty: 'متوسط' , imageUrl: '/models/op8.webp', batteryImageUrl: '/models/op6-battery.webp' },
  { id: 'op9', brandId: 'b5', modelName: 'Oppo A52', lcdScreenCode: 'OPP-A52-LCD', imageUrl: '/models/op9.webp', batteryImageUrl: '/models/op9-battery.webp' },
  { id: 'op10', brandId: 'b5', modelName: 'Oppo A53 4G', lcdScreenCode: 'OPP-A53-LCD', imageUrl: '/models/op28.webp', batteryImageUrl: '/models/op23-battery.webp' },
  { id: 'op11', brandId: 'b5', modelName: 'Oppo A54 4G', lcdScreenCode: 'OPP-A54-LCD', imageUrl: '/models/op11.webp', batteryImageUrl: '/models/op30-battery.webp' },
  { id: 'op12', brandId: 'b5', modelName: 'Oppo A55 4G', lcdScreenCode: 'OPP-A55-LCD', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'oppo a55, CPH2325, lcd compatible oppo a55', repairDifficulty: 'متوسط' , imageUrl: '/models/op12.webp', batteryImageUrl: '/models/op12-battery.webp' },
  { id: 'op13', brandId: 'b5', modelName: 'Oppo A57 4G', lcdScreenCode: 'OPP-A57-LCD', imageUrl: '/models/op13.webp', batteryImageUrl: '/models/op34-battery.webp' },
  { id: 'op14', brandId: 'b5', modelName: 'Oppo A58 4G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op15', brandId: 'b5', modelName: 'Oppo A73 5G', lcdScreenCode: 'OPP-A73-LCD', imageUrl: '/models/op15.webp', batteryImageUrl: '/models/op15-battery.webp' },
  { id: 'op16', brandId: 'b5', modelName: 'Oppo Find X2 lite', lcdScreenCode: 'OPP-X2L-OLED', imageUrl: '/models/op16.webp', batteryImageUrl: '/models/op16-battery.webp' },
  { id: 'op17', brandId: 'b5', modelName: 'Oppo A1 5G', lcdScreenCode: 'OPP-A1-LCD', imageUrl: '/models/op17.webp' },
  { id: 'op18', brandId: 'b5', modelName: 'Oppo A16s', lcdScreenCode: 'OPP-A15-LCD', imageUrl: '/models/op2.webp', batteryImageUrl: '/models/op2-battery.webp' },
  { id: 'op19', brandId: 'b5', modelName: 'Oppo A17k', lcdScreenCode: 'OPP-A17-LCD', imageUrl: '/models/op5.webp', batteryImageUrl: '/models/op5-battery.webp' },
  { id: 'op21', brandId: 'b5', modelName: 'Oppo A1K', lcdScreenCode: 'OPP-A1K-LCD', imageUrl: '/models/op21.webp', batteryImageUrl: '/models/op21-battery.webp' },
  { id: 'op22', brandId: 'b5', modelName: 'Oppo A3', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op23', brandId: 'b5', modelName: 'Oppo A32', lcdScreenCode: 'OPP-A53-LCD', imageUrl: '/models/op28.webp', batteryImageUrl: '/models/op23-battery.webp' },
  { id: 'op24', brandId: 'b5', modelName: 'Oppo A33 (2020)', lcdScreenCode: 'OPP-A53-LCD', imageUrl: '/models/op28.webp', batteryImageUrl: '/models/op23-battery.webp' },
  { id: 'op25', brandId: 'b5', modelName: 'Oppo A35', lcdScreenCode: 'OPP-A15-LCD', imageUrl: '/models/op2.webp', batteryImageUrl: '/models/op2-battery.webp' },
  { id: 'op26', brandId: 'b5', modelName: 'Oppo A36', lcdScreenCode: 'OPP-A36-LCD', imageUrl: '/models/op26.webp' },
  { id: 'op27', brandId: 'b5', modelName: 'Oppo A53 5G', lcdScreenCode: 'OPP-A53-LCD', imageUrl: '/models/op28.webp', batteryImageUrl: '/models/op23-battery.webp' },
  { id: 'op28', brandId: 'b5', modelName: 'Oppo A53s 4G', lcdScreenCode: 'OPP-A53-LCD' , imageUrl: '/models/op28.webp', batteryImageUrl: '/models/op23-battery.webp' },
  { id: 'op29', brandId: 'b5', modelName: 'Oppo A54 5G', lcdScreenCode: 'OPP-A54-LCD', imageUrl: '/models/op11.webp', batteryImageUrl: '/models/op30-battery.webp' },
  { id: 'op30', brandId: 'b5', modelName: 'Oppo A54s', lcdScreenCode: 'OPP-A54-LCD', imageUrl: '/models/op11.webp', batteryImageUrl: '/models/op30-battery.webp' },
  { id: 'op31', brandId: 'b5', modelName: 'Oppo A55 5G', lcdScreenCode: 'OPP-A55-LCD', imageUrl: '/models/op12.webp', batteryImageUrl: '/models/op12-battery.webp' },
  { id: 'op32', brandId: 'b5', modelName: 'Oppo A56 5G', lcdScreenCode: 'OPP-A56-LCD', imageUrl: '/models/op32.webp' },
  { id: 'op33', brandId: 'b5', modelName: 'Oppo A57 5G', lcdScreenCode: 'OPP-A57-LCD', imageUrl: '/models/op13.webp', batteryImageUrl: '/models/op34-battery.webp' },
  { id: 'op34', brandId: 'b5', modelName: 'Oppo A57S', lcdScreenCode: 'OPP-A57-LCD', imageUrl: '/models/op13.webp', batteryImageUrl: '/models/op34-battery.webp' },
  { id: 'op35', brandId: 'b5', modelName: 'Oppo A57e', lcdScreenCode: 'OPP-A57-LCD', imageUrl: '/models/op13.webp', batteryImageUrl: '/models/op34-battery.webp' },
  { id: 'op36', brandId: 'b5', modelName: 'Oppo A58 5G', lcdScreenCode: 'OPP-A58-LCD', imageUrl: '/models/op36.webp', batteryImageUrl: '/models/op36-battery.webp' },
  { id: 'op37', brandId: 'b5', modelName: 'Oppo A59 5G', lcdScreenCode: 'OPP-A58-LCD', imageUrl: '/models/op36.webp', batteryImageUrl: '/models/op36-battery.webp' },
  { id: 'op38', brandId: 'b5', modelName: 'Oppo A60', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op39', brandId: 'b5', modelName: 'Oppo A7', lcdScreenCode: 'OPP-A7-LCD', imageUrl: '/models/op39.webp', batteryImageUrl: '/models/op39-battery.webp' },
  { id: 'op40', brandId: 'b5', modelName: 'Oppo A71', lcdScreenCode: 'OPP-A71-LCD', imageUrl: '/models/op40.webp', batteryImageUrl: '/models/op40-battery.webp' },
  { id: 'op41', brandId: 'b5', modelName: 'Oppo A72', lcdScreenCode: 'OPP-A52-LCD', imageUrl: '/models/op9.webp', batteryImageUrl: '/models/op9-battery.webp' },
  { id: 'op42', brandId: 'b5', modelName: 'Oppo A73 4G', lcdScreenCode: 'OPP-A73-OLED', imageUrl: '/models/op42.webp', batteryImageUrl: '/models/op64-battery.webp' },
  { id: 'op43', brandId: 'b5', modelName: 'Oppo A74 4G', lcdScreenCode: 'OPP-A74-OLED', imageUrl: '/models/op43.webp', batteryImageUrl: '/models/op66-battery.webp' },
  { id: 'op44', brandId: 'b5', modelName: 'Oppo A74 5G', lcdScreenCode: 'OPP-A74-LCD', imageUrl: '/models/op44.webp', batteryImageUrl: '/models/op44-battery.webp' },
  { id: 'op45', brandId: 'b5', modelName: 'Oppo A76', lcdScreenCode: 'OPP-A76-LCD', imageUrl: '/models/op45.webp', batteryImageUrl: '/models/op45-battery.webp' },
  { id: 'op46', brandId: 'b5', modelName: 'Oppo A77 4G', lcdScreenCode: 'OPP-A77-LCD', imageUrl: '/models/op46.webp' },
  { id: 'op47', brandId: 'b5', modelName: 'Oppo A77 5G', lcdScreenCode: 'OPP-A77-LCD', imageUrl: '/models/op46.webp' },
  { id: 'op48', brandId: 'b5', modelName: 'Oppo A77s', lcdScreenCode: 'OPP-A77-LCD', imageUrl: '/models/op46.webp' },
  { id: 'op49', brandId: 'b5', modelName: 'Oppo A78 4G', lcdScreenCode: 'OPP-A78-OLED', imageUrl: '/models/op49.webp', batteryImageUrl: '/models/op49-battery.webp' },
  { id: 'op50', brandId: 'b5', modelName: 'Oppo A78 5G', lcdScreenCode: 'OPP-A78-LCD', imageUrl: '/models/op50.webp', batteryImageUrl: '/models/op50-battery.webp' },
  { id: 'op51', brandId: 'b5', modelName: 'Oppo A79 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op52', brandId: 'b5', modelName: 'Oppo A8', lcdScreenCode: 'OPP-A31-LCD', imageUrl: '/models/op7.webp', batteryImageUrl: '/models/op52-battery.webp' },
  { id: 'op53', brandId: 'b5', modelName: 'Oppo A83', lcdScreenCode: 'OPP-A83-LCD', imageUrl: '/models/op53.webp', batteryImageUrl: '/models/op53-battery.webp' },
  { id: 'op54', brandId: 'b5', modelName: 'Oppo A91', lcdScreenCode: 'OPP-A91-OLED', imageUrl: '/models/op54.webp', batteryImageUrl: '/models/op54-battery.webp' },
  { id: 'op55', brandId: 'b5', modelName: 'Oppo A92', lcdScreenCode: 'OPP-A52-LCD', imageUrl: '/models/op9.webp', batteryImageUrl: '/models/op9-battery.webp' },
  { id: 'op56', brandId: 'b5', modelName: 'Oppo A93 4G', lcdScreenCode: 'OPP-A93-OLED', imageUrl: '/models/op56.webp', batteryImageUrl: '/models/op56-battery.webp' },
  { id: 'op57', brandId: 'b5', modelName: 'Oppo A94 4G', lcdScreenCode: 'OPP-A94-OLED', imageUrl: '/models/op57.webp', batteryImageUrl: '/models/op57-battery.webp' },
  { id: 'op58', brandId: 'b5', modelName: 'Oppo A95 4G', lcdScreenCode: 'OPP-A74-OLED', imageUrl: '/models/op43.webp', batteryImageUrl: '/models/op66-battery.webp' },
  { id: 'op59', brandId: 'b5', modelName: 'Oppo A96 4G', lcdScreenCode: 'OPP-A96-LCD', imageUrl: '/models/op59.webp', batteryImageUrl: '/models/op59-battery.webp' },
  { id: 'op60', brandId: 'b5', modelName: 'Oppo A98 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op61', brandId: 'b5', modelName: 'Oppo F11', lcdScreenCode: 'OPP-F11-LCD', imageUrl: '/models/op61.webp', batteryImageUrl: '/models/op61-battery.webp' },
  { id: 'op62', brandId: 'b5', modelName: 'Oppo F11 Pro', lcdScreenCode: 'OPP-F11P-LCD', imageUrl: '/models/op62.webp', batteryImageUrl: '/models/op62-battery.webp' },
  { id: 'op63', brandId: 'b5', modelName: 'Oppo F15', lcdScreenCode: 'OPP-A91-OLED', imageUrl: '/models/op54.webp', batteryImageUrl: '/models/op54-battery.webp' },
  { id: 'op64', brandId: 'b5', modelName: 'Oppo F17', lcdScreenCode: 'OPP-A73-OLED', imageUrl: '/models/op42.webp', batteryImageUrl: '/models/op64-battery.webp' },
  { id: 'op65', brandId: 'b5', modelName: 'Oppo F17 Pro', lcdScreenCode: 'OPP-A93-OLED', imageUrl: '/models/op56.webp', batteryImageUrl: '/models/op56-battery.webp' },
  { id: 'op66', brandId: 'b5', modelName: 'Oppo F19', lcdScreenCode: 'OPP-A74-OLED', imageUrl: '/models/op43.webp', batteryImageUrl: '/models/op66-battery.webp' },
  { id: 'op67', brandId: 'b5', modelName: 'Oppo F19 Pro', lcdScreenCode: 'OPP-A94-OLED', imageUrl: '/models/op57.webp', batteryImageUrl: '/models/op57-battery.webp' },
  { id: 'op68', brandId: 'b5', modelName: 'Oppo F19 Pro Plus', lcdScreenCode: 'OPP-A94-OLED', imageUrl: '/models/op57.webp', batteryImageUrl: '/models/op57-battery.webp' },
  { id: 'op69', brandId: 'b5', modelName: 'Oppo F19s', lcdScreenCode: 'OPP-A74-OLED', imageUrl: '/models/op43.webp', batteryImageUrl: '/models/op66-battery.webp' },
  { id: 'op70', brandId: 'b5', modelName: 'Oppo F1s', lcdScreenCode: 'OPP-F1S-LCD', imageUrl: '/models/op70.webp', batteryImageUrl: '/models/op70-battery.webp' },
  { id: 'op71', brandId: 'b5', modelName: 'Oppo F3', lcdScreenCode: 'OPP-F3-LCD', imageUrl: '/models/op71.webp', batteryImageUrl: '/models/op71-battery.webp' },
  { id: 'op72', brandId: 'b5', modelName: 'Oppo F5', lcdScreenCode: 'OPP-F5-LCD', imageUrl: '/models/op72.webp', batteryImageUrl: '/models/op72-battery.webp' },
  { id: 'op73', brandId: 'b5', modelName: 'Oppo F7', lcdScreenCode: 'OPP-F7-LCD', imageUrl: '/models/op73.webp', batteryImageUrl: '/models/op73-battery.webp' },
  { id: 'op74', brandId: 'b5', modelName: 'Oppo F9 / F9 Pro', lcdScreenCode: 'OPP-F9-LCD' , imageUrl: '/models/op74.webp', batteryImageUrl: '/models/op74-battery.webp' },
  { id: 'op75', brandId: 'b5', modelName: 'Oppo Find X2', lcdScreenCode: 'OPP-X2-OLED', imageUrl: '/models/op75.webp', batteryImageUrl: '/models/op75-battery.webp' },
  { id: 'op76', brandId: 'b5', modelName: 'Oppo Find X2 Pro', lcdScreenCode: 'OPP-X2P-OLED', imageUrl: '/models/op76.webp', batteryImageUrl: '/models/op76-battery.webp' },
  { id: 'op77', brandId: 'b5', modelName: 'Oppo Find X3 Lite', lcdScreenCode: 'OPP-X3L-OLED' , imageUrl: '/models/op77.webp', batteryImageUrl: '/models/op77-battery.webp' },
  { id: 'op78', brandId: 'b5', modelName: 'Oppo Find X3 Neo', lcdScreenCode: 'OPP-X3N-OLED', imageUrl: '/models/op78.webp', batteryImageUrl: '/models/op78-battery.webp' },
  { id: 'op79', brandId: 'b5', modelName: 'Oppo Find X3 Pro', lcdScreenCode: 'OPP-X3P-OLED', imageUrl: '/models/op79.webp', batteryImageUrl: '/models/op79-battery.webp' },
  { id: 'op80', brandId: 'b5', modelName: 'Oppo Find X5', lcdScreenCode: 'OPP-X5-OLED', imageUrl: '/models/op80.webp', batteryImageUrl: '/models/op80-battery.webp' },
  { id: 'op81', brandId: 'b5', modelName: 'Oppo Find X5 Lite', lcdScreenCode: 'OPP-X5L-OLED', imageUrl: '/models/op81.webp', batteryImageUrl: '/models/op81-battery.webp' },
  { id: 'op82', brandId: 'b5', modelName: 'Oppo Find X5 Pro', lcdScreenCode: 'OPP-X5P-OLED', imageUrl: '/models/op82.webp', batteryImageUrl: '/models/op82-battery.webp' },
  { id: 'm9', brandId: 'b5', modelName: 'Oppo A5 (2020)', lcdScreenCode: 'OPP-A5-2020', imageUrl: '/models/m9.webp', batteryImageUrl: '/models/m11-battery.webp' },
  { id: 'm10', brandId: 'b5', modelName: 'Oppo A9 (2020)', lcdScreenCode: 'OPP-A5-2020', imageUrl: '/models/m9.webp', batteryImageUrl: '/models/m11-battery.webp' },

  // --- NEW COMPATIBLE OPPO SCREEN MODELS (RLM C55) ---
  { id: 'op_f23', brandId: 'b5', modelName: 'Oppo F23 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a3x', brandId: 'b5', modelName: 'Oppo A3x', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a3pro', brandId: 'b5', modelName: 'Oppo A3 Pro', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a5', brandId: 'b5', modelName: 'Oppo A5', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a5x', brandId: 'b5', modelName: 'Oppo A5x', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a5pro', brandId: 'b5', modelName: 'Oppo A5 Pro', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a40', brandId: 'b5', modelName: 'Oppo A40', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_a80', brandId: 'b5', modelName: 'Oppo A80', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_k12x', brandId: 'b5', modelName: 'Oppo k12x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_k13x', brandId: 'b5', modelName: 'Oppo k13x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },

  // --- VIVO (Expanded Catalog) ---
  // Vivo V Series (Flagship/Upper Midrange AMOLED)
  { id: 'vv_v40', brandId: 'b6', modelName: 'Vivo V40 5G', lcdScreenCode: 'VIV-V40-AMOLED', batteryCode: 'B-Z2', displayType: 'Curved AMOLED (120Hz, HDR10+)', screenSize: '6.78 inches', alternativeNames: 'V2348, vivo v40 5g, v40', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v40.webp', batteryImageUrl: '/models/vv_v40-battery.webp' },
  { id: 'vv_v40p', brandId: 'b6', modelName: 'Vivo V40 Pro', lcdScreenCode: 'VIV-V40-AMOLED', batteryCode: 'B-Z2', displayType: 'Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2347, vivo v40 pro', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v40p.webp', batteryImageUrl: '/models/vv_v40-battery.webp' },
  { id: 'vv_v40l', brandId: 'b6', modelName: 'Vivo V40 Lite 5G', lcdScreenCode: 'VIV-V40L-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2417, vivo v40 lite 5g', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v40l.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_v40l_4g', brandId: 'b6', modelName: 'Vivo V40 Lite 4G', lcdScreenCode: 'VIV-V40L-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2418, vivo v40 lite 4g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v40l.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_v30', brandId: 'b6', modelName: 'Vivo V30 5G', lcdScreenCode: 'VIV-V30-AMOLED', batteryCode: 'B-Y7', displayType: '3D Curved AMOLED (120Hz, 2800nits)', screenSize: '6.78 inches', alternativeNames: 'V2318, vivo v30 5g, v30', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v30.webp', batteryImageUrl: '/models/vv_v30-battery.webp' },
  { id: 'vv_v30p', brandId: 'b6', modelName: 'Vivo V30 Pro', lcdScreenCode: 'VIV-V30-AMOLED', batteryCode: 'B-Y7', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2319, vivo v30 pro', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v30.webp', batteryImageUrl: '/models/vv_v30-battery.webp' },
  { id: 'vv_v30e', brandId: 'b6', modelName: 'Vivo V30e', lcdScreenCode: 'VIV-V30E-AMOLED', batteryCode: 'B-Y8', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2339, vivo v30e', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v30e.webp', batteryImageUrl: '/models/vv_v30e-battery.webp' },
  { id: 'vv_v30l', brandId: 'b6', modelName: 'Vivo V30 Lite 5G', lcdScreenCode: 'VIV-V30L-AMOLED', batteryCode: 'B-Y5', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2317, vivo v30 lite', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v30l.webp', batteryImageUrl: '/models/vv_v30l-battery.webp' },
  { id: 'vv_v29', brandId: 'b6', modelName: 'Vivo V29 5G', lcdScreenCode: 'VIV-V29-AMOLED', batteryCode: 'B-X6', displayType: '3D Curved AMOLED (120Hz, HDR10+)', screenSize: '6.78 inches', alternativeNames: 'V2250, vivo v29 5g, v29', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v29.webp', batteryImageUrl: '/models/vv_v29-battery.webp' },
  { id: 'vv_v29p', brandId: 'b6', modelName: 'Vivo V29 Pro', lcdScreenCode: 'VIV-V29-AMOLED', batteryCode: 'B-X6', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2251, vivo v29 pro', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v29p.webp', batteryImageUrl: '/models/vv_v29-battery.webp' },
  { id: 'vv_v29e', brandId: 'b6', modelName: 'Vivo V29e', lcdScreenCode: 'VIV-V29E-AMOLED', batteryCode: 'B-X7', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2303, vivo v29e', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v29e.webp', batteryImageUrl: '/models/vv_v29e-battery.webp' },
  { id: 'vv_v29l', brandId: 'b6', modelName: 'Vivo V29 Lite 5G', lcdScreenCode: 'VIV-V29L-AMOLED', batteryCode: 'B-X5', displayType: 'Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2244, vivo v29 lite', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v29l.webp', batteryImageUrl: '/models/vv_v29l-battery.webp' },
  { id: 'vv_v27', brandId: 'b6', modelName: 'Vivo V27 5G', lcdScreenCode: 'VIV-V27-AMOLED', batteryCode: 'B-W9', displayType: '3D Curved AMOLED (120Hz, HDR10+)', screenSize: '6.78 inches', alternativeNames: 'V2246, vivo v27', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v27.webp', batteryImageUrl: '/models/vv_v27-battery.webp' },
  { id: 'vv_v27p', brandId: 'b6', modelName: 'Vivo V27 Pro', lcdScreenCode: 'VIV-V27-AMOLED', batteryCode: 'B-W9', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2230, vivo v27 pro', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v27.webp', batteryImageUrl: '/models/vv_v27-battery.webp' },
  { id: 'vv_v27e', brandId: 'b6', modelName: 'Vivo V27e', lcdScreenCode: 'VIV-V27E-AMOLED', batteryCode: 'B-W8', displayType: 'AMOLED (120Hz)', screenSize: '6.62 inches', alternativeNames: 'V2237, vivo v27e', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v27e.webp', batteryImageUrl: '/models/vv_v27e-battery.webp' },
  { id: 'vv_v25', brandId: 'b6', modelName: 'Vivo V25 5G', lcdScreenCode: 'VIV-V25-AMOLED', batteryCode: 'B-V9', displayType: 'AMOLED (90Hz, HDR10+)', screenSize: '6.44 inches', alternativeNames: 'V2202, vivo v25', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v25e.webp', batteryImageUrl: '/models/vv_v25e-battery.webp' },
  { id: 'vv_v25p', brandId: 'b6', modelName: 'Vivo V25 Pro', lcdScreenCode: 'VIV-V25P-AMOLED', batteryCode: 'B-V8', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.56 inches', alternativeNames: 'V2158, vivo v25 pro', repairDifficulty: 'متوسط', imageUrl: '/models/vv_v25p.webp', batteryImageUrl: '/models/vv_v25p-battery.webp' },
  { id: 'vv_v25e', brandId: 'b6', modelName: 'Vivo V25e', lcdScreenCode: 'VIV-V25-AMOLED', batteryCode: 'B-V9', displayType: 'AMOLED (90Hz)', screenSize: '6.44 inches', alternativeNames: 'V2201, vivo v25e', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v25e.webp', batteryImageUrl: '/models/vv_v25e-battery.webp' },
  { id: 'vv4', brandId: 'b6', modelName: 'Vivo V23 5G', lcdScreenCode: 'VIV-V23-AMOLED', batteryCode: 'B-U9', displayType: 'AMOLED (90Hz, HDR10+)', screenSize: '6.44 inches', alternativeNames: 'V2130, vivo v23', repairDifficulty: 'متوسط' , imageUrl: '/models/vv4.webp', batteryImageUrl: '/models/vv4-battery.webp' },
  { id: 'vv5', brandId: 'b6', modelName: 'Vivo V23e', lcdScreenCode: 'VIV-V23-AMOLED', batteryCode: 'B-U8', displayType: 'AMOLED', screenSize: '6.44 inches', alternativeNames: 'V2116, vivo v23e', repairDifficulty: 'متوسط' , imageUrl: '/models/vv5.webp', batteryImageUrl: '/models/vv5-battery.webp' },
  { id: 'vv3', brandId: 'b6', modelName: 'Vivo V21 4G/5G', lcdScreenCode: 'VIV-V21-AMOLED', batteryCode: 'B-O5', displayType: 'AMOLED (90Hz, HDR10+)', screenSize: '6.44 inches', alternativeNames: 'V2050, V2066, vivo v21', repairDifficulty: 'متوسط' , imageUrl: '/models/vv3.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv_v21e', brandId: 'b6', modelName: 'Vivo V21e', lcdScreenCode: 'VIV-V21E-AMOLED', batteryCode: 'B-O5', displayType: 'AMOLED (HDR10)', screenSize: '6.44 inches', alternativeNames: 'V2055, vivo v21e', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_v21e.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv1', brandId: 'b6', modelName: 'Vivo V20', lcdScreenCode: 'VIV-V20-AMOLED', batteryCode: 'B-N5', displayType: 'AMOLED', screenSize: '6.44 inches', alternativeNames: 'V2024, V2025, vivo v20', repairDifficulty: 'متوسط' , imageUrl: '/models/vv1.webp', batteryImageUrl: '/models/vv1-battery.webp' },
  { id: 'vv2', brandId: 'b6', modelName: 'Vivo V20 SE', lcdScreenCode: 'VIV-V20SE-AMOLED', batteryCode: 'B-O2', displayType: 'AMOLED', screenSize: '6.44 inches', alternativeNames: 'V2022, vivo v20 se', repairDifficulty: 'متوسط', imageUrl: '/models/vv2.webp', batteryImageUrl: '/models/vv2-battery.webp' },

  // Vivo Y Series (Popular High-Volume Repairs)
  { id: 'vv_y200', brandId: 'b6', modelName: 'Vivo Y200 5G', lcdScreenCode: 'VIV-Y200-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2307, vivo y200 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y200.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_y200e', brandId: 'b6', modelName: 'Vivo Y200e 5G', lcdScreenCode: 'VIV-Y200-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2336, vivo y200e', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y200.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_y100_5g', brandId: 'b6', modelName: 'Vivo Y100 5G', lcdScreenCode: 'VIV-Y100-AMOLED', batteryCode: 'B-Y2', displayType: 'AMOLED (120Hz, 1200nits)', screenSize: '6.67 inches', alternativeNames: 'V2327, vivo y100 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y100_5g.webp', batteryImageUrl: '/models/vv_y100_5g-battery.webp' },
  { id: 'vv_y100_4g', brandId: 'b6', modelName: 'Vivo Y100 4G', lcdScreenCode: 'VIV-Y100-AMOLED', batteryCode: 'B-Y2', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2342, vivo y100 4g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y100_5g.webp', batteryImageUrl: '/models/vv_y100_5g-battery.webp' },
  { id: 'vv_y58', brandId: 'b6', modelName: 'Vivo Y58 5G', lcdScreenCode: 'VIV-Y58-LCD', batteryCode: 'B-Z3', displayType: 'IPS LCD (120Hz, 1024nits)', screenSize: '6.72 inches', alternativeNames: 'V2355, vivo y58', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y58.webp' },
  { id: 'vv_y38', brandId: 'b6', modelName: 'Vivo Y38 5G', lcdScreenCode: 'VIV-Y58-LCD', batteryCode: 'B-Z3', displayType: 'IPS LCD (120Hz)', screenSize: '6.72 inches', alternativeNames: 'V2343, vivo y38', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y58.webp' },
  { id: 'vv_y28_4g', brandId: 'b6', modelName: 'Vivo Y28 4G', lcdScreenCode: 'VIV-Y28-LCD', batteryCode: 'B-Z4', displayType: 'IPS LCD (90Hz, 1000nits)', screenSize: '6.68 inches', alternativeNames: 'V2352, vivo y28 4g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y28_4g.webp', batteryImageUrl: '/models/vv_y28_4g-battery.webp' },
  { id: 'vv_y28s', brandId: 'b6', modelName: 'Vivo Y28s 5G', lcdScreenCode: 'VIV-Y28-LCD', batteryCode: 'B-Z4', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'V2346, vivo y28s', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y28_4g.webp', batteryImageUrl: '/models/vv_y28_4g-battery.webp' },
  { id: 'vv_y18', brandId: 'b6', modelName: 'Vivo Y18', lcdScreenCode: 'VIV-Y03-LCD', batteryCode: 'B-Y9', displayType: 'IPS LCD (90Hz, 840nits)', screenSize: '6.56 inches', alternativeNames: 'V2333, vivo y18', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y18.webp', batteryImageUrl: '/models/vv_y18-battery.webp' },
  { id: 'vv_y18e', brandId: 'b6', modelName: 'Vivo Y18e', lcdScreenCode: 'VIV-Y03-LCD', batteryCode: 'B-Y9', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'V2350, vivo y18e', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y18.webp', batteryImageUrl: '/models/vv_y18-battery.webp' },
  { id: 'vv_y03', brandId: 'b6', modelName: 'Vivo Y03', lcdScreenCode: 'VIV-Y03-LCD', batteryCode: 'B-Y9', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'V2332, vivo y03', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y18.webp', batteryImageUrl: '/models/vv_y18-battery.webp' },
  { id: 'vv_y03t', brandId: 'b6', modelName: 'Vivo Y03t', lcdScreenCode: 'VIV-Y03-LCD', batteryCode: 'B-Y9', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'V2344, vivo y03t', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y18.webp', batteryImageUrl: '/models/vv_y18-battery.webp' },
  { id: 'vv_y36_4g', brandId: 'b6', modelName: 'Vivo Y36 4G', lcdScreenCode: 'VIV-Y36-LCD', batteryCode: 'B-X2', displayType: 'IPS LCD (90Hz, 650nits)', screenSize: '6.64 inches', alternativeNames: 'V2247, vivo y36 4g', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_y36_4g.webp', batteryImageUrl: '/models/vv_y36_4g-battery.webp' },
  { id: 'vv_y36_5g', brandId: 'b6', modelName: 'Vivo Y36 5G', lcdScreenCode: 'VIV-Y36-LCD', batteryCode: 'B-X2', displayType: 'IPS LCD (90Hz)', screenSize: '6.64 inches', alternativeNames: 'V2248, vivo y36 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y36_4g.webp', batteryImageUrl: '/models/vv_y36_4g-battery.webp' },
  { id: 'vv_y27_4g', brandId: 'b6', modelName: 'Vivo Y27 4G', lcdScreenCode: 'VIV-Y27-LCD', batteryCode: 'B-X3', displayType: 'IPS LCD (600nits)', screenSize: '6.64 inches', alternativeNames: 'V2249, vivo y27 4g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y27_4g.webp', batteryImageUrl: '/models/vv_y27s-battery.webp' },
  { id: 'vv_y27_5g', brandId: 'b6', modelName: 'Vivo Y27 5G', lcdScreenCode: 'VIV-Y27-LCD', batteryCode: 'B-X3', displayType: 'IPS LCD', screenSize: '6.64 inches', alternativeNames: 'V2302, vivo y27 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y27_4g.webp', batteryImageUrl: '/models/vv_y27s-battery.webp' },
  { id: 'vv_y27s', brandId: 'b6', modelName: 'Vivo Y27s', lcdScreenCode: 'VIV-Y27-LCD', batteryCode: 'B-X3', displayType: 'IPS LCD (90Hz, 650nits)', screenSize: '6.64 inches', alternativeNames: 'V2322, vivo y27s', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y27_4g.webp', batteryImageUrl: '/models/vv_y27s-battery.webp' },
  { id: 'vv_y17s', brandId: 'b6', modelName: 'Vivo Y17s', lcdScreenCode: 'VIV-Y17S-LCD', batteryCode: 'B-W7', displayType: 'IPS LCD (840nits)', screenSize: '6.56 inches', alternativeNames: 'V2310, V2334, vivo y17s', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y17s.webp', batteryImageUrl: '/models/vv_y17s-battery.webp' },
  { id: 'vv_y78', brandId: 'b6', modelName: 'Vivo Y78 5G', lcdScreenCode: 'VIV-Y78-AMOLED', batteryCode: 'B-W4', displayType: '3D Curved AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2244, vivo y78', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y78.webp', batteryImageUrl: '/models/vv_y78-battery.webp' },
  { id: 'vv_y77', brandId: 'b6', modelName: 'Vivo Y77 5G', lcdScreenCode: 'VIV-Y77-LCD', batteryCode: 'B-V6', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2219, vivo y77', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y77.webp', batteryImageUrl: '/models/vv_y77-battery.webp' },
  { id: 'vv_y76', brandId: 'b6', modelName: 'Vivo Y76 5G', lcdScreenCode: 'VIV-Y76-LCD', batteryCode: 'B-S9', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2124, vivo y76 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y76.webp', batteryImageUrl: '/models/vv_y76-battery.webp' },
  { id: 'vv_y55_5g', brandId: 'b6', modelName: 'Vivo Y55 5G', lcdScreenCode: 'VIV-Y76-LCD', batteryCode: 'B-S9', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2127, vivo y55 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y76.webp', batteryImageUrl: '/models/vv_y76-battery.webp' },
  { id: 'vv23', brandId: 'b6', modelName: 'Vivo Y35', lcdScreenCode: 'VIV-Y35-LCD', batteryCode: 'B-V1', displayType: 'IPS LCD (90Hz)', screenSize: '6.58 inches', alternativeNames: 'V2205, vivo y35 4g', repairDifficulty: 'متوسط', imageUrl: '/models/vv23.webp', batteryImageUrl: '/models/vv23-battery.webp' },
  { id: 'vv19', brandId: 'b6', modelName: 'Vivo Y22', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-V2', displayType: 'IPS LCD', screenSize: '6.55 inches', alternativeNames: 'V2207, vivo y22', repairDifficulty: 'متوسط', imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv19-battery.webp' },
  { id: 'vv20', brandId: 'b6', modelName: 'Vivo Y22s', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-V2', displayType: 'IPS LCD (90Hz)', screenSize: '6.55 inches', alternativeNames: 'V2206, vivo y22s', repairDifficulty: 'متوسط', imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv19-battery.webp' },
  { id: 'vv_y16', brandId: 'b6', modelName: 'Vivo Y16', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-W1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2204, vivo y16', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv_y16-battery.webp' },
  { id: 'vv7', brandId: 'b6', modelName: 'Vivo Y02', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-W2', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2217, vivo y02', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv7-battery.webp' },
  { id: 'vv8', brandId: 'b6', modelName: 'Vivo Y02s', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-W2', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2203, vivo y02s', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv7-battery.webp' },
  { id: 'vv_y02t', brandId: 'b6', modelName: 'Vivo Y02t', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-W2', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2254, vivo y02t', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv7-battery.webp' },
  { id: 'vv6', brandId: 'b6', modelName: 'Vivo Y01', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2140, vivo y01', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv_y01a', brandId: 'b6', modelName: 'Vivo Y01A', lcdScreenCode: 'VIV-Y01-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2140A, vivo y01a', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y16.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv_y15s', brandId: 'b6', modelName: 'Vivo Y15s', lcdScreenCode: 'VIV-Y15S-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2120, vivo y15s', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y15s.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv_y15a', brandId: 'b6', modelName: 'Vivo Y15a', lcdScreenCode: 'VIV-Y15S-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2134, vivo y15a', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y15s.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv17', brandId: 'b6', modelName: 'Vivo Y21', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2111, vivo y21 2021', repairDifficulty: 'متوسط', imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv18', brandId: 'b6', modelName: 'Vivo Y21s', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2110, vivo y21s', repairDifficulty: 'متوسط' , imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv_y21a', brandId: 'b6', modelName: 'Vivo Y21a', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2149, vivo y21a', repairDifficulty: 'متوسط', imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv_y21t', brandId: 'b6', modelName: 'Vivo Y21t', lcdScreenCode: 'VIV-Y21-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2135, vivo y21t', repairDifficulty: 'متوسط', imageUrl: '/models/vv18.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv22', brandId: 'b6', modelName: 'Vivo Y33s', lcdScreenCode: 'VIV-Y33-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2109, vivo y33s', repairDifficulty: 'متوسط', imageUrl: '/models/vv25.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv25', brandId: 'b6', modelName: 'Vivo Y53s 4G', lcdScreenCode: 'VIV-Y33-LCD', batteryCode: 'B-S1', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2058, vivo y53s', repairDifficulty: 'متوسط' , imageUrl: '/models/vv25.webp', batteryImageUrl: '/models/vv6-battery.webp' },
  { id: 'vv24', brandId: 'b6', modelName: 'Vivo Y51 (2020)', lcdScreenCode: 'VIV-Y51-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.58 inches', alternativeNames: 'V2030, vivo y51', repairDifficulty: 'متوسط', imageUrl: '/models/vv24.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv15', brandId: 'b6', modelName: 'Vivo Y20', lcdScreenCode: 'VIV-Y20-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2029, vivo y20', repairDifficulty: 'متوسط' , imageUrl: '/models/vv15.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv16', brandId: 'b6', modelName: 'Vivo Y20s', lcdScreenCode: 'VIV-Y20-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2043, vivo y20s', repairDifficulty: 'متوسط', imageUrl: '/models/vv15.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv_y20i', brandId: 'b6', modelName: 'Vivo Y20i', lcdScreenCode: 'VIV-Y20-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2027, vivo y20i', repairDifficulty: 'متوسط' , imageUrl: '/models/vv_y20i.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv_y20g', brandId: 'b6', modelName: 'Vivo Y20G', lcdScreenCode: 'VIV-Y20-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2037, vivo y20g', repairDifficulty: 'متوسط', imageUrl: '/models/vv15.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv11', brandId: 'b6', modelName: 'Vivo Y12s', lcdScreenCode: 'VIV-Y12S-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2026, vivo y12s', repairDifficulty: 'متوسط', imageUrl: '/models/vv11.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv_y12a', brandId: 'b6', modelName: 'Vivo Y12a', lcdScreenCode: 'VIV-Y12S-LCD', batteryCode: 'B-O5', displayType: 'IPS LCD', screenSize: '6.51 inches', alternativeNames: 'V2102, vivo y12a', repairDifficulty: 'متوسط', imageUrl: '/models/vv11.webp', batteryImageUrl: '/models/vv15-battery.webp' },
  { id: 'vv21', brandId: 'b6', modelName: 'Vivo Y30', lcdScreenCode: 'VIV-Y30-LCD', batteryCode: 'B-M3', displayType: 'IPS LCD', screenSize: '6.47 inches', alternativeNames: '1938, vivo y30', repairDifficulty: 'متوسط', imageUrl: '/models/vv21.webp', batteryImageUrl: '/models/vv21-battery.webp' },
  { id: 'vv_y50', brandId: 'b6', modelName: 'Vivo Y50', lcdScreenCode: 'VIV-Y30-LCD', batteryCode: 'B-M3', displayType: 'IPS LCD', screenSize: '6.53 inches', alternativeNames: '1935, vivo y50', repairDifficulty: 'متوسط', imageUrl: '/models/vv21.webp', batteryImageUrl: '/models/vv21-battery.webp' },
  { id: 'vv14', brandId: 'b6', modelName: 'Vivo Y19', lcdScreenCode: 'VIV-Y19-LCD', batteryCode: 'B-H9', displayType: 'IPS LCD', screenSize: '6.53 inches', alternativeNames: '1915, vivo y19', repairDifficulty: 'متوسط', imageUrl: '/models/vv14.webp', batteryImageUrl: '/models/vv14-battery.webp' },
  { id: 'vv13', brandId: 'b6', modelName: 'Vivo Y17', lcdScreenCode: 'VIV-Y11-LCD', batteryCode: 'B-G7', displayType: 'IPS LCD', screenSize: '6.35 inches', alternativeNames: '1902, vivo y17', repairDifficulty: 'متوسط', imageUrl: '/models/vv13.webp', batteryImageUrl: '/models/vv13-battery.webp' },
  { id: 'vv12', brandId: 'b6', modelName: 'Vivo Y15', lcdScreenCode: 'VIV-Y11-LCD', batteryCode: 'B-G7', displayType: 'IPS LCD', screenSize: '6.35 inches', alternativeNames: '1901, vivo y15', repairDifficulty: 'متوسط', imageUrl: '/models/vv13.webp', batteryImageUrl: '/models/vv13-battery.webp' },
  { id: 'vv10', brandId: 'b6', modelName: 'Vivo Y12', lcdScreenCode: 'VIV-Y11-LCD', batteryCode: 'B-G7', displayType: 'IPS LCD', screenSize: '6.35 inches', alternativeNames: '1904, vivo y12', repairDifficulty: 'متوسط', imageUrl: '/models/vv13.webp', batteryImageUrl: '/models/vv13-battery.webp' },
  { id: 'vv9', brandId: 'b6', modelName: 'Vivo Y11 (2019)', lcdScreenCode: 'VIV-Y11-LCD', batteryCode: 'B-G7', displayType: 'IPS LCD', screenSize: '6.35 inches', alternativeNames: '1906, vivo y11', repairDifficulty: 'متوسط', imageUrl: '/models/vv13.webp', batteryImageUrl: '/models/vv13-battery.webp' },
  { id: 'vv_y91', brandId: 'b6', modelName: 'Vivo Y91 / Y91c / Y93 / Y95', lcdScreenCode: 'VIV-Y91-LCD', batteryCode: 'B-F3', displayType: 'IPS LCD', screenSize: '6.22 inches', alternativeNames: '1816, 1817, 1818, vivo y91, y91c, y93, y95', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y91.webp', batteryImageUrl: '/models/vv_y91-battery.webp' },

  // Vivo X Series (Flagship Premium)
  { id: 'vv_x100p', brandId: 'b6', modelName: 'Vivo X100 Pro', lcdScreenCode: 'VIV-X100P-AMOLED', batteryCode: 'B-Z6', displayType: 'LTPO AMOLED (120Hz, 3000nits)', screenSize: '6.78 inches', alternativeNames: 'V2324, vivo x100 pro', repairDifficulty: 'صعب' , imageUrl: '/models/vv_x100p.webp', batteryImageUrl: '/models/vv_x100p-battery.webp' },
  { id: 'vv_x100', brandId: 'b6', modelName: 'Vivo X100', lcdScreenCode: 'VIV-X100-AMOLED', batteryCode: 'B-Z5', displayType: 'LTPO AMOLED (120Hz, 3000nits)', screenSize: '6.78 inches', alternativeNames: 'V2309, vivo x100', repairDifficulty: 'صعب', imageUrl: '/models/vv_x100.webp', batteryImageUrl: '/models/vv_x100-battery.webp' },
  { id: 'vv_x90p', brandId: 'b6', modelName: 'Vivo X90 Pro', lcdScreenCode: 'VIV-X90-AMOLED', batteryCode: 'B-X9', displayType: 'AMOLED (120Hz, HDR10+)', screenSize: '6.78 inches', alternativeNames: 'V2242, vivo x90 pro', repairDifficulty: 'صعب', imageUrl: '/models/vv_x90.webp', batteryImageUrl: '/models/vv_x90p-battery.webp' },
  { id: 'vv_x90', brandId: 'b6', modelName: 'Vivo X90', lcdScreenCode: 'VIV-X90-AMOLED', batteryCode: 'B-X8', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2241, vivo x90', repairDifficulty: 'صعب' , imageUrl: '/models/vv_x90.webp', batteryImageUrl: '/models/vv_x90-battery.webp' },
  { id: 'vv_x80p', brandId: 'b6', modelName: 'Vivo X80 Pro', lcdScreenCode: 'VIV-X80-AMOLED', batteryCode: 'B-W5', displayType: 'LTPO AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2185, vivo x80 pro', repairDifficulty: 'صعب' , imageUrl: '/models/vv_x80p.webp', batteryImageUrl: '/models/vv_x80-battery.webp' },
  { id: 'vv_x80', brandId: 'b6', modelName: 'Vivo X80', lcdScreenCode: 'VIV-X80-AMOLED', batteryCode: 'B-W5', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'V2144, vivo x80', repairDifficulty: 'صعب', imageUrl: '/models/vv_x80p.webp', batteryImageUrl: '/models/vv_x80-battery.webp' },

  // Vivo T Series & iQOO (Turbo Repair Demand)
  { id: 'vv_t3_5g', brandId: 'b6', modelName: 'Vivo T3 5G', lcdScreenCode: 'VIV-Y200-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz, 1800nits)', screenSize: '6.67 inches', alternativeNames: 'V2334, vivo t3', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y200.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_t3x_5g', brandId: 'b6', modelName: 'Vivo T3x 5G', lcdScreenCode: 'VIV-Y58-LCD', batteryCode: 'B-Z3', displayType: 'IPS LCD (120Hz)', screenSize: '6.72 inches', alternativeNames: 'V2338, vivo t3x', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y58.webp' },
  { id: 'vv_t3_lite', brandId: 'b6', modelName: 'Vivo T3 Lite 5G', lcdScreenCode: 'VIV-Y28-LCD', batteryCode: 'B-Z4', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'V2356, vivo t3 lite', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y28_4g.webp', batteryImageUrl: '/models/vv_y28_4g-battery.webp' },
  { id: 'vv_t2_5g', brandId: 'b6', modelName: 'Vivo T2 5G', lcdScreenCode: 'VIV-T2-AMOLED', batteryCode: 'B-W6', displayType: 'AMOLED (90Hz, 1300nits)', screenSize: '6.38 inches', alternativeNames: 'V2240, vivo t2', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t2_5g.webp', batteryImageUrl: '/models/vv_t2_5g-battery.webp' },
  { id: 'vv_t2x_5g', brandId: 'b6', modelName: 'Vivo T2x 5G', lcdScreenCode: 'VIV-T2X-LCD', batteryCode: 'B-W6', displayType: 'IPS LCD (144Hz)', screenSize: '6.58 inches', alternativeNames: 'V2225, vivo t2x', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t2x_5g.webp', batteryImageUrl: '/models/vv_t2_5g-battery.webp' },
  { id: 'vv_t1_5g', brandId: 'b6', modelName: 'Vivo T1 5G', lcdScreenCode: 'VIV-T1-LCD', batteryCode: 'B-T8', displayType: 'IPS LCD (120Hz)', screenSize: '6.58 inches', alternativeNames: 'V2141, vivo t1 5g', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t1_5g.webp', batteryImageUrl: '/models/vv_t1_5g-battery.webp' },
  { id: 'vv_t1_44w', brandId: 'b6', modelName: 'Vivo T1 44W', lcdScreenCode: 'VIV-T1-AMOLED', batteryCode: 'B-T8', displayType: 'AMOLED', screenSize: '6.44 inches', alternativeNames: 'V2153, vivo t1 44w', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t1_44w.webp', batteryImageUrl: '/models/vv_t1_5g-battery.webp' },
  { id: 'vv_iqoo_z9', brandId: 'b6', modelName: 'iQOO Z9 5G', lcdScreenCode: 'VIV-Y200-AMOLED', batteryCode: 'B-Z1', displayType: 'AMOLED (120Hz, 1800nits)', screenSize: '6.67 inches', alternativeNames: 'I2302, iqoo z9', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y200.webp', batteryImageUrl: '/models/vv_t3_5g-battery.webp' },
  { id: 'vv_iqoo_z9x', brandId: 'b6', modelName: 'iQOO Z9x 5G', lcdScreenCode: 'VIV-Y58-LCD', batteryCode: 'B-Z3', displayType: 'IPS LCD (120Hz)', screenSize: '6.72 inches', alternativeNames: 'I2224, iqoo z9x', repairDifficulty: 'متوسط', imageUrl: '/models/vv_y58.webp' },
  { id: 'vv_iqoo_z7', brandId: 'b6', modelName: 'iQOO Z7 5G', lcdScreenCode: 'VIV-T2-AMOLED', batteryCode: 'B-W6', displayType: 'AMOLED (90Hz)', screenSize: '6.38 inches', alternativeNames: 'I2207, iqoo z7', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t2_5g.webp', batteryImageUrl: '/models/vv_t2_5g-battery.webp' },
  { id: 'vv_iqoo_z7x', brandId: 'b6', modelName: 'iQOO Z7x 5G', lcdScreenCode: 'VIV-T2X-LCD', batteryCode: 'B-W6', displayType: 'IPS LCD (120Hz)', screenSize: '6.64 inches', alternativeNames: 'I2216, iqoo z7x', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t2x_5g.webp', batteryImageUrl: '/models/vv_t2_5g-battery.webp' },
  { id: 'vv_iqoo_z6', brandId: 'b6', modelName: 'iQOO Z6 5G', lcdScreenCode: 'VIV-T1-LCD', batteryCode: 'B-T8', displayType: 'IPS LCD (120Hz)', screenSize: '6.58 inches', alternativeNames: 'I2127, iqoo z6', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t1_5g.webp', batteryImageUrl: '/models/vv_t1_5g-battery.webp' },
  { id: 'vv_iqoo_z6l', brandId: 'b6', modelName: 'iQOO Z6 Lite 5G', lcdScreenCode: 'VIV-T1-LCD', batteryCode: 'B-T8', displayType: 'IPS LCD (120Hz)', screenSize: '6.58 inches', alternativeNames: 'I2208, iqoo z6 lite', repairDifficulty: 'متوسط', imageUrl: '/models/vv_t1_5g.webp', batteryImageUrl: '/models/vv_t1_5g-battery.webp' },

  // --- REALME ---
  { id: 'rl1', brandId: 'b7', modelName: 'Realme 10 4G', lcdScreenCode: 'RLM-10-AMOLED', imageUrl: '/models/rl1.webp', batteryImageUrl: '/models/rl1-battery.webp' },
  { id: 'rl2', brandId: 'b7', modelName: 'Realme 10 5G', lcdScreenCode: 'RLM-10-LCD', imageUrl: '/models/rl2.webp', batteryImageUrl: '/models/rl2-battery.webp' },
  { id: 'rl3', brandId: 'b7', modelName: 'Realme 10 Pro', lcdScreenCode: 'RLM-10P-LCD', imageUrl: '/models/rl3.webp', batteryImageUrl: '/models/rl3-battery.webp' },
  { id: 'rl4', brandId: 'b7', modelName: 'Realme 10 Pro Plus', lcdScreenCode: 'RLM-10PP-OLED', imageUrl: '/models/rl4.webp', batteryImageUrl: '/models/rl4-battery.webp' },
  { id: 'rl5', brandId: 'b7', modelName: 'Realme 11 4G', lcdScreenCode: 'RLM-11-AMOLED', imageUrl: '/models/rl5.webp', batteryImageUrl: '/models/rl5-battery.webp' },
  { id: 'rl6', brandId: 'b7', modelName: 'Realme 11 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl7', brandId: 'b7', modelName: 'Realme 11 Pro', lcdScreenCode: 'RLM-11P-OLED', imageUrl: '/models/rl7.webp', batteryImageUrl: '/models/rl7-battery.webp' },
  { id: 'rl8', brandId: 'b7', modelName: 'Realme 11 Pro Plus', lcdScreenCode: 'RLM-11P-OLED', imageUrl: '/models/rl7.webp', batteryImageUrl: '/models/rl7-battery.webp' },
  { id: 'rl9', brandId: 'b7', modelName: 'Realme 11x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl10', brandId: 'b7', modelName: 'Realme 12 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl11', brandId: 'b7', modelName: 'Realme 12 Pro', lcdScreenCode: 'RLM-12P-OLED', imageUrl: '/models/rl11.webp', batteryImageUrl: '/models/rl11-battery.webp' },
  { id: 'rl12', brandId: 'b7', modelName: 'Realme 12 Pro Plus', lcdScreenCode: 'RLM-12P-OLED', imageUrl: '/models/rl11.webp', batteryImageUrl: '/models/rl11-battery.webp' },
  { id: 'rl13', brandId: 'b7', modelName: 'Realme 12+ 5G', lcdScreenCode: 'RLM-12-AMOLED', imageUrl: '/models/rl13.webp', batteryImageUrl: '/models/rl13-battery.webp' },
  { id: 'rl14', brandId: 'b7', modelName: 'Realme 12x', lcdScreenCode: 'RLM-12X-LCD', imageUrl: '/models/rl14.webp' },
  { id: 'm11', brandId: 'b7', modelName: 'Realme 5', lcdScreenCode: 'OPP-A5-2020', imageUrl: '/models/m9.webp', batteryImageUrl: '/models/m11-battery.webp' },
  { id: 'm20', brandId: 'b7', modelName: 'Realme C11', lcdScreenCode: 'OPP-A5-2020', imageUrl: '/models/m9.webp', batteryImageUrl: '/models/m11-battery.webp' },
  { id: 'nar1', brandId: 'b7', modelName: 'Narzo 30A', lcdScreenCode: 'OPP-A12-LCD', imageUrl: '/models/op1.webp', batteryImageUrl: '/models/op1-battery.webp' },
  { id: 'nar2', brandId: 'b7', modelName: 'Narzo 50A', lcdScreenCode: 'OPP-A12-LCD', imageUrl: '/models/op1.webp', batteryImageUrl: '/models/op1-battery.webp' },

  // --- NEW COMPATIBLE REALME SCREEN MODELS (RLM C55) ---
  { id: 'rl_c55', brandId: 'b7', modelName: 'Realme C55', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_n55', brandId: 'b7', modelName: 'Realme N55', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c67', brandId: 'b7', modelName: 'Realme C67', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c67_5g', brandId: 'b7', modelName: 'Realme C67 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_n65_4g', brandId: 'b7', modelName: 'Realme N65 4G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c63_5g', brandId: 'b7', modelName: 'Realme C63 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c73_5g', brandId: 'b7', modelName: 'Realme C73 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c75_5g', brandId: 'b7', modelName: 'Realme C75 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c75x_4g', brandId: 'b7', modelName: 'Realme C75x 4G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_14x_5g', brandId: 'b7', modelName: 'Realme 14x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_nar30lite', brandId: 'b7', modelName: 'Narzo 30 Lite', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_p3lite', brandId: 'b7', modelName: 'Realme P3 Lite', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_13_5g', brandId: 'b7', modelName: 'Realme 13 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_nar70x_5g', brandId: 'b7', modelName: 'Narzo 70x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_nar80x_5g', brandId: 'b7', modelName: 'Narzo 80x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c75_4g', brandId: 'b7', modelName: 'Realme C75 4G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_px3_5g', brandId: 'b7', modelName: 'Realme Px3 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_c65_4g', brandId: 'b7', modelName: 'Realme C65 4G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_nar60x', brandId: 'b7', modelName: 'Narzo 60x', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'rl_12x_5g', brandId: 'b7', modelName: 'Realme 12x 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },

  // --- ONEPLUS ---
  { id: 'op_nord_n30', brandId: 'b12', modelName: 'OnePlus Nord N30 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },
  { id: 'op_nord_ce3_lite', brandId: 'b12', modelName: 'OnePlus Nord CE 3 Lite 5G', lcdScreenCode: 'UNI-RLM-C55-LCD', imageUrl: '/models/op14.webp', batteryImageUrl: '/models/op22-battery.webp' },

  // --- INFINIX ---
  // Box 1: UNI-X6515-LCD
  { id: 'inf_smart7', brandId: 'b8', modelName: 'Infinix Smart 7', lcdScreenCode: 'UNI-X6515-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD', screenSize: '6.6 inches', alternativeNames: 'X6515, X6515D', repairDifficulty: 'متوسط', touchIcModel: 'FT8719 / GT1151', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'inf_smart7hd', brandId: 'b8', modelName: 'Infinix Smart 7 HD', lcdScreenCode: 'UNI-X6515-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD', screenSize: '6.6 inches', alternativeNames: 'X6516', repairDifficulty: 'متوسط', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'inf_smart7plus', brandId: 'b8', modelName: 'Infinix Smart 7+', lcdScreenCode: 'UNI-X6515-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD', screenSize: '6.6 inches', alternativeNames: 'X6517, X6517B', repairDifficulty: 'متوسط', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'inf_hot30i', brandId: 'b8', modelName: 'Infinix Hot 30i', lcdScreenCode: 'UNI-X6515-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'X669, X609D', repairDifficulty: 'متوسط', touchIcModel: 'FT8719', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },

  // Box 2: UNI-X6531-LCD
  { id: 'inf_hot50_5g', brandId: 'b8', modelName: 'Infinix Hot 50 5G', lcdScreenCode: 'UNI-X6531-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.7 inches', alternativeNames: 'X6531, X6531B', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'inf_hot50i', brandId: 'b8', modelName: 'Infinix Hot 50i', lcdScreenCode: 'UNI-X6531-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.7 inches', alternativeNames: 'X6531D', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'inf_smart9', brandId: 'b8', modelName: 'Infinix Smart 9', lcdScreenCode: 'UNI-X6531-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.7 inches', alternativeNames: 'X6532', repairDifficulty: 'متوسط', touchIcModel: 'GT1252' , imageUrl: '/models/inf_smart9.webp' },
  { id: 'inf_smart9hd', brandId: 'b8', modelName: 'Infinix Smart 9 HD', lcdScreenCode: 'UNI-X6531-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.7 inches', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'inf_note50x_5g', brandId: 'b8', modelName: 'Infinix Note 50X 5G', lcdScreenCode: 'UNI-X6531-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.7 inches', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot50_5g.webp' },

  // Box 3: UNI-X6816-LCD
  { id: 'inf_hot12play', brandId: 'b8', modelName: 'Infinix Hot 12 Play', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'inf_hot12i', brandId: 'b8', modelName: 'Infinix Hot 12i', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'inf_hot12', brandId: 'b8', modelName: 'Infinix Hot 12', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'inf_hot20play', brandId: 'b8', modelName: 'Infinix Hot 20 Play', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'inf_hot30play', brandId: 'b8', modelName: 'Infinix Hot 30 Play', lcdScreenCode: 'UNI-X6816-LCD' , imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },

  // Box 4: UNI-X6525-LCD
  { id: 'inf_smart8', brandId: 'b8', modelName: 'Infinix Smart 8', lcdScreenCode: 'UNI-X6525-LCD', fpcPins: '34-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'X6525', repairDifficulty: 'متوسط', touchIcModel: 'GT1151 / FT8719', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'inf_smart8hd', brandId: 'b8', modelName: 'Infinix Smart 8 HD', lcdScreenCode: 'UNI-X6525-LCD', fpcPins: '34-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'X6525B', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'inf_smart8plus', brandId: 'b8', modelName: 'Infinix Smart 8+', lcdScreenCode: 'UNI-X6525-LCD', fpcPins: '34-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'X6525D', repairDifficulty: 'متوسط', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'inf_smart8pro', brandId: 'b8', modelName: 'Infinix Smart 8 Pro', lcdScreenCode: 'UNI-X6525-LCD', fpcPins: '34-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'X6525F', repairDifficulty: 'متوسط', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'inf_hot40i', brandId: 'b8', modelName: 'Infinix Hot 40i', lcdScreenCode: 'UNI-X6525-LCD', fpcPins: '34-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'X6528, X6528B', repairDifficulty: 'متوسط', touchIcModel: 'FT8719' , imageUrl: '/models/inf_hot40i.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'inf_hot40', brandId: 'b8', modelName: 'Infinix Hot 40', lcdScreenCode: 'UNI-SPK20_HOT40-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (90Hz)', screenSize: '6.78 inches', alternativeNames: 'X6836, lcd compatible hot 40', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot40.webp', batteryImageUrl: '/models/inf_hot40-battery.webp' },
  { id: 'inf_hot40pro', brandId: 'b8', modelName: 'Infinix Hot 40 Pro', lcdScreenCode: 'UNI-SPK20_HOT40-LCD', fpcPins: '40-Pin', displayType: 'IPS LCD (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X6837, lcd compatible hot 40 pro', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot40.webp', batteryImageUrl: '/models/inf_hot40-battery.webp' },

  // Box 5: UNI-X688-LCD
  { id: 'inf_hot10play', brandId: 'b8', modelName: 'Infinix Hot 10 Play', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },
  { id: 'inf_hot11play', brandId: 'b8', modelName: 'Infinix Hot 11 Play', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },

  // Box 6: UNI-X650-LCD
  { id: 'inf_hot8', brandId: 'b8', modelName: 'Infinix Hot 8', lcdScreenCode: 'UNI-X650-LCD', imageUrl: '/models/inf_hot8.webp', batteryImageUrl: '/models/inf_hot8-battery.webp' },
  { id: 'inf_hot8lite', brandId: 'b8', modelName: 'Infinix Hot 8 Lite', lcdScreenCode: 'UNI-X650-LCD', imageUrl: '/models/inf_hot8.webp', batteryImageUrl: '/models/inf_hot8-battery.webp' },

  // Box 7: UNI-X653-LCD
  { id: 'inf_smart4c', brandId: 'b8', modelName: 'Infinix Smart 4C', lcdScreenCode: 'UNI-X653-LCD', imageUrl: '/models/tec_pop3plus.webp', batteryImageUrl: '/models/tec_pop3plus-battery.webp' },
  { id: 'inf_smart4', brandId: 'b8', modelName: 'Infinix Smart 4', lcdScreenCode: 'UNI-X653-LCD', imageUrl: '/models/tec_pop3plus.webp', batteryImageUrl: '/models/tec_pop3plus-battery.webp' },

  // Box 9: UNI-X657-LCD
  { id: 'inf_smart5', brandId: 'b8', modelName: 'Infinix Smart 5', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'inf_smart5a', brandId: 'b8', modelName: 'Infinix Smart 5A', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },

  // Box 10: UNI-X668-LCD
  { id: 'inf_hot12pro', brandId: 'b8', modelName: 'Infinix Hot 12 Pro', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },

  // Box 11: UNI-X682-LCD
  { id: 'inf_hot10_box11', brandId: 'b8', modelName: 'Infinix Hot 10', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },
  { id: 'inf_hot10i', brandId: 'b8', modelName: 'Infinix Hot 10i (X665)', lcdScreenCode: 'UNI-X682-LCD', displayType: 'IPS LCD', screenSize: '6.52 inches', alternativeNames: 'X665, X665B, X665C, lcd compatible x665', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },
  { id: 'inf_note8i', brandId: 'b8', modelName: 'Infinix Note 8i', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },

  // Box 12: UNI-X689-LCD
  { id: 'inf_hot10s', brandId: 'b8', modelName: 'Infinix Hot 10S', lcdScreenCode: 'UNI-X689-LCD', imageUrl: '/models/itel_p38_pro.webp' },
  { id: 'inf_hot10t', brandId: 'b8', modelName: 'Infinix Hot 10T', lcdScreenCode: 'UNI-X689-LCD', imageUrl: '/models/itel_p38_pro.webp' },
  { id: 'inf_smart6plus_box12', brandId: 'b8', modelName: 'Infinix Smart 6 Plus', lcdScreenCode: 'UNI-X689-LCD', imageUrl: '/models/itel_p38_pro.webp' },

  // Box 13: UNI-KG6K-LCD
  { id: 'inf_smart6plus_box13', brandId: 'b8', modelName: 'Infinix Smart 6+', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },

  // Box 14: UNI-X6812-LCD
  { id: 'inf_hot11s', brandId: 'b8', modelName: 'Infinix Hot 11S', lcdScreenCode: 'UNI-X6812-LCD', imageUrl: '/models/inf_hot11s.webp', batteryImageUrl: '/models/inf_hot11s-battery.webp' },
  { id: 'inf_zero5g', brandId: 'b8', modelName: 'Infinix Zero 5G', lcdScreenCode: 'UNI-X6812-LCD', imageUrl: '/models/inf_hot11s.webp', batteryImageUrl: '/models/inf_hot11s-battery.webp' },
  { id: 'inf_hot20s', brandId: 'b8', modelName: 'Infinix Hot 20S', lcdScreenCode: 'UNI-X6812-LCD', imageUrl: '/models/inf_hot11s.webp', batteryImageUrl: '/models/inf_hot11s-battery.webp' },

  // Box 15: UNI-X693-LCD
  { id: 'inf_note10', brandId: 'b8', modelName: 'Infinix Note 10', lcdScreenCode: 'UNI-X693-LCD', imageUrl: '/models/inf_note10.webp', batteryImageUrl: '/models/tec_pova2-battery.webp' },
  { id: 'inf_note11s', brandId: 'b8', modelName: 'Infinix Note 11S', lcdScreenCode: 'UNI-X693-LCD', imageUrl: '/models/inf_note10.webp', batteryImageUrl: '/models/tec_pova2-battery.webp' },
  { id: 'inf_note11pro', brandId: 'b8', modelName: 'Infinix Note 11 Pro', lcdScreenCode: 'UNI-X693-LCD', imageUrl: '/models/inf_note10.webp', batteryImageUrl: '/models/tec_pova2-battery.webp' },

  // Box 17: UNI-X680-LCD
  { id: 'inf_smart4plus', brandId: 'b8', modelName: 'Infinix Smart 4+', lcdScreenCode: 'UNI-X680-LCD', imageUrl: '/models/inf_smart4plus.webp', batteryImageUrl: '/models/inf_smart4plus-battery.webp' },
  { id: 'inf_hot9play', brandId: 'b8', modelName: 'Infinix Hot 9 Play', lcdScreenCode: 'UNI-X680-LCD', imageUrl: '/models/inf_smart4plus.webp', batteryImageUrl: '/models/inf_smart4plus-battery.webp' },

  // Box 18: UNI-UNI_X6512-LCD
  { id: 'inf_smart6hd', brandId: 'b8', modelName: 'Infinix Smart 6HD', lcdScreenCode: 'UNI-X6512-LCD', imageUrl: '/models/inf_smart6hd.webp', batteryImageUrl: '/models/inf_smart6hd-battery.webp' },

  // Box 19: UNI-X6511-LCD
  { id: 'inf_smart6', brandId: 'b8', modelName: 'Infinix Smart 6', lcdScreenCode: 'UNI-X6511-LCD', imageUrl: '/models/inf_smart6.webp', batteryImageUrl: '/models/inf_smart6-battery.webp' },

  // Box 20: UNI-X660-LCD
  { id: 'inf_s5pro', brandId: 'b8', modelName: 'Infinix S5 Pro', lcdScreenCode: 'UNI-X660-LCD', imageUrl: '/models/inf_s5pro.webp', batteryImageUrl: '/models/inf_s5pro-battery.webp' },

  // Other Infinix Models preserved
  { id: 'inf2', brandId: 'b8', modelName: 'Infinix GT 10 Pro', lcdScreenCode: 'INF-GT10-OLED', imageUrl: '/models/inf2.webp', batteryImageUrl: '/models/inf2-battery.webp' },
  { id: 'inf20', brandId: 'b8', modelName: 'Infinix Note 10 Pro', lcdScreenCode: 'INF-N10P-LCD', imageUrl: '/models/inf20.webp', batteryImageUrl: '/models/inf20-battery.webp' },
  { id: 'inf21', brandId: 'b8', modelName: 'Infinix Note 11', lcdScreenCode: 'INF-N11-AMOLED', imageUrl: '/models/inf21.webp', batteryImageUrl: '/models/inf21-battery.webp' },
  { id: 'inf22', brandId: 'b8', modelName: 'Infinix Note 12', lcdScreenCode: 'INF-N12-AMOLED', imageUrl: '/models/inf22.webp', batteryImageUrl: '/models/inf22-battery.webp' },
  { id: 'inf23', brandId: 'b8', modelName: 'Infinix Note 30', lcdScreenCode: 'INF-N30-LCD', imageUrl: '/models/inf23.webp', batteryImageUrl: '/models/inf23-battery.webp' },
  { id: 'inf24', brandId: 'b8', modelName: 'Infinix Note 30 Pro', lcdScreenCode: 'INF-N30-LCD', imageUrl: '/models/inf23.webp', batteryImageUrl: '/models/inf23-battery.webp' },
  { id: 'inf25', brandId: 'b8', modelName: 'Infinix Note 40', lcdScreenCode: 'INF-N40-AMOLED', imageUrl: '/models/inf25.webp', batteryImageUrl: '/models/inf25-battery.webp' },
  { id: 'inf26', brandId: 'b8', modelName: 'Infinix Note 40 Pro', lcdScreenCode: 'INF-N40-AMOLED', imageUrl: '/models/inf25.webp', batteryImageUrl: '/models/inf25-battery.webp' },
  { id: 'inf34', brandId: 'b8', modelName: 'Infinix Note 7', lcdScreenCode: 'INF-N7-LCD', imageUrl: '/models/inf34.webp', batteryImageUrl: '/models/inf34-battery.webp' },
  { id: 'inf35', brandId: 'b8', modelName: 'Infinix Note 7 Lite', lcdScreenCode: 'INF-N7-LCD', imageUrl: '/models/inf34.webp', batteryImageUrl: '/models/inf34-battery.webp' },
  { id: 'inf37', brandId: 'b8', modelName: 'Infinix Smart 5 Pro', lcdScreenCode: 'INF-SM5-LCD', imageUrl: '/models/inf37.webp', batteryImageUrl: '/models/inf37-battery.webp' },
  { id: 'inf40', brandId: 'b8', modelName: 'Infinix Zero 30 4G', lcdScreenCode: 'INF-Z30-OLED', imageUrl: '/models/inf40.webp', batteryImageUrl: '/models/inf40-battery.webp' },
  { id: 'inf41', brandId: 'b8', modelName: 'Infinix Zero 30 5G', lcdScreenCode: 'INF-Z30-OLED', imageUrl: '/models/inf40.webp', batteryImageUrl: '/models/inf40-battery.webp' },
  { id: 'inf42', brandId: 'b8', modelName: 'Infinix Zero 40 4G', lcdScreenCode: 'INF-Z40-OLED', imageUrl: '/models/inf42.webp', batteryImageUrl: '/models/inf42-battery.webp' },
  { id: 'inf43', brandId: 'b8', modelName: 'Infinix Zero 40 5G', lcdScreenCode: 'INF-Z40-OLED', imageUrl: '/models/inf42.webp', batteryImageUrl: '/models/inf42-battery.webp' },
  { id: 'inf44', brandId: 'b8', modelName: 'Infinix Zero 8', lcdScreenCode: 'INF-Z8-LCD', imageUrl: '/models/inf44.webp', batteryImageUrl: '/models/inf44-battery.webp' },
  { id: 'inf45', brandId: 'b8', modelName: 'Infinix Zero 8i', lcdScreenCode: 'INF-Z8-LCD', imageUrl: '/models/inf44.webp', batteryImageUrl: '/models/inf44-battery.webp' },
  { id: 'inf46', brandId: 'b8', modelName: 'Infinix Zero X', lcdScreenCode: 'INF-ZX-AMOLED', imageUrl: '/models/inf46.webp', batteryImageUrl: '/models/inf46-battery.webp' },
  { id: 'inf47', brandId: 'b8', modelName: 'Infinix Zero X Neo', lcdScreenCode: 'INF-ZX-AMOLED', imageUrl: '/models/inf46.webp', batteryImageUrl: '/models/inf46-battery.webp' },
  { id: 'inf48', brandId: 'b8', modelName: 'Infinix Zero X Pro', lcdScreenCode: 'INF-ZX-AMOLED', imageUrl: '/models/inf46.webp', batteryImageUrl: '/models/inf46-battery.webp' },


  // --- TECNO ---
  // Box 1: UNI-X6515-LCD
  { id: 'tec_pop7', brandId: 'b9', modelName: 'Tecno Pop 7', lcdScreenCode: 'UNI-X6515-LCD' , imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'tec_pop7pro', brandId: 'b9', modelName: 'Tecno Pop 7 Pro', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'tec_spark_go_2023', brandId: 'b9', modelName: 'Tecno Spark Go 2023', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'tec_spark_10c', brandId: 'b9', modelName: 'Tecno Spark 10C', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'tec_spark_10_5g', brandId: 'b9', modelName: 'Tecno Spark 10 5G', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },

  // Box 2: UNI-X6531-LCD
  { id: 'tec_pop9', brandId: 'b9', modelName: 'Tecno Pop 9', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_pop9_5g', brandId: 'b9', modelName: 'Tecno Pop 9 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_spark_go_1s', brandId: 'b9', modelName: 'Tecno Spark Go 1S', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_spark_go_1', brandId: 'b9', modelName: 'Tecno Spark Go 1', lcdScreenCode: 'UNI-X6531-LCD', displayType: 'IPS LCD (120Hz)', screenSize: '6.67 inches', alternativeNames: 'spark go 1, KL4, KL4a, lcd compatible spark go 1', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_spark_30c_5g', brandId: 'b9', modelName: 'Tecno Spark 30C 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_pova_neo_6_5g', brandId: 'b9', modelName: 'Tecno Pova Neo 6 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_spark_30_5g', brandId: 'b9', modelName: 'Tecno Spark 30 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },

  // Box 3: UNI-X6816-LCD
  { id: 'tec_pova4', brandId: 'b9', modelName: 'Tecno Pova 4', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'tec_pova_neo2', brandId: 'b9', modelName: 'Tecno Pova Neo 2', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },
  { id: 'tec_pova_neo3', brandId: 'b9', modelName: 'Tecno Pova Neo 3', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },

  // Box 4: UNI-X6525-LCD
  { id: 'tec_spark20c', brandId: 'b9', modelName: 'Tecno Spark 20C', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'tec_spark_go_2024', brandId: 'b9', modelName: 'Tecno Spark Go 2024', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'tec_pop8', brandId: 'b9', modelName: 'Tecno Pop 8', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },

  // Box 5: UNI-X688-LCD
  { id: 'tec_pova_neo', brandId: 'b9', modelName: 'Tecno Pova Neo', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },
  { id: 'tec_spark7_box5', brandId: 'b9', modelName: 'Tecno Spark 7', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },

  // Box 6: UNI-X650-LCD
  { id: 'tec_spark4', brandId: 'b9', modelName: 'Tecno Spark 4', lcdScreenCode: 'UNI-X650-LCD', imageUrl: '/models/inf_hot8.webp', batteryImageUrl: '/models/inf_hot8-battery.webp' },
  { id: 'tec_camon12', brandId: 'b9', modelName: 'Tecno Camon 12', lcdScreenCode: 'UNI-X650-LCD', imageUrl: '/models/inf_hot8.webp', batteryImageUrl: '/models/inf_hot8-battery.webp' },

  // Box 7: UNI-X653-LCD
  { id: 'tec_pop3plus', brandId: 'b9', modelName: 'Tecno Pop 3+', lcdScreenCode: 'UNI-X653-LCD' , imageUrl: '/models/tec_pop3plus.webp', batteryImageUrl: '/models/tec_pop3plus-battery.webp' },
  { id: 'tec_spark4_lite', brandId: 'b9', modelName: 'Tecno Spark 4 Lite', lcdScreenCode: 'UNI-X653-LCD', imageUrl: '/models/tec_pop3plus.webp', batteryImageUrl: '/models/tec_pop3plus-battery.webp' },
  { id: 'tec_spark_go_plus', brandId: 'b9', modelName: 'Tecno Spark Go+', lcdScreenCode: 'UNI-X653-LCD', imageUrl: '/models/tec_pop3plus.webp', batteryImageUrl: '/models/tec_pop3plus-battery.webp' },

  // Box 8: UNI-KE5-LCD
  { id: 'tec_spark_go_2020', brandId: 'b9', modelName: 'Tecno Spark Go 2020', lcdScreenCode: 'UNI-KE5-LCD', imageUrl: '/models/tec_spark6go.webp', batteryImageUrl: '/models/tec_spark6go-battery.webp' },
  { id: 'tec_spark_go_2021', brandId: 'b9', modelName: 'Tecno Spark Go 2021', lcdScreenCode: 'UNI-KE5-LCD', imageUrl: '/models/tec_spark6go.webp', batteryImageUrl: '/models/tec_spark6go-battery.webp' },
  { id: 'tec_spark6go', brandId: 'b9', modelName: 'Tecno Spark 6 Go', lcdScreenCode: 'UNI-KE5-LCD' , imageUrl: '/models/tec_spark6go.webp', batteryImageUrl: '/models/tec_spark6go-battery.webp' },

  // Box 9: UNI-X657-LCD
  { id: 'tec_hot10lite', brandId: 'b9', modelName: 'Tecno Hot 10 Lite', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },

  // Box 10: UNI-X668-LCD
  { id: 'tec_spark9t', brandId: 'b9', modelName: 'Tecno Spark 9T', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },
  { id: 'tec_spark9', brandId: 'b9', modelName: 'Tecno Spark 9', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },
  { id: 'tec_spark8c', brandId: 'b9', modelName: 'Tecno Spark 8C', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },
  { id: 'tec_pop6pro', brandId: 'b9', modelName: 'Tecno Pop 6 Pro', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },

  // Box 11: UNI-X682-LCD
  { id: 'tec_camon16_box11', brandId: 'b9', modelName: 'Tecno Camon 16', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },
  { id: 'tec_camon16se', brandId: 'b9', modelName: 'Tecno Camon 16 SE', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },
  { id: 'tec_pova_box11', brandId: 'b9', modelName: 'Tecno Pova', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },
  { id: 'tec_spark6_box11', brandId: 'b9', modelName: 'Tecno Spark 6', lcdScreenCode: 'UNI-X682-LCD', imageUrl: '/models/inf_hot10_box11.webp', batteryImageUrl: '/models/tec_pova_box11-battery.webp' },

  // Box 12: UNI-X689-LCD
  { id: 'tec_spark7p', brandId: 'b9', modelName: 'Tecno Spark 7P', lcdScreenCode: 'UNI-X689-LCD', imageUrl: '/models/itel_p38_pro.webp' },

  // Box 13: UNI-KG6K-LCD
  { id: 'tec_spark8_box13', brandId: 'b9', modelName: 'Tecno Spark 8', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },
  { id: 'tec_spark8t', brandId: 'b9', modelName: 'Tecno Spark 8T', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },

  // Box 14: UNI-X6812-LCD
  { id: 'tec_camon17p', brandId: 'b9', modelName: 'Tecno Camon 17P', lcdScreenCode: 'UNI-X6812-LCD', imageUrl: '/models/inf_hot11s.webp', batteryImageUrl: '/models/inf_hot11s-battery.webp' },

  // Box 15: UNI-X693-LCD
  { id: 'tec_pova2', brandId: 'b9', modelName: 'Tecno Pova 2', lcdScreenCode: 'UNI-X693-LCD', imageUrl: '/models/inf_note10.webp', batteryImageUrl: '/models/tec_pova2-battery.webp' },
  { id: 'tec_pova3', brandId: 'b9', modelName: 'Tecno Pova 3', lcdScreenCode: 'UNI-X693-LCD', imageUrl: '/models/inf_note10.webp', batteryImageUrl: '/models/tec_pova2-battery.webp' },

  // Box 16: UNI-LC7-LCD
  { id: 'tec_spark5air', brandId: 'b9', modelName: 'Tecno Spark 5 Air', lcdScreenCode: 'UNI-LC7-LCD', imageUrl: '/models/tec_spark5air.webp', batteryImageUrl: '/models/tec_pouvoir4-battery.webp' },
  { id: 'tec_spark6air', brandId: 'b9', modelName: 'Tecno Spark 6 Air', lcdScreenCode: 'UNI-LC7-LCD', imageUrl: '/models/tec_spark5air.webp', batteryImageUrl: '/models/tec_pouvoir4-battery.webp' },
  { id: 'tec_pouvoir4pro', brandId: 'b9', modelName: 'Tecno Pouvoir 4 Pro', lcdScreenCode: 'UNI-LC7-LCD', imageUrl: '/models/tec_spark5air.webp', batteryImageUrl: '/models/tec_pouvoir4-battery.webp' },
  { id: 'tec_pouvoir4', brandId: 'b9', modelName: 'Tecno Pouvoir 4', lcdScreenCode: 'UNI-LC7-LCD', imageUrl: '/models/tec_spark5air.webp', batteryImageUrl: '/models/tec_pouvoir4-battery.webp' },

  // Box 20: UNI-X660-LCD
  { id: 'tec_camon15', brandId: 'b9', modelName: 'Tecno Camon 15', lcdScreenCode: 'UNI-X660-LCD', imageUrl: '/models/inf_s5pro.webp', batteryImageUrl: '/models/inf_s5pro-battery.webp' },
  { id: 'tec_camon15premium', brandId: 'b9', modelName: 'Tecno Camon 15 Premium', lcdScreenCode: 'UNI-X660-LCD', imageUrl: '/models/inf_s5pro.webp', batteryImageUrl: '/models/inf_s5pro-battery.webp' },

  // Other Tecno Models preserved
  { id: 'tc1', brandId: 'b9', modelName: 'Tecno Camon 11 (CF7)', lcdScreenCode: 'TEC-C11-LCD', imageUrl: '/models/tc1.webp', batteryImageUrl: '/models/tc1-battery.webp' },
  { id: 'tc2', brandId: 'b9', modelName: 'Tecno Camon 11 Pro (CF8)', lcdScreenCode: 'TEC-C11-LCD', imageUrl: '/models/tc1.webp', batteryImageUrl: '/models/tc1-battery.webp' },
  { id: 'tc4', brandId: 'b9', modelName: 'Tecno Camon 12 Air (CC6)', lcdScreenCode: 'TEC-C12A-LCD', imageUrl: '/models/tc4.webp', batteryImageUrl: '/models/tc4-battery.webp' },
  { id: 'tc5', brandId: 'b9', modelName: 'Tecno Camon 12 Pro (CC9)', lcdScreenCode: 'TEC-C12-AMOLED', imageUrl: '/models/tc5.webp', batteryImageUrl: '/models/tc5-battery.webp' },
  { id: 'tc7', brandId: 'b9', modelName: 'Tecno Camon 15 Air (CD6)', lcdScreenCode: 'TEC-C15-LCD', imageUrl: '/models/tc7.webp', batteryImageUrl: '/models/tc7-battery.webp' },
  { id: 'tc8', brandId: 'b9', modelName: 'Tecno Camon 15 Pro (CD8)', lcdScreenCode: 'TEC-C15P-LCD', imageUrl: '/models/tc8.webp', batteryImageUrl: '/models/tc8-battery.webp' },
  { id: 'tc10', brandId: 'b9', modelName: 'Tecno Camon 16 Premier (CE9)', lcdScreenCode: 'TEC-C16P-LCD', imageUrl: '/models/tc10.webp', batteryImageUrl: '/models/tc10-battery.webp' },
  { id: 'tc11', brandId: 'b9', modelName: 'Tecno Camon 16 Pro (CE8)', lcdScreenCode: 'TEC-C16-LCD', imageUrl: '/models/tc11.webp', batteryImageUrl: '/models/tc11-battery.webp' },
  { id: 'tc12', brandId: 'b9', modelName: 'Tecno Camon 17 (CG6)', lcdScreenCode: 'TEC-C17-LCD', imageUrl: '/models/tc12.webp', batteryImageUrl: '/models/tc12-battery.webp' },
  { id: 'tc13', brandId: 'b9', modelName: 'Tecno Camon 17 Pro (CG8)', lcdScreenCode: 'TEC-C17-LCD', imageUrl: '/models/tc12.webp', batteryImageUrl: '/models/tc12-battery.webp' },
  { id: 'tc15', brandId: 'b9', modelName: 'Tecno Camon 18 (CH6)', lcdScreenCode: 'TEC-C18-LCD', imageUrl: '/models/tc15.webp', batteryImageUrl: '/models/tc15-battery.webp' },
  { id: 'tc16', brandId: 'b9', modelName: 'Tecno Camon 18 Premier (CH9)', lcdScreenCode: 'TEC-C18-AMOLED', imageUrl: '/models/tc16.webp', batteryImageUrl: '/models/tc16-battery.webp' },
  { id: 'tc17', brandId: 'b9', modelName: 'Tecno Camon 18i (CH6I)', lcdScreenCode: 'TEC-C18-LCD', imageUrl: '/models/tc15.webp', batteryImageUrl: '/models/tc15-battery.webp' },
  { id: 'tc18', brandId: 'b9', modelName: 'Tecno Camon 18P (CH7)', lcdScreenCode: 'TEC-C18-LCD', imageUrl: '/models/tc15.webp', batteryImageUrl: '/models/tc15-battery.webp' },
  { id: 'tc19', brandId: 'b9', modelName: 'Tecno Camon 19 (CI6)', lcdScreenCode: 'TEC-C19-LCD', imageUrl: '/models/tc19.webp', batteryImageUrl: '/models/tc19-battery.webp' },
  { id: 'tc20', brandId: 'b9', modelName: 'Tecno Camon 19 Neo (CI6N)', lcdScreenCode: 'TEC-C19-LCD', imageUrl: '/models/tc19.webp', batteryImageUrl: '/models/tc19-battery.webp' },
  { id: 'tc21', brandId: 'b9', modelName: 'Tecno Camon 19 Pro (CI8)', lcdScreenCode: 'TEC-C19-LCD', imageUrl: '/models/tc19.webp', batteryImageUrl: '/models/tc19-battery.webp' },
  { id: 'tc22', brandId: 'b9', modelName: 'Tecno Camon 19 Pro 5G (CI7n)', lcdScreenCode: 'TEC-C19-LCD', imageUrl: '/models/tc19.webp', batteryImageUrl: '/models/tc19-battery.webp' },
  { id: 'tc23', brandId: 'b9', modelName: 'Tecno Camon 20 (CH6i)', lcdScreenCode: 'TEC-C20-AMOLED', imageUrl: '/models/tc23.webp', batteryImageUrl: '/models/tc23-battery.webp' },
  { id: 'tc24', brandId: 'b9', modelName: 'Tecno Camon 20 Pro (CK6n)', lcdScreenCode: 'TEC-C20-AMOLED', imageUrl: '/models/tc23.webp', batteryImageUrl: '/models/tc23-battery.webp' },
  { id: 'tc25', brandId: 'b9', modelName: 'Tecno Camon 20 Pro 5G (CK8n)', lcdScreenCode: 'TEC-C20-AMOLED', imageUrl: '/models/tc23.webp', batteryImageUrl: '/models/tc23-battery.webp' },
  { id: 'tc26', brandId: 'b9', modelName: 'Tecno Camon 20 Premier 5G (CK9n)', lcdScreenCode: 'TEC-C20-AMOLED', imageUrl: '/models/tc23.webp', batteryImageUrl: '/models/tc23-battery.webp' },
  { id: 'tc27', brandId: 'b9', modelName: 'Tecno Pop 5 (BD2)', lcdScreenCode: 'TEC-BD2-LCD' , imageUrl: '/models/tc27.webp', batteryImageUrl: '/models/tc27-battery.webp' },
  { id: 'tc28', brandId: 'b9', modelName: 'Tecno Pop 5 Go (BD1)', lcdScreenCode: 'TEC-BD2-LCD', imageUrl: '/models/tc27.webp', batteryImageUrl: '/models/tc27-battery.webp' },
  { id: 'tc29', brandId: 'b9', modelName: 'Tecno Pop 5 LTE (BD6)', lcdScreenCode: 'TEC-BD6-LCD', imageUrl: '/models/tc29.webp', batteryImageUrl: '/models/tc29-battery.webp' },
  { id: 'tc30', brandId: 'b9', modelName: 'Tecno Pop 5 Pro (BD4)', lcdScreenCode: 'TEC-BD6-LCD', imageUrl: '/models/tc29.webp', batteryImageUrl: '/models/tc29-battery.webp' },
  { id: 'tc31', brandId: 'b9', modelName: 'Tecno Pop 6 (BE6)', lcdScreenCode: 'TEC-BE6-LCD', imageUrl: '/models/tc31.webp', batteryImageUrl: '/models/tc31-battery.webp' },
  { id: 'tc38', brandId: 'b9', modelName: 'Tecno Pova 4 Pro (LG8)', lcdScreenCode: 'TEC-LG8-AMOLED', imageUrl: '/models/tc38.webp', batteryImageUrl: '/models/tc38-battery.webp' },
  { id: 'tc39', brandId: 'b9', modelName: 'Tecno Pova 5 (LH7n)', lcdScreenCode: 'TEC-LH7-LCD', imageUrl: '/models/tc39.webp', batteryImageUrl: '/models/tc39-battery.webp' },
  { id: 'tc40', brandId: 'b9', modelName: 'Tecno Pova 5 Pro 5G (LH8n)', lcdScreenCode: 'TEC-LH8-LCD', imageUrl: '/models/tc40.webp', batteryImageUrl: '/models/tc40-battery.webp' },
  { id: 'tc44', brandId: 'b9', modelName: 'Tecno Spark 10 (KI5k)', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'tc45', brandId: 'b9', modelName: 'Tecno Spark 10 Pro (KI7)', lcdScreenCode: 'TEC-KI7-LCD', imageUrl: '/models/tc45.webp', batteryImageUrl: '/models/tc45-battery.webp' },
  { id: 'tc47', brandId: 'b9', modelName: 'Tecno Spark 20 (KJ5)', lcdScreenCode: 'UNI-SPK20_HOT40-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'spark 20, KJ5, lcd compatible spark 20', repairDifficulty: 'متوسط', imageUrl: '/models/inf_hot40.webp', batteryImageUrl: '/models/inf_hot40-battery.webp' },
  { id: 'tc48', brandId: 'b9', modelName: 'Tecno Spark 20 Pro (KJ6)', lcdScreenCode: 'UNI-SPK20_HOT40-LCD', displayType: 'IPS LCD (120Hz)', screenSize: '6.78 inches', alternativeNames: 'spark 20 pro, KJ6, lcd compatible spark 20 pro', repairDifficulty: 'متوسط' , imageUrl: '/models/tc48.webp', batteryImageUrl: '/models/inf_hot40-battery.webp' },
  { id: 'tc49', brandId: 'b9', modelName: 'Tecno Spark 20 Pro Plus (KJ7)', lcdScreenCode: 'TEC-KJ7-AMOLED', imageUrl: '/models/tc49.webp', batteryImageUrl: '/models/tc49-battery.webp' },
  { id: 'tc52', brandId: 'b9', modelName: 'Tecno Spark 5 (KD7)', lcdScreenCode: 'TEC-KD7-LCD', imageUrl: '/models/tc52.webp', batteryImageUrl: '/models/tc52-battery.webp' },
  { id: 'tc58', brandId: 'b9', modelName: 'Tecno Spark 8 Pro (KG8)', lcdScreenCode: 'TEC-KG8-LCD', imageUrl: '/models/tc58.webp', batteryImageUrl: '/models/tc58-battery.webp' },
  { id: 'tc61', brandId: 'b9', modelName: 'Tecno Spark 9 Pro (KH7)', lcdScreenCode: 'TEC-KH7-LCD', imageUrl: '/models/tc61.webp', batteryImageUrl: '/models/tc61-battery.webp' },
  { id: 'tc64', brandId: 'b9', modelName: 'Tecno Spark Go 2022 (KG5)', lcdScreenCode: 'TEC-KG5-LCD', imageUrl: '/models/tc64.webp', batteryImageUrl: '/models/tc64-battery.webp' },


  // --- ITEL ---
  // Box 1: UNI-X6515-LCD
  { id: 'itel_p40', brandId: 'b10', modelName: 'Itel P40', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a60', brandId: 'b10', modelName: 'Itel A60', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a60s', brandId: 'b10', modelName: 'Itel A60s', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a05s', brandId: 'b10', modelName: 'Itel A05s', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_power55', brandId: 'b10', modelName: 'Itel Power 55', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_p55_5g', brandId: 'b10', modelName: 'Itel P55 5G', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a70', brandId: 'b10', modelName: 'Itel A70', lcdScreenCode: 'UNI-X6515-LCD', displayType: 'IPS LCD', screenSize: '6.6 inches', alternativeNames: 'itel a70, A665L, lcd compatible itel a70', repairDifficulty: 'متوسط' , imageUrl: '/models/itel_a70.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_s23', brandId: 'b10', modelName: 'Itel S23', lcdScreenCode: 'UNI-X6515-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'itel s23, S663L, lcd compatible itel s23', repairDifficulty: 'متوسط' , imageUrl: '/models/itel_s23.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },

  // Box 2: UNI-X6531-LCD
  { id: 'itel_p65', brandId: 'b10', modelName: 'Itel P65', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'itel_a80', brandId: 'b10', modelName: 'Itel A80', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'itel_p67', brandId: 'b10', modelName: 'Itel P67', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },

  // Box 3: UNI-X6816-LCD
  { id: 'itel_p40_plus', brandId: 'b10', modelName: 'Itel P40+', lcdScreenCode: 'UNI-X6816-LCD', imageUrl: '/models/inf_hot30play.webp', batteryImageUrl: '/models/itel_p40_plus-battery.webp' },

  // Box 4: UNI-X6525-LCD
  { id: 'itel_p55', brandId: 'b10', modelName: 'Itel P55', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'itel_p55_plus', brandId: 'b10', modelName: 'Itel P55+', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },
  { id: 'itel_a70s', brandId: 'b10', modelName: 'Itel A70S', lcdScreenCode: 'UNI-X6525-LCD', imageUrl: '/models/inf_smart8hd.webp', batteryImageUrl: '/models/itel_p55-battery.webp' },

  // Box 5: UNI-X688-LCD
  { id: 'itel_vision2_plus', brandId: 'b10', modelName: 'Itel Vision 2 +', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },
  { id: 'itel_p37pro', brandId: 'b10', modelName: 'Itel P37 Pro', lcdScreenCode: 'UNI-X688-LCD', imageUrl: '/models/inf_hot10play.webp' },

  // Box 9: UNI-X657-LCD
  { id: 'itel_p36_pro_lite', brandId: 'b10', modelName: 'Itel P36 Pro Lite', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'itel_p36', brandId: 'b10', modelName: 'Itel P36', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'itel_p37', brandId: 'b10', modelName: 'Itel P37', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'itel_vision1_plus', brandId: 'b10', modelName: 'Itel Vision 1+', lcdScreenCode: 'UNI-X657-LCD' , imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'itel_vision1_pro', brandId: 'b10', modelName: 'Itel Vision 1 Pro', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },
  { id: 'itel_vision2s', brandId: 'b10', modelName: 'Itel Vision 2S', lcdScreenCode: 'UNI-X657-LCD', imageUrl: '/models/itel_vision1_plus.webp', batteryImageUrl: '/models/itel_p36-battery.webp' },

  // Box 10: UNI-X668-LCD
  { id: 'itel_vision5', brandId: 'b10', modelName: 'Itel Vision 5', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },
  { id: 'itel_p38', brandId: 'b10', modelName: 'Itel P38', lcdScreenCode: 'UNI-X668-LCD', imageUrl: '/models/inf_hot12pro.webp' },

  // Box 12: UNI-X689-LCD
  { id: 'itel_p38_pro', brandId: 'b10', modelName: 'Itel P38 Pro', lcdScreenCode: 'UNI-X689-LCD' , imageUrl: '/models/itel_p38_pro.webp' },
  { id: 'itel_vision3_plus', brandId: 'b10', modelName: 'Itel Vision 3 Plus', lcdScreenCode: 'UNI-X689-LCD', imageUrl: '/models/itel_p38_pro.webp' },

  // Box 13: UNI-KG6K-LCD
  { id: 'itel_a49', brandId: 'b10', modelName: 'Itel A49', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },
  { id: 'itel_a58_pro_4g', brandId: 'b10', modelName: 'Itel A58 Pro 4G', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },
  { id: 'itel_a58', brandId: 'b10', modelName: 'Itel A58', lcdScreenCode: 'UNI-KG6K-LCD', imageUrl: '/models/inf_smart6plus_box13.webp', batteryImageUrl: '/models/itel_a49-battery.webp' },

  // Other Itel Models preserved
  { id: 'it1', brandId: 'b10', modelName: 'Itel A56', lcdScreenCode: 'ITL-A56-LCD', imageUrl: '/models/it1.webp', batteryImageUrl: '/models/it1-battery.webp' },
  { id: 'it5', brandId: 'b10', modelName: 'Itel S16', lcdScreenCode: 'ITL-S16-LCD', imageUrl: '/models/it5.webp' },
  { id: 'it6', brandId: 'b10', modelName: 'Itel S17', lcdScreenCode: 'ITL-S17-LCD', imageUrl: '/models/it6.webp' },
  { id: 'it8', brandId: 'b10', modelName: 'Itel Vision 2', lcdScreenCode: 'ITL-V2-LCD', imageUrl: '/models/it8.webp', batteryImageUrl: '/models/it8-battery.webp' },

  // --- GOOGLE ---
  { id: 'ggl_px9_pxl', brandId: 'b13', modelName: 'Google Pixel 9 Pro XL', lcdScreenCode: 'GGL-PX9PXL-LTPO', displayType: 'LTPO OLED (120Hz)', screenSize: '6.8 inches', alternativeNames: 'Pixel 9 Pro XL', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px9_pxl.webp', batteryImageUrl: '/models/ggl_px9_pxl-battery.webp' },
  { id: 'ggl_px9_pro', brandId: 'b13', modelName: 'Google Pixel 9 Pro', lcdScreenCode: 'GGL-PX9PRO-LTPO', displayType: 'LTPO OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'Pixel 9 Pro', screenProtectorCode: 'GGL-PX9_9PRO-GLASS', batteryCode: 'GGL-PX9_9PRO-BATT', repairDifficulty: 'متوسط', imageUrl: '/models/ggl_px9_pro.webp', batteryImageUrl: '/models/ggl_px9-battery.webp' },
  { id: 'ggl_px9', brandId: 'b13', modelName: 'Google Pixel 9', lcdScreenCode: 'GGL-PX9-OLED', displayType: 'OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'Pixel 9', screenProtectorCode: 'GGL-PX9_9PRO-GLASS', batteryCode: 'GGL-PX9_9PRO-BATT', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px9.webp', batteryImageUrl: '/models/ggl_px9-battery.webp' },
  { id: 'ggl_px9_fold', brandId: 'b13', modelName: 'Google Pixel 9 Pro Fold', lcdScreenCode: 'GGL-PX9PF-LTPO', displayType: 'Foldable LTPO OLED (120Hz)', screenSize: '8.0 inches', alternativeNames: 'Pixel 9 Pro Fold, Fold 2', repairDifficulty: 'صعب', imageUrl: '/models/ggl_px9_fold.webp', batteryImageUrl: '/models/ggl_px9_fold-battery.webp' },
  { id: 'ggl_px8a', brandId: 'b13', modelName: 'Google Pixel 8a', lcdScreenCode: 'GGL-PX8A-OLED', displayType: 'OLED (120Hz)', screenSize: '6.1 inches', alternativeNames: 'Pixel 8a', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px8a.webp', batteryImageUrl: '/models/ggl_px8a-battery.webp' },
  { id: 'ggl_px8_pro', brandId: 'b13', modelName: 'Google Pixel 8 Pro', lcdScreenCode: 'GGL-PX8P-LTPO', displayType: 'LTPO OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'Pixel 8 Pro', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px8_pro.webp', batteryImageUrl: '/models/ggl_px8_pro-battery.webp' },
  { id: 'ggl_px8', brandId: 'b13', modelName: 'Google Pixel 8', lcdScreenCode: 'GGL-PX8-OLED', displayType: 'OLED (120Hz)', screenSize: '6.2 inches', alternativeNames: 'Pixel 8', repairDifficulty: 'متوسط', imageUrl: '/models/ggl_px8.webp', batteryImageUrl: '/models/ggl_px8-battery.webp' },
  { id: 'ggl_px_fold', brandId: 'b13', modelName: 'Google Pixel Fold', lcdScreenCode: 'GGL-PXFLD-OLED', displayType: 'Foldable OLED (120Hz)', screenSize: '7.6 inches', alternativeNames: 'Pixel Fold', repairDifficulty: 'صعب', imageUrl: '/models/ggl_px_fold.webp', batteryImageUrl: '/models/ggl_px_fold-battery.webp' },
  { id: 'ggl_px_tablet', brandId: 'b13', modelName: 'Google Pixel Tablet', lcdScreenCode: 'GGL-PXTB-LCD', displayType: 'IPS LCD', screenSize: '10.95 inches', alternativeNames: 'Pixel Tablet', repairDifficulty: 'سهل', imageUrl: '/models/ggl_px_tablet.webp' },
  { id: 'ggl_px7a', brandId: 'b13', modelName: 'Google Pixel 7a', lcdScreenCode: 'GGL-PX7A-OLED', displayType: 'OLED (90Hz)', screenSize: '6.1 inches', alternativeNames: 'Pixel 7a', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px7a.webp', batteryImageUrl: '/models/ggl_px7a-battery.webp' },
  { id: 'ggl_px7_pro', brandId: 'b13', modelName: 'Google Pixel 7 Pro', lcdScreenCode: 'GGL-PX7P-LTPO', displayType: 'LTPO OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'Pixel 7 Pro', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px7_pro.webp', batteryImageUrl: '/models/ggl_px7_pro-battery.webp' },
  { id: 'ggl_px7', brandId: 'b13', modelName: 'Google Pixel 7', lcdScreenCode: 'GGL-PX7-OLED', displayType: 'OLED (90Hz)', screenSize: '6.3 inches', alternativeNames: 'Pixel 7', repairDifficulty: 'متوسط', imageUrl: '/models/ggl_px7.webp', batteryImageUrl: '/models/ggl_px7-battery.webp' },
  { id: 'ggl_px6a', brandId: 'b13', modelName: 'Google Pixel 6a', lcdScreenCode: 'GGL-PX6A-OLED', displayType: 'OLED', screenSize: '6.1 inches', alternativeNames: 'Pixel 6a', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px6a.webp', batteryImageUrl: '/models/ggl_px6a-battery.webp' },
  { id: 'ggl_px6_pro', brandId: 'b13', modelName: 'Google Pixel 6 Pro', lcdScreenCode: 'GGL-PX6P-LTPO', displayType: 'LTPO OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'Pixel 6 Pro', repairDifficulty: 'متوسط' , imageUrl: '/models/ggl_px6_pro.webp', batteryImageUrl: '/models/ggl_px6_pro-battery.webp' },
  { id: 'ggl_px6', brandId: 'b13', modelName: 'Google Pixel 6', lcdScreenCode: 'GGL-PX6-OLED', displayType: 'OLED (90Hz)', screenSize: '6.4 inches', alternativeNames: 'Pixel 6', repairDifficulty: 'متوسط', imageUrl: '/models/ggl_px6.webp', batteryImageUrl: '/models/ggl_px6-battery.webp' },

  // ==========================================
  // --- ADDITIONAL SAMSUNG (LEGACY & NEW) ---
  // ==========================================
  // Legacy J Series & Grand Prime
  { id: 'sam_g532', brandId: 'b1', modelName: 'Samsung Galaxy Grand Prime Plus', lcdScreenCode: 'SAM-GRANDPRIME-LCD', displayType: 'TFT LCD', screenSize: '5.0 inches', alternativeNames: 'G532, G532F, G532M, Grand Prime+', repairDifficulty: 'سهل', imageUrl: '/models/sam_g532.webp', batteryImageUrl: '/models/sam_g530-battery.webp' },
  { id: 'sam_g530', brandId: 'b1', modelName: 'Samsung Galaxy Grand Prime', lcdScreenCode: 'SAM-GRANDPRIME-LCD', displayType: 'TFT LCD', screenSize: '5.0 inches', alternativeNames: 'G530, G530H, G530F, G531', repairDifficulty: 'سهل', imageUrl: '/models/sam_g532.webp', batteryImageUrl: '/models/sam_g530-battery.webp' },
  { id: 'sam_j7prime', brandId: 'b1', modelName: 'Samsung Galaxy J7 Prime', lcdScreenCode: 'SAM-J7PRIME-LCD', displayType: 'PLS TFT', screenSize: '5.5 inches', alternativeNames: 'G610, G610F, G610M, On7 2016', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_j7prime.webp', batteryImageUrl: '/models/sam_j7prime-battery.webp' },
  { id: 'sam_on7_2016', brandId: 'b1', modelName: 'Samsung Galaxy On7 (2016)', lcdScreenCode: 'SAM-J7PRIME-LCD', displayType: 'PLS TFT', screenSize: '5.5 inches', alternativeNames: 'G6100, On7 Pro', repairDifficulty: 'متوسط', imageUrl: '/models/sam_j7prime.webp', batteryImageUrl: '/models/sam_j7prime-battery.webp' },
  { id: 'sam_j5prime', brandId: 'b1', modelName: 'Samsung Galaxy J5 Prime', lcdScreenCode: 'SAM-J5PRIME-LCD', displayType: 'PLS TFT', screenSize: '5.0 inches', alternativeNames: 'G570, G570F, G570M, On5 2016', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_j5prime.webp', batteryImageUrl: '/models/sam_j5prime-battery.webp' },
  { id: 'sam_on5_2016', brandId: 'b1', modelName: 'Samsung Galaxy On5 (2016)', lcdScreenCode: 'SAM-J5PRIME-LCD', displayType: 'PLS TFT', screenSize: '5.0 inches', alternativeNames: 'G5700', repairDifficulty: 'متوسط', imageUrl: '/models/sam_j5prime.webp', batteryImageUrl: '/models/sam_j5prime-battery.webp' },
  { id: 'sam_j7_2016', brandId: 'b1', modelName: 'Samsung Galaxy J7 (2016)', lcdScreenCode: 'SAM-J710-AMOLED', displayType: 'Super AMOLED', screenSize: '5.5 inches', alternativeNames: 'J710, J710F, J710FN, J710M', repairDifficulty: 'سهل', imageUrl: '/models/sam_j7_2016.webp', batteryImageUrl: '/models/sam_j7_2016-battery.webp' },
  { id: 'sam_j5_2016', brandId: 'b1', modelName: 'Samsung Galaxy J5 (2016)', lcdScreenCode: 'SAM-J510-AMOLED', displayType: 'Super AMOLED', screenSize: '5.2 inches', alternativeNames: 'J510, J510F, J510FN', repairDifficulty: 'سهل', imageUrl: '/models/sam_j5_2016.webp', batteryImageUrl: '/models/sam_j5_2016-battery.webp' },
  { id: 'sam_j3_2016', brandId: 'b1', modelName: 'Samsung Galaxy J3 (2016)', lcdScreenCode: 'SAM-J320-AMOLED', displayType: 'Super AMOLED', screenSize: '5.0 inches', alternativeNames: 'J320, J320F, J320H', repairDifficulty: 'سهل', imageUrl: '/models/sam_j3_2016.webp', batteryImageUrl: '/models/sam_j3_2016-battery.webp' },
  { id: 'sam_j4_core', brandId: 'b1', modelName: 'Samsung Galaxy J4 Core', lcdScreenCode: 'SAM-J410-LCD', displayType: 'IPS LCD', screenSize: '6.0 inches', alternativeNames: 'J410, J410F', repairDifficulty: 'متوسط', imageUrl: '/models/sam_j4_core.webp', batteryImageUrl: '/models/sam_j4_core-battery.webp' },
  { id: 'sam_j6_plus', brandId: 'b1', modelName: 'Samsung Galaxy J6 Plus', lcdScreenCode: 'SAM-J410-LCD', displayType: 'IPS LCD', screenSize: '6.0 inches', alternativeNames: 'J610, J610F, J610G, J6+', repairDifficulty: 'متوسط', imageUrl: '/models/sam_j4_core.webp', batteryImageUrl: '/models/sam_j4_core-battery.webp' },
  { id: 'sam_j4_plus', brandId: 'b1', modelName: 'Samsung Galaxy J4 Plus', lcdScreenCode: 'SAM-J410-LCD', displayType: 'IPS LCD', screenSize: '6.0 inches', alternativeNames: 'J415, J415F, J4+', repairDifficulty: 'متوسط', imageUrl: '/models/sam_j4_core.webp', batteryImageUrl: '/models/sam_j4_core-battery.webp' },
  { id: 'sam_j8_2018', brandId: 'b1', modelName: 'Samsung Galaxy J8 (2018)', lcdScreenCode: 'SAM-J810-AMOLED', displayType: 'Super AMOLED', screenSize: '6.0 inches', alternativeNames: 'J810, J810F, J810G', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_j8_2018.webp', batteryImageUrl: '/models/sam_j8_2018-battery.webp' },
  
  // Popular A-Series Classics & Shared AMOLED screens
  { id: 'sam_a50', brandId: 'b1', modelName: 'Samsung Galaxy A50', lcdScreenCode: 'SAM-A50_A30_A20-AMOLED', displayType: 'Super AMOLED', screenSize: '6.4 inches', alternativeNames: 'A505, A505F, A505FN', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a50.webp', batteryImageUrl: '/models/sam_a50-battery.webp' },
  { id: 'sam_a30s', brandId: 'b1', modelName: 'Samsung Galaxy A30s', lcdScreenCode: 'SAM-A50_A30_A20-AMOLED', displayType: 'Super AMOLED', screenSize: '6.4 inches', alternativeNames: 'A307, A307F, A307FN', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a30s.webp', batteryImageUrl: '/models/sam_a50-battery.webp' },
  { id: 'sam_a30', brandId: 'b1', modelName: 'Samsung Galaxy A30', lcdScreenCode: 'SAM-A50_A30_A20-AMOLED', displayType: 'Super AMOLED', screenSize: '6.4 inches', alternativeNames: 'A305, A305F, A305G', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a30.webp', batteryImageUrl: '/models/sam_a50-battery.webp' },
  { id: 'sam_a51', brandId: 'b1', modelName: 'Samsung Galaxy A51 4G', lcdScreenCode: 'SAM-A51_A50S-AMOLED', displayType: 'Super AMOLED', screenSize: '6.5 inches', alternativeNames: 'A515, A515F, A515U', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a51.webp', batteryImageUrl: '/models/sam_a51-battery.webp' },
  { id: 'sam_a71', brandId: 'b1', modelName: 'Samsung Galaxy A71 4G', lcdScreenCode: 'SAM-A71-AMOLED', displayType: 'Super AMOLED Plus', screenSize: '6.7 inches', alternativeNames: 'A715, A715F', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a71.webp', batteryImageUrl: '/models/sam_a71-battery.webp' },
  { id: 'sam_a54_5g', brandId: 'b1', modelName: 'Samsung Galaxy A54 5G', lcdScreenCode: 'SAM-A54_A55-AMOLED', displayType: 'Super AMOLED (120Hz)', screenSize: '6.4 inches', alternativeNames: 'A546, A546B, A546E', screenProtectorCode: 'SAM-A54_A55-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/sam_a54_5g.webp', batteryImageUrl: '/models/sam_a54_5g-battery.webp' },
  { id: 'sam_a55_5g', brandId: 'b1', modelName: 'Samsung Galaxy A55 5G', lcdScreenCode: 'SAM-A54_A55-AMOLED', displayType: 'Super AMOLED (120Hz)', screenSize: '6.6 inches', alternativeNames: 'A556, A556B, A556E', screenProtectorCode: 'SAM-A54_A55-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sam_a54_5g.webp', batteryImageUrl: '/models/sam_a54_5g-battery.webp' },
  { id: 'sam_s23_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S23 Ultra', lcdScreenCode: 'SAM-S23U-DYNAMIC', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.8 inches', alternativeNames: 'S918, S918B, S918U', screenProtectorCode: 'SAM-S24U_S23U-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/sam_s23_ultra.webp', batteryImageUrl: '/models/sam_s23_ultra-battery.webp' },
  { id: 'sam_s24_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S24 Ultra', lcdScreenCode: 'SAM-S24U-DYNAMIC', displayType: 'Dynamic LTPO AMOLED 2X (120Hz)', screenSize: '6.8 inches', alternativeNames: 'S928, S928B, S928U', screenProtectorCode: 'SAM-S24U_S23U-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/sam_s24_ultra.webp', batteryImageUrl: '/models/sam_s24_ultra-battery.webp' },
  { id: 'sam_s25_ultra', brandId: 'b1', modelName: 'Samsung Galaxy S25 Ultra', lcdScreenCode: 'SAM-S25U-DYNAMIC', displayType: 'Dynamic LTPO AMOLED 2X (120Hz)', screenSize: '6.86 inches', alternativeNames: 'S938, S938B, S938U, S25 Ultra', repairDifficulty: 'صعب', imageUrl: '/models/sam_s25_ultra.webp', batteryImageUrl: '/models/sam_s25_ultra-battery.webp' },

  // ==========================================
  // --- ADDITIONAL APPLE (LEGACY & NEW) ---
  // ==========================================
  // iPhone 7 / 8 / SE 2020 / SE 2022 (Universal Touch Screen)
  { id: 'ap_ip7', brandId: 'b2', modelName: 'iPhone 7', lcdScreenCode: 'IPA-7_8_SE-LCD', displayType: 'Retina IPS LCD', screenSize: '4.7 inches', alternativeNames: 'A1660, A1778, iPhone 7', screenProtectorCode: 'IPA-7_8_SE-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7.webp', batteryImageUrl: '/models/ap_ip7-battery.webp' },
  { id: 'ap_ip8', brandId: 'b2', modelName: 'iPhone 8', lcdScreenCode: 'IPA-7_8_SE-LCD', displayType: 'Retina IPS LCD (TrueTone)', screenSize: '4.7 inches', alternativeNames: 'A1863, A1905, iPhone 8', screenProtectorCode: 'IPA-7_8_SE-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7.webp', batteryImageUrl: '/models/ap_ip7-battery.webp' },
  { id: 'ap_ipse2020', brandId: 'b2', modelName: 'iPhone SE (2020)', lcdScreenCode: 'IPA-7_8_SE-LCD', displayType: 'Retina IPS LCD', screenSize: '4.7 inches', alternativeNames: 'A2275, A2296, SE 2', screenProtectorCode: 'IPA-7_8_SE-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7.webp', batteryImageUrl: '/models/ap_ip7-battery.webp' },
  { id: 'ap_ipse2022', brandId: 'b2', modelName: 'iPhone SE (2022)', lcdScreenCode: 'IPA-7_8_SE-LCD', displayType: 'Retina IPS LCD', screenSize: '4.7 inches', alternativeNames: 'A2595, A2783, SE 3', screenProtectorCode: 'IPA-7_8_SE-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7.webp', batteryImageUrl: '/models/ap_ip7-battery.webp' },
  { id: 'ap_ip7plus', brandId: 'b2', modelName: 'iPhone 7 Plus', lcdScreenCode: 'IPA-7P_8P-LCD', displayType: 'Retina IPS LCD', screenSize: '5.5 inches', alternativeNames: 'A1661, A1784, 7+', screenProtectorCode: 'IPA-7P_8P-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7plus.webp', batteryImageUrl: '/models/ap_ip7plus-battery.webp' },
  { id: 'ap_ip8plus', brandId: 'b2', modelName: 'iPhone 8 Plus', lcdScreenCode: 'IPA-7P_8P-LCD', displayType: 'Retina IPS LCD', screenSize: '5.5 inches', alternativeNames: 'A1864, A1897, 8+', screenProtectorCode: 'IPA-7P_8P-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/ap_ip7plus.webp', batteryImageUrl: '/models/ap_ip7plus-battery.webp' },
  { id: 'ap_ipx', brandId: 'b2', modelName: 'iPhone X', lcdScreenCode: 'IPA-X_XS-OLED', displayType: 'Super Retina OLED', screenSize: '5.8 inches', alternativeNames: 'A1865, A1901, iPhone 10', screenProtectorCode: 'IPA-X_XS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_ipx.webp', batteryImageUrl: '/models/ap_ipx-battery.webp' },
  { id: 'ap_ipxs', brandId: 'b2', modelName: 'iPhone XS', lcdScreenCode: 'IPA-X_XS-OLED', displayType: 'Super Retina OLED', screenSize: '5.8 inches', alternativeNames: 'A1920, A2097', screenProtectorCode: 'IPA-X_XS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_ipx.webp', batteryImageUrl: '/models/ap_ipx-battery.webp' },
  { id: 'ap_ipxr', brandId: 'b2', modelName: 'iPhone XR', lcdScreenCode: 'IPA-XR_11-LCD', displayType: 'Liquid Retina IPS LCD', screenSize: '6.1 inches', alternativeNames: 'A1984, A2105', screenProtectorCode: 'IPA-XR_11-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_ip11.webp', batteryImageUrl: '/models/ap_ipxr-battery.webp' },
  { id: 'ap_ip11', brandId: 'b2', modelName: 'iPhone 11', lcdScreenCode: 'IPA-XR_11-LCD', displayType: 'Liquid Retina IPS LCD', screenSize: '6.1 inches', alternativeNames: 'A2111, A2221', screenProtectorCode: 'IPA-XR_11-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_ip11.webp', batteryImageUrl: '/models/ap_ipxr-battery.webp' },
  { id: 'ap_ip16', brandId: 'b2', modelName: 'iPhone 16', lcdScreenCode: 'IPA-16-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A3287, iPhone 16', screenProtectorCode: 'IPA-16-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_16.webp', batteryImageUrl: '/models/ap_16-battery.webp' },
  { id: 'ap_ip16plus', brandId: 'b2', modelName: 'iPhone 16 Plus', lcdScreenCode: 'IPA-16PLUS-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.7 inches', alternativeNames: 'A3290, iPhone 16+', screenProtectorCode: 'IPA-16PLUS-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_16_plus.webp', batteryImageUrl: '/models/ap_16_plus-battery.webp' },
  { id: 'ap_ip16pro', brandId: 'b2', modelName: 'iPhone 16 Pro', lcdScreenCode: 'IPA-16P_16PM-OLED', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'A3293, iPhone 16 Pro', screenProtectorCode: 'IPA-16P-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/ap_ip16promax.webp', batteryImageUrl: '/models/ap_ip16pro-battery.webp' },
  { id: 'ap_ip16promax', brandId: 'b2', modelName: 'iPhone 16 Pro Max', lcdScreenCode: 'IPA-16P_16PM-OLED', displayType: 'LTPO Super Retina XDR OLED (120Hz)', screenSize: '6.9 inches', alternativeNames: 'A3296, 16 Pro Max', screenProtectorCode: 'IPA-16PM-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/ap_ip16promax.webp', batteryImageUrl: '/models/ap_ip16pro-battery.webp' },

  // ==========================================
  // --- ADDITIONAL XIAOMI / REDMI / POCO ---
  // ==========================================
  { id: 'xi_rn8', brandId: 'b4', modelName: 'Redmi Note 8', lcdScreenCode: 'XIA-RN8_8T-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'M1908C3JH, M1908C3JG, ginkgo', batteryCode: 'BN46', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_rn8.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi_rn8t', brandId: 'b4', modelName: 'Redmi Note 8T', lcdScreenCode: 'XIA-RN8_8T-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'M1908C3XG, willow', batteryCode: 'BN46', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_rn8t.webp', batteryImageUrl: '/models/xi_r7-battery.webp' },
  { id: 'xi_rn7', brandId: 'b4', modelName: 'Redmi Note 7', lcdScreenCode: 'XIA-RN7_7P-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'M1901F7G, lavender', batteryCode: 'BN4A', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_rn7.webp', batteryImageUrl: '/models/xi_rn7-battery.webp' },
  { id: 'xi_rn7pro', brandId: 'b4', modelName: 'Redmi Note 7 Pro', lcdScreenCode: 'XIA-RN7_7P-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'M1901F7S, violet', batteryCode: 'BN4A', repairDifficulty: 'متوسط', imageUrl: '/models/xi_rn7.webp', batteryImageUrl: '/models/xi_rn7-battery.webp' },
  { id: 'xi_rn12_4g', brandId: 'b4', modelName: 'Redmi Note 12 4G', lcdScreenCode: 'XIA-RN13_12-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '23021RAAEG, tapas', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_rn12_4g.webp', batteryImageUrl: '/models/xi_rn14s-battery.webp' },
  { id: 'xi_rn13_4g', brandId: 'b4', modelName: 'Redmi Note 13 4G', lcdScreenCode: 'XIA-RN13_12-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '23129RAA4G, sapphire', repairDifficulty: 'متوسط', imageUrl: '/models/xi_rn12_4g.webp', batteryImageUrl: '/models/xi_rn14s-battery.webp' },
  { id: 'xi_rn14_5g', brandId: 'b4', modelName: 'Redmi Note 14 5G', lcdScreenCode: 'XIA-RN14-OLED', displayType: 'OLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '24090RA29G, Note 14', repairDifficulty: 'متوسط', imageUrl: '/models/xi_rn14_5g.webp', batteryImageUrl: '/models/xi_rn14_5g-battery.webp' },
  { id: 'xi_rn14pro', brandId: 'b4', modelName: 'Redmi Note 14 Pro 5G', lcdScreenCode: 'XIA-RN14P-AMOLED', displayType: 'Curved AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '24094RAD4G', screenProtectorCode: 'XIA-N14P-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/xi_rn14pro_plus.webp', batteryImageUrl: '/models/xi_rn14pro-battery.webp' },
  { id: 'xi_rn14pro_plus', brandId: 'b4', modelName: 'Redmi Note 14 Pro+ 5G', lcdScreenCode: 'XIA-RN14P-AMOLED', displayType: 'Curved AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '24115RA8EG', screenProtectorCode: 'XIA-N14P-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/xi_rn14pro_plus.webp', batteryImageUrl: '/models/xi_rn14pro-battery.webp' },
  { id: 'xi_poco_x3pro', brandId: 'b4', modelName: 'Poco X3 Pro', lcdScreenCode: 'XIA-PX3-LCD', displayType: 'IPS LCD (120Hz)', screenSize: '6.67 inches', alternativeNames: 'M2102J20SG, vayu, Poco X3 NFC', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_poco_x3pro.webp', batteryImageUrl: '/models/xi_poco_x3pro-battery.webp' },
  { id: 'xi_poco_x6pro', brandId: 'b4', modelName: 'Poco X6 Pro', lcdScreenCode: 'XIA-PX6P-AMOLED', displayType: 'AMOLED (120Hz 1.5K)', screenSize: '6.67 inches', alternativeNames: '2311DRK48G, duchamp', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_poco_x6pro.webp', batteryImageUrl: '/models/xi_poco_x6pro-battery.webp' },

  // ==========================================
  // --- ADDITIONAL OPPO / REALME ---
  // ==========================================
  // Oppo A3s / A5 / Realme C1 (Classic universal screen)
  { id: 'op_a3s', brandId: 'b5', modelName: 'Oppo A3s', lcdScreenCode: 'OPP-A3S_RLM_C1-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'CPH1803, CPH1853, A3s', repairDifficulty: 'سهل', imageUrl: '/models/op_a3s.webp', batteryImageUrl: '/models/op_a3s-battery.webp' },
  { id: 'op_a5_2018', brandId: 'b5', modelName: 'Oppo A5 (2018)', lcdScreenCode: 'OPP-A3S_RLM_C1-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'CPH1809, PBAM00', repairDifficulty: 'سهل', imageUrl: '/models/op_a3s.webp', batteryImageUrl: '/models/op_a3s-battery.webp' },
  { id: 'rlm_c1', brandId: 'b7', modelName: 'Realme C1', lcdScreenCode: 'OPP-A3S_RLM_C1-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'RMX1811, Realme C1 2019', repairDifficulty: 'سهل', imageUrl: '/models/op_a3s.webp', batteryImageUrl: '/models/op_a3s-battery.webp' },
  { id: 'rlm_2', brandId: 'b7', modelName: 'Realme 2', lcdScreenCode: 'OPP-A3S_RLM_C1-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'RMX1805, RMX1809', repairDifficulty: 'سهل', imageUrl: '/models/op_a3s.webp', batteryImageUrl: '/models/op_a3s-battery.webp' },

  // Oppo A5s / A7 / A12 / Realme 3 / C2
  { id: 'op_a5s', brandId: 'b5', modelName: 'Oppo A5s', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'CPH1909, CPH1920, AX5s', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },
  { id: 'op_a7', brandId: 'b5', modelName: 'Oppo A7', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.2 inches', alternativeNames: 'CPH1901, CPH1903', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },
  { id: 'op_a12', brandId: 'b5', modelName: 'Oppo A12', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.22 inches', alternativeNames: 'CPH2083, CPH2077', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },
  { id: 'op_a11k', brandId: 'b5', modelName: 'Oppo A11k', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.22 inches', alternativeNames: 'CPH2071', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },
  { id: 'rlm_3', brandId: 'b7', modelName: 'Realme 3', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.22 inches', alternativeNames: 'RMX1825, RMX1821', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },
  { id: 'rlm_c2', brandId: 'b7', modelName: 'Realme C2', lcdScreenCode: 'OPP-A5S_A12-LCD', displayType: 'IPS LCD', screenSize: '6.1 inches', alternativeNames: 'RMX1941, RMX1945', repairDifficulty: 'سهل', imageUrl: '/models/op_a5s.webp', batteryImageUrl: '/models/op_a7-battery.webp' },

  // Oppo A53 / A32 / A33 (90Hz shared LCD)
  { id: 'op_a53', brandId: 'b5', modelName: 'Oppo A53 (2020)', lcdScreenCode: 'OPP-A53_A32-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.5 inches', alternativeNames: 'CPH2127, CPH2131', repairDifficulty: 'متوسط' , imageUrl: '/models/op_a53.webp', batteryImageUrl: '/models/op_a32-battery.webp' },
  { id: 'op_a32', brandId: 'b5', modelName: 'Oppo A32', lcdScreenCode: 'OPP-A53_A32-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.5 inches', alternativeNames: 'PDVM00', repairDifficulty: 'متوسط', imageUrl: '/models/op_a53.webp', batteryImageUrl: '/models/op_a32-battery.webp' },
  { id: 'op_a33_2020', brandId: 'b5', modelName: 'Oppo A33 (2020)', lcdScreenCode: 'OPP-A53_A32-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.5 inches', alternativeNames: 'CPH2137', repairDifficulty: 'متوسط', imageUrl: '/models/op_a53.webp', batteryImageUrl: '/models/op_a32-battery.webp' },

  // ==========================================
  // --- ADDITIONAL HUAWEI & HONOR ---
  // ==========================================
  { id: 'hw_nova3i', brandId: 'b3', modelName: 'Huawei Nova 3i', lcdScreenCode: 'HW-NOVA3I-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'INE-LX1, INE-LX2, P Smart+', repairDifficulty: 'متوسط' , imageUrl: '/models/hw_nova3i.webp', batteryImageUrl: '/models/hw_nova3i-battery.webp' },
  { id: 'hw_p_smart_plus', brandId: 'b3', modelName: 'Huawei P Smart Plus', lcdScreenCode: 'HW-NOVA3I-LCD', displayType: 'IPS LCD', screenSize: '6.3 inches', alternativeNames: 'Nova 3i global', repairDifficulty: 'متوسط', imageUrl: '/models/hw_nova3i.webp', batteryImageUrl: '/models/hw_nova3i-battery.webp' },
  { id: 'hw_y7_2019', brandId: 'b3', modelName: 'Huawei Y7 (2019)', lcdScreenCode: 'HW-Y7_2019-LCD', displayType: 'IPS LCD', screenSize: '6.26 inches', alternativeNames: 'DUB-LX1, DUB-LX2, Y7 Prime 2019', repairDifficulty: 'متوسط', imageUrl: '/models/hw_y7_prime_2019.webp', batteryImageUrl: '/models/hw_y7_2019-battery.webp' },
  { id: 'hw_y7_prime_2019', brandId: 'b3', modelName: 'Huawei Y7 Prime (2019)', lcdScreenCode: 'HW-Y7_2019-LCD', displayType: 'IPS LCD', screenSize: '6.26 inches', alternativeNames: 'DUB-LX3, Y7 Pro 2019', repairDifficulty: 'متوسط' , imageUrl: '/models/hw_y7_prime_2019.webp', batteryImageUrl: '/models/hw_y7_2019-battery.webp' },
  { id: 'hw_y6_2019', brandId: 'b3', modelName: 'Huawei Y6 (2019)', lcdScreenCode: 'HW-Y6_2019-LCD', displayType: 'IPS LCD', screenSize: '6.09 inches', alternativeNames: 'MRD-LX1, MRD-LX2, Y6 Prime 2019', repairDifficulty: 'متوسط' , imageUrl: '/models/hw_y6_2019.webp', batteryImageUrl: '/models/hw_y6s-battery.webp' },
  { id: 'hw_y6s', brandId: 'b3', modelName: 'Huawei Y6s', lcdScreenCode: 'HW-Y6_2019-LCD', displayType: 'IPS LCD', screenSize: '6.09 inches', alternativeNames: 'JAT-LX1, JAT-LX3', repairDifficulty: 'متوسط', imageUrl: '/models/hw_y6_2019.webp', batteryImageUrl: '/models/hw_y6s-battery.webp' },
  { id: 'hon_x7b', brandId: 'b11', modelName: 'Honor X7b', lcdScreenCode: 'HON-X7B_HON90L-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.8 inches', alternativeNames: 'CLK-LX1, CLK-LX2, Honor X7b', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_x7b.webp', batteryImageUrl: '/models/hon_x7b-battery.webp' },
  { id: 'hon_90_lite', brandId: 'b11', modelName: 'Honor 90 Lite', lcdScreenCode: 'HON-X7B_HON90L-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.7 inches', alternativeNames: 'CRT-LX1, CRT-LX2, CRT-LX3', repairDifficulty: 'متوسط', imageUrl: '/models/hon_x7b.webp', batteryImageUrl: '/models/hon_x7b-battery.webp' },
  { id: 'hon_200_lite', brandId: 'b11', modelName: 'Honor 200 Lite', lcdScreenCode: 'HON-200L-AMOLED', displayType: 'AMOLED', screenSize: '6.7 inches', alternativeNames: 'LLY-NX1, Honor 200 Lite', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_200_lite.webp', batteryImageUrl: '/models/hon_200_lite-battery.webp' },
  { id: 'hon_200', brandId: 'b11', modelName: 'Honor 200 (5G)', lcdScreenCode: 'HON-200-OLED', displayType: 'OLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'ELI-NX9, Honor 200 5G', repairDifficulty: 'صعب' , imageUrl: '/models/hon_200.webp', batteryImageUrl: '/models/hon_200-battery.webp' },

  // ==========================================
  // --- 2024-2025 EXPANSION (verified swap groups) ---
  // Codes follow this app convention: groups that share the same
  // panel + connector in the repair market share one code.
  // ==========================================

  // --- SAMSUNG 2025 A-SERIES ---
  // A56 (A566) and A36 (A366): same 6.7" Super AMOLED panel family sold to repair market
  { id: 'sam_a56_5g', brandId: 'b1', modelName: 'Samsung Galaxy A56 5G', lcdScreenCode: 'SAM-A56_A36-AMOLED', displayType: 'Super AMOLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A566, A566B, A566E', screenProtectorCode: 'SAM-A56_A36-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sam_a56_5g.webp', batteryImageUrl: '/models/sam_a56_5g-battery.webp' },
  { id: 'sam_a36_5g', brandId: 'b1', modelName: 'Samsung Galaxy A36 5G', lcdScreenCode: 'SAM-A56_A36-AMOLED', displayType: 'Super AMOLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A366, A366B, A366E', screenProtectorCode: 'SAM-A56_A36-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sam_a56_5g.webp', batteryImageUrl: '/models/sam_a56_5g-battery.webp' },
  { id: 'sam_a26_5g', brandId: 'b1', modelName: 'Samsung Galaxy A26 5G', lcdScreenCode: 'SAM-A26-AMOLED', displayType: 'Super AMOLED (120Hz)', screenSize: '6.7 inches', alternativeNames: 'A266, A266B, A266E', screenProtectorCode: 'SAM-A26-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sam_a26_5g.webp', batteryImageUrl: '/models/sam_a26_5g-battery.webp' },
  { id: 'sam_a16_4g', brandId: 'b1', modelName: 'Samsung Galaxy A16 4G', lcdScreenCode: 'SAM-A16_4G-LCD', displayType: 'PLS LCD (90Hz)', screenSize: '6.7 inches', alternativeNames: 'A165, A165F, A165M', screenProtectorCode: 'SAM-A16-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/sam_a16_4g.webp', batteryImageUrl: '/models/sam_a16_4g-battery.webp' },
  { id: 'sam_a06', brandId: 'b1', modelName: 'Samsung Galaxy A06', lcdScreenCode: 'SAM-A05_A06-LCD', displayType: 'PLS LCD (60Hz)', screenSize: '6.7 inches', alternativeNames: 'A065, A065F, A065M', screenProtectorCode: 'SAM-A05_A06-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/sam_a06.webp', batteryImageUrl: '/models/sam_a06-battery.webp' },
  { id: 'sam_s24_fe', brandId: 'b1', modelName: 'Samsung Galaxy S24 FE', lcdScreenCode: 'SAM-S24FE-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.7 inches', alternativeNames: 'S721, S721B, S721U, S24 FE', screenProtectorCode: 'SAM-S24FE-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/sam_s24_fe.webp', batteryImageUrl: '/models/sam_s24_fe-battery.webp' },
  { id: 'sam_s25', brandId: 'b1', modelName: 'Samsung Galaxy S25', lcdScreenCode: 'SAM-S25-AMOLED', displayType: 'Dynamic AMOLED 2X (120Hz)', screenSize: '6.2 inches', alternativeNames: 'S931, S931B, S931S', screenProtectorCode: 'SAM-S25-GLASS', repairDifficulty: 'صعب', imageUrl: '/models/sa_s25.webp', batteryImageUrl: '/models/sa_s25-battery.webp' },

  // --- APPLE 2025 ---
  // iPhone 16e shares the 6.1" OLED panel/connector family with iPhone 13/14 (verified in repair market)
  { id: 'ap_ip16e', brandId: 'b2', modelName: 'iPhone 16e', lcdScreenCode: 'IPA-13_14_16E-OLED', displayType: 'Super Retina XDR OLED', screenSize: '6.1 inches', alternativeNames: 'A3212, A3409, iPhone 16e', screenProtectorCode: 'IPA-13_14-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/ap_ip16e.webp', batteryImageUrl: '/models/ap_ip16e-battery.webp' },

  // --- XIAOMI / REDMI / POCO 2025 ---
  { id: 'xi_rn14_4g', brandId: 'b4', modelName: 'Redmi Note 14 4G', lcdScreenCode: 'XIA-RN14_4G-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '24117RA76G, Note 14 4G', screenProtectorCode: 'XIA-N14-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_rn14_4g.webp', batteryImageUrl: '/models/xi_rn14_4g-battery.webp' },
  { id: 'xi_rn14s', brandId: 'b4', modelName: 'Redmi Note 14S', lcdScreenCode: 'XIA-RN13_12-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '25028RA24G, Note 14S', screenProtectorCode: 'XIA-N14-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/xi_rn12_4g.webp', batteryImageUrl: '/models/xi_rn14s-battery.webp' },
  { id: 'xi_poco_x7', brandId: 'b4', modelName: 'POCO X7', lcdScreenCode: 'XIA-PX7-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: '24124PC025G, POCO X7', screenProtectorCode: 'XIA-PX7-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_poco_x7.webp', batteryImageUrl: '/models/xi_poco_x7-battery.webp' },
  { id: 'xi_poco_x7pro', brandId: 'b4', modelName: 'POCO X7 Pro', lcdScreenCode: 'XIA-PX7P-AMOLED', displayType: 'AMOLED (120Hz 1.5K)', screenSize: '6.67 inches', alternativeNames: '2412DPC0AG, POCO X7 Pro', screenProtectorCode: 'XIA-PX7P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/xi_poco_x7pro.webp', batteryImageUrl: '/models/xi_poco_x7pro-battery.webp' },
  { id: 'xi_redmi15', brandId: 'b4', modelName: 'Redmi 15', lcdScreenCode: 'XIA-R15-LCD', displayType: 'IPS LCD (144Hz)', screenSize: '6.9 inches', alternativeNames: '2503F, Redmi 15', screenProtectorCode: 'XIA-R15-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/xi_redmi15.webp', batteryImageUrl: '/models/xi_redmi15-battery.webp' },
  { id: 'xi_redmia5', brandId: 'b4', modelName: 'Redmi A5', lcdScreenCode: 'XIA-RA5-LCD', displayType: 'IPS LCD (120Hz)', screenSize: '6.88 inches', alternativeNames: '25028RN03A, Redmi A5', screenProtectorCode: 'XIA-RA5-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/xi_redmia5.webp', batteryImageUrl: '/models/xi_redmia5-battery.webp' },

  // --- ONEPLUS (was only 2 models) ---
  { id: 'op1_12', brandId: 'b12', modelName: 'OnePlus 12', lcdScreenCode: 'OPP-12-AMOLED', displayType: 'LTPO AMOLED (120Hz)', screenSize: '6.82 inches', alternativeNames: 'CPH2573, OnePlus 12', screenProtectorCode: 'OPP-12-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/op1_12.webp', batteryImageUrl: '/models/op1_12-battery.webp' },
  { id: 'op1_13', brandId: 'b12', modelName: 'OnePlus 13', lcdScreenCode: 'OPP-13-AMOLED', displayType: 'LTPO AMOLED (120Hz)', screenSize: '6.82 inches', alternativeNames: 'CPH2653, CPH2661, OnePlus 13', screenProtectorCode: 'OPP-13-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/op1_13.webp', batteryImageUrl: '/models/op1_13-battery.webp' },
  { id: 'op1_nord4', brandId: 'b12', modelName: 'OnePlus Nord 4', lcdScreenCode: 'OPP-NORD4-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.74 inches', alternativeNames: 'CPH2661, Nord 4', screenProtectorCode: 'OPP-NORD4-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/op1_nord4.webp', batteryImageUrl: '/models/op1_nord4-battery.webp' },
  { id: 'op1_nordce5', brandId: 'b12', modelName: 'OnePlus Nord CE5', lcdScreenCode: 'OPP-NORDCE5-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.77 inches', alternativeNames: 'CPH2717, Nord CE5', screenProtectorCode: 'OPP-NORDCE5-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/op1_nordce5.webp', batteryImageUrl: '/models/op1_nordce5-battery.webp' },
  { id: 'op1_nord5', brandId: 'b12', modelName: 'OnePlus Nord 5', lcdScreenCode: 'OPP-NORD5-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.83 inches', alternativeNames: 'CPH2739, Nord 5', screenProtectorCode: 'OPP-NORD5-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/op1_nord5.webp', batteryImageUrl: '/models/op1_nord5-battery.webp' },

  // --- GOOGLE PIXEL 2025 ---
  { id: 'gg_pixel9a', brandId: 'b13', modelName: 'Google Pixel 9a', lcdScreenCode: 'GGL-P9A-OLED', displayType: 'P-OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'GYLX9, Pixel 9a', screenProtectorCode: 'GGL-P9A-GLASS', repairDifficulty: 'متوسط', imageUrl: '/models/gg_pixel9a.webp', batteryImageUrl: '/models/gg_pixel9a-battery.webp' },
  { id: 'gg_pixel10', brandId: 'b13', modelName: 'Google Pixel 10', lcdScreenCode: 'GGL-P10-OLED', displayType: 'Actua OLED (120Hz)', screenSize: '6.3 inches', alternativeNames: 'Pixel 10', screenProtectorCode: 'GGL-P10-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/gg_pixel10.webp', batteryImageUrl: '/models/gg_pixel10-battery.webp' },

  // --- HONOR 2024-2025 ---
  { id: 'hon_200pro', brandId: 'b11', modelName: 'Honor 200 Pro', lcdScreenCode: 'HON-200P-OLED', displayType: 'OLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'ELP-NX9, Honor 200 Pro', screenProtectorCode: 'HON-200P-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/hon_200pro.webp', batteryImageUrl: '/models/hon_200pro-battery.webp' },
  { id: 'hon_400', brandId: 'b11', modelName: 'Honor 400', lcdScreenCode: 'HON-400-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.55 inches', alternativeNames: 'DNY-NX9, Honor 400', screenProtectorCode: 'HON-400-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_400.webp', batteryImageUrl: '/models/hon_400-battery.webp' },
  { id: 'hon_magic7lite', brandId: 'b11', modelName: 'Honor Magic 7 Lite', lcdScreenCode: 'HON-M7L-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X9c, Magic7 Lite', screenProtectorCode: 'HON-X9C-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_magic7lite.webp', batteryImageUrl: '/models/hon_x9c-battery.webp' },
  { id: 'hon_x9c', brandId: 'b11', modelName: 'Honor X9c', lcdScreenCode: 'HON-M7L-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X9c 5G, Magic 7 Lite', screenProtectorCode: 'HON-X9C-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_x9c.webp', batteryImageUrl: '/models/hon_x9c-battery.webp' },

  // --- VIVO 2025 ---
  { id: 'vi_v50', brandId: 'b6', modelName: 'Vivo V50 5G', lcdScreenCode: 'VIV-V50-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.77 inches', alternativeNames: 'V2427, Vivo V50', screenProtectorCode: 'VIV-V50-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/vi_v50.webp', batteryImageUrl: '/models/vi_v50-battery.webp' },
  { id: 'vi_x200', brandId: 'b6', modelName: 'Vivo X200', lcdScreenCode: 'VIV-X200-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.67 inches', alternativeNames: 'V2415, Vivo X200', screenProtectorCode: 'VIV-X200-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/vi_x200.webp', batteryImageUrl: '/models/vi_x200-battery.webp' },

  // --- OPPO 2025 ---
  { id: 'op_findx8', brandId: 'b5', modelName: 'Oppo Find X8', lcdScreenCode: 'OPP-FX8-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.59 inches', alternativeNames: 'CPH2651, Find X8', screenProtectorCode: 'OPP-FX8-GLASS', repairDifficulty: 'صعب' , imageUrl: '/models/op_findx8.webp', batteryImageUrl: '/models/op_findx8-battery.webp' },

  // ==========================================
  // --- BUDGET EXPANSION (verified swap groups from repair market) ---
  // Source: iProGadgets / WholesaleGadgetParts product listings
  // (model codes taken verbatim from product titles).
  // ==========================================

  // --- INFINIX BUDGET (Hot 50/60, Note 50/60) ---
  // Hot 50i (X6531/X6531B) 6.6" IPS 90Hz — shares X6531 family with Hot 12 Play era panels
  { id: 'inf_hot50', brandId: 'b8', modelName: 'Infinix Hot 50 4G', lcdScreenCode: 'INF-X6882-LCD', displayType: 'IPS LCD (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X6882, X6882B, Hot 50', screenProtectorCode: 'INF-H50-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/inf_hot50.webp', batteryImageUrl: '/models/inf_hot50-battery.webp' },
  { id: 'inf_hot50pro', brandId: 'b8', modelName: 'Infinix Hot 50 Pro', lcdScreenCode: 'INF-X6881-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X6881, Hot 50 Pro', screenProtectorCode: 'INF-H50P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot50pro.webp', batteryImageUrl: '/models/inf_hot50pro-battery.webp' },
  { id: 'inf_hot50proplus', brandId: 'b8', modelName: 'Infinix Hot 50 Pro+', lcdScreenCode: 'INF-X6880-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'X6880, Hot 50 Pro+', screenProtectorCode: 'INF-H50PP-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot50proplus.webp', batteryImageUrl: '/models/inf_hot50proplus-battery.webp' },
  { id: 'inf_hot60pro', brandId: 'b8', modelName: 'Infinix Hot 60 Pro', lcdScreenCode: 'INF-X6885-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'X6885, Hot 60 Pro', screenProtectorCode: 'INF-H60P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot60pro.webp', batteryImageUrl: '/models/inf_hot60pro-battery.webp' },
  { id: 'inf_hot60proplus', brandId: 'b8', modelName: 'Infinix Hot 60 Pro+', lcdScreenCode: 'INF-X6886-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'X6886, Hot 60 Pro+', screenProtectorCode: 'INF-H60PP-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_hot60proplus.webp', batteryImageUrl: '/models/inf_hot60proplus-battery.webp' },
  { id: 'inf_note50', brandId: 'b8', modelName: 'Infinix Note 50 4G', lcdScreenCode: 'INF-X6858-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'X6858, Note 50', screenProtectorCode: 'INF-N50-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_note50.webp', batteryImageUrl: '/models/inf_note50-battery.webp' },
  { id: 'inf_note50pro', brandId: 'b8', modelName: 'Infinix Note 50 Pro', lcdScreenCode: 'INF-X6855-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'X6855, Note 50 Pro', screenProtectorCode: 'INF-N50P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_note50pro.webp', batteryImageUrl: '/models/inf_note50pro-battery.webp' },
  { id: 'inf_note60ultra', brandId: 'b8', modelName: 'Infinix Note 60 Ultra 5G', lcdScreenCode: 'INF-X6877-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'X6877, Note 60 Ultra', screenProtectorCode: 'INF-N60U-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/inf_note60ultra.webp', batteryImageUrl: '/models/inf_note60ultra-battery.webp' },

  // --- TECNO BUDGET (Spark 30 Pro, Spark 40, Camon 30) ---
  { id: 'tec_spark30pro', brandId: 'b9', modelName: 'Tecno Spark 30 Pro', lcdScreenCode: 'TEC-KL7-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'KL7, Spark 30 Pro', screenProtectorCode: 'TEC-SP30P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_spark30pro.webp', batteryImageUrl: '/models/tec_spark30pro-battery.webp' },
  { id: 'tec_spark40pro', brandId: 'b9', modelName: 'Tecno Spark 40 Pro 5G', lcdScreenCode: 'TEC-KM6-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'KM6, Spark 40 Pro', screenProtectorCode: 'TEC-SP40P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_spark40pro.webp', batteryImageUrl: '/models/tec_spark40pro-battery.webp' },
  { id: 'tec_spark40proplus', brandId: 'b9', modelName: 'Tecno Spark 40 Pro+', lcdScreenCode: 'TEC-KM7-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'KM7, Spark 40 Pro+', screenProtectorCode: 'TEC-SP40PP-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_spark40proplus.webp', batteryImageUrl: '/models/tec_spark40proplus-battery.webp' },
  { id: 'tec_camon30', brandId: 'b9', modelName: 'Tecno Camon 30', lcdScreenCode: 'TEC-CL6_AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'CL6, CL6k, CL7, CL7k, Camon 30', screenProtectorCode: 'TEC-C30-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_camon30.webp', batteryImageUrl: '/models/tec_camon30-battery.webp' },
  { id: 'tec_camon30pro', brandId: 'b9', modelName: 'Tecno Camon 30 Pro 5G', lcdScreenCode: 'TEC-CL8-AMOLED', displayType: 'AMOLED (144Hz)', screenSize: '6.78 inches', alternativeNames: 'CL8, Camon 30 Pro', screenProtectorCode: 'TEC-C30P-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_camon30pro.webp', batteryImageUrl: '/models/tec_camon30pro-battery.webp' },
  { id: 'tec_camon30s', brandId: 'b9', modelName: 'Tecno Camon 30S', lcdScreenCode: 'TEC-CLA5-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'CLA5, Camon 30S', screenProtectorCode: 'TEC-C30S-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_camon30s.webp', batteryImageUrl: '/models/tec_camon30s-battery.webp' },
  { id: 'tec_camon30spro', brandId: 'b9', modelName: 'Tecno Camon 30S Pro', lcdScreenCode: 'TEC-CLA6-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'CLA6, Camon 30S Pro', screenProtectorCode: 'TEC-C30SP-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/tec_camon30spro.webp', batteryImageUrl: '/models/tec_camon30spro-battery.webp' },

  // --- HONOR BUDGET (X5/X6/X7/X8/X9) ---
  { id: 'hon_x5plus', brandId: 'b11', modelName: 'Honor X5 Plus', lcdScreenCode: 'HON-X5P-LCD', displayType: 'TFT LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'WOD-LX1, WOD-LX2, WOD-LX3, X5 Plus', screenProtectorCode: 'HON-X5P-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x5plus.webp', batteryImageUrl: '/models/hon_x5plus-battery.webp' },
  { id: 'hon_x5cplus', brandId: 'b11', modelName: 'Honor X5c Plus', lcdScreenCode: 'HON-X5CP-LCD', displayType: 'TFT LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'NLA-LX1, X5c Plus', screenProtectorCode: 'HON-X5CP-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x5cplus.webp' },
  { id: 'hon_x6a', brandId: 'b11', modelName: 'Honor X6a', lcdScreenCode: 'HON-X6A-LCD', displayType: 'TFT LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'WDY-LX1, WDY-LX2, X6a', screenProtectorCode: 'HON-X6A-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x6a.webp', batteryImageUrl: '/models/hon_x6a-battery.webp' },
  { id: 'hon_x6b', brandId: 'b11', modelName: 'Honor X6b', lcdScreenCode: 'HON-X6B-LCD', displayType: 'TFT LCD (90Hz)', screenSize: '6.56 inches', alternativeNames: 'JDY-LX1, JDY-LX2, X6b', screenProtectorCode: 'HON-X6B-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x6b.webp', batteryImageUrl: '/models/hon_x6b-battery.webp' },
  { id: 'hon_x6c', brandId: 'b11', modelName: 'Honor X6c', lcdScreenCode: 'HON-X6C-LCD', displayType: 'TFT LCD (90Hz)', screenSize: '6.61 inches', alternativeNames: 'NIC-LX1, NIC-LX2, NIC-LX3, X6c', screenProtectorCode: 'HON-X6C-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x6c.webp', batteryImageUrl: '/models/hon_x6c-battery.webp' },
  { id: 'hon_x7c', brandId: 'b11', modelName: 'Honor X7c', lcdScreenCode: 'HON-X7C_200SMART-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.77 inches', alternativeNames: 'ALT-NX1, X7c, Honor 200 Smart 5G', screenProtectorCode: 'HON-X7C-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x7c.webp', batteryImageUrl: '/models/hon_x7c-battery.webp' },
  { id: 'hon_200smart', brandId: 'b11', modelName: 'Honor 200 Smart', lcdScreenCode: 'HON-X7C_200SMART-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.77 inches', alternativeNames: 'ALT-NX1, 200 Smart, X7c', screenProtectorCode: 'HON-X7C-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_200smart.webp', batteryImageUrl: '/models/hon_x7c-battery.webp' },
  { id: 'hon_x8a', brandId: 'b11', modelName: 'Honor X8a', lcdScreenCode: 'HON-X8A-LCD', displayType: 'IPS LCD', screenSize: '6.7 inches', alternativeNames: 'CRT-LX1, CRT-LX2, CRT-LX3, X8a', screenProtectorCode: 'HON-X8A-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/hon_x8a.webp', batteryImageUrl: '/models/hon_x8a-battery.webp' },
  { id: 'hon_x8b', brandId: 'b11', modelName: 'Honor X8b', lcdScreenCode: 'HON-X8B-AMOLED', displayType: 'AMOLED (90Hz)', screenSize: '6.7 inches', alternativeNames: 'LLY-LX1, LLY-LX2, LLY-LX3, X8b', screenProtectorCode: 'HON-X8B-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_x8b.webp', batteryImageUrl: '/models/hon_x8b-battery.webp' },
  { id: 'hon_x8c', brandId: 'b11', modelName: 'Honor X8c', lcdScreenCode: 'HON-X8C-AMOLED', displayType: 'AMOLED (90Hz)', screenSize: '6.7 inches', alternativeNames: 'ABR-LX1, ABR-LX2, ABR-LX3, X8c', screenProtectorCode: 'HON-X8C-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_x8c.webp', batteryImageUrl: '/models/hon_x8c-battery.webp' },
  { id: 'hon_x9b', brandId: 'b11', modelName: 'Honor X9b', lcdScreenCode: 'HON-X9B-AMOLED', displayType: 'AMOLED (120Hz)', screenSize: '6.78 inches', alternativeNames: 'ALI-NX1, X9b', screenProtectorCode: 'HON-X9B-GLASS', repairDifficulty: 'متوسط' , imageUrl: '/models/hon_x9b.webp', batteryImageUrl: '/models/hon_x9b-battery.webp' },

  // --- REALME BUDGET (C20/C21/C30/C31/C33/C35/C51/C53) ---
  { id: 'rlm_c20_c21', brandId: 'b7', modelName: 'Realme C20', lcdScreenCode: 'OPPO-C20_C21-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3063, RMX3201, C20', screenProtectorCode: 'OPPO-C20-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c20_c21.webp', batteryImageUrl: '/models/rlm_c20_c21-battery.webp' },
  { id: 'rlm_c21', brandId: 'b7', modelName: 'Realme C21', lcdScreenCode: 'OPPO-C20_C21-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3201, C21, C11 2021 RMX3063', screenProtectorCode: 'OPPO-C20-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c21.webp', batteryImageUrl: '/models/rlm_c20_c21-battery.webp' },
  { id: 'rlm_c30_c31', brandId: 'b7', modelName: 'Realme C30', lcdScreenCode: 'OPPO-C30_C31-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3581, RMX3623, C30', screenProtectorCode: 'OPPO-C30-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c30_c31.webp', batteryImageUrl: '/models/rlm_c30_c31-battery.webp' },
  { id: 'rlm_c31', brandId: 'b7', modelName: 'Realme C31', lcdScreenCode: 'OPPO-C30_C31-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3501, C31', screenProtectorCode: 'OPPO-C30-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c31.webp', batteryImageUrl: '/models/rlm_c30_c31-battery.webp' },
  { id: 'rlm_c30s', brandId: 'b7', modelName: 'Realme C30s', lcdScreenCode: 'OPPO-C30_C31-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3690, C30s', screenProtectorCode: 'OPPO-C30S-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c30s.webp', batteryImageUrl: '/models/rlm_c30_c31-battery.webp' },
  { id: 'rlm_c33', brandId: 'b7', modelName: 'Realme C33', lcdScreenCode: 'OPPO-C30_C31-LCD', displayType: 'IPS LCD', screenSize: '6.5 inches', alternativeNames: 'RMX3624, RMX3627, C33 2023', screenProtectorCode: 'OPPO-C33-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c33.webp', batteryImageUrl: '/models/rlm_c30_c31-battery.webp' },
  { id: 'rlm_c35', brandId: 'b7', modelName: 'Realme C35', lcdScreenCode: 'OPPO-C35-LCD', displayType: 'IPS LCD', screenSize: '6.6 inches', alternativeNames: 'RMX3511, C35', screenProtectorCode: 'OPPO-C35-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c35.webp', batteryImageUrl: '/models/rlm_c35-battery.webp' },
  { id: 'rlm_c51_c53', brandId: 'b7', modelName: 'Realme C51', lcdScreenCode: 'OPPO-C51_C53-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'RMX3830, C51', screenProtectorCode: 'OPPO-C51-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c51_c53.webp', batteryImageUrl: '/models/rlm_c51_c53-battery.webp' },
  { id: 'rlm_c53', brandId: 'b7', modelName: 'Realme C53', lcdScreenCode: 'OPPO-C51_C53-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'RMX3760, C53, Narzo N53 RMX3761', screenProtectorCode: 'OPPO-C51-GLASS', repairDifficulty: 'سهل' , imageUrl: '/models/rlm_c53.webp', batteryImageUrl: '/models/rlm_c51_c53-battery.webp' },

  // --- 2025-2026 gap-fill (AliExpress listings, codes verbatim) ---
  { id: 'sam_a07_5g', brandId: 'b1', modelName: 'Samsung Galaxy A07 5G', lcdScreenCode: 'SAM-A07-LCD', displayType: 'PLS LCD (120Hz)', screenSize: '6.7 inches', alternativeNames: 'SM-A076B, A076, Galaxy A07', screenProtectorCode: 'SAM-A07-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/sam_a07_5g.webp', batteryImageUrl: '/models/sam_a07_5g-battery.webp' },
  { id: 'vi_y04', brandId: 'b6', modelName: 'Vivo Y04', lcdScreenCode: 'VIV-Y04-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'V2430, Y04', screenProtectorCode: 'VIV-Y04-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/vi_y04.webp', batteryImageUrl: '/models/vi_y04-battery.webp' },
  { id: 'vi_y04_5g', brandId: 'b6', modelName: 'Vivo Y04s 5G', lcdScreenCode: 'VIV-Y04-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.74 inches', alternativeNames: 'V2430, Y04s, Y04', screenProtectorCode: 'VIV-Y04-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/vi_y04.webp', batteryImageUrl: '/models/vi_y04-battery.webp' },
  { id: 'itel_a90', brandId: 'b10', modelName: 'Itel A90', lcdScreenCode: 'UNI-X6515-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'A6610L, A90, A50, A60, A60s, A70', screenProtectorCode: 'UNI-X6515-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a50', brandId: 'b10', modelName: 'Itel A50', lcdScreenCode: 'UNI-X6515-LCD', displayType: 'IPS LCD (90Hz)', screenSize: '6.6 inches', alternativeNames: 'A50, A60, A60s, A70, A90', screenProtectorCode: 'UNI-X6515-GLASS', repairDifficulty: 'سهل', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },

  // --- Added from user-supplied compatibility lists (Dec 2026) ---
  { id: 'itel_a50s', brandId: 'b10', modelName: 'Itel A50S', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a50c', brandId: 'b10', modelName: 'Itel A50C', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_a06', brandId: 'b10', modelName: 'Itel A06', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'zte_blade_a34_4g', brandId: 'b14', modelName: 'ZTE Blade A34 4G', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'zte_blade_a54_4g', brandId: 'b14', modelName: 'ZTE Blade A54 4G', lcdScreenCode: 'UNI-X6515-LCD', imageUrl: '/models/tec_pop7.webp', batteryImageUrl: '/models/itel_p40-battery.webp' },
  { id: 'itel_p65_plus', brandId: 'b10', modelName: 'Itel P65 Plus', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'itel_a95_5g', brandId: 'b10', modelName: 'Itel A95 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'itel_p70', brandId: 'b10', modelName: 'Itel P70', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'itel_power70', brandId: 'b10', modelName: 'Itel Power 70', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'tec_pova_6_neo_5g', brandId: 'b9', modelName: 'Tecno Pova 6 Neo 5G', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_blade_v70', brandId: 'b14', modelName: 'ZTE Blade V70', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_v70_vita', brandId: 'b14', modelName: 'ZTE V70 Vita', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_v70_design', brandId: 'b14', modelName: 'ZTE V70 Design', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_nubia_music_2', brandId: 'b14', modelName: 'ZTE Nubia Music 2', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_nubia_focus_2', brandId: 'b14', modelName: 'ZTE Nubia Focus 2', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'zte_axon_70_lite', brandId: 'b14', modelName: 'ZTE Axon 70 Lite', lcdScreenCode: 'UNI-X6531-LCD', imageUrl: '/models/inf_hot50_5g.webp' },
  { id: 'xi_14r_5g', brandId: 'b4', modelName: 'Redmi 14R 5G', lcdScreenCode: 'XIA-14C-LCD', imageUrl: '/models/xi_14c_4g.webp' },
  { id: 'xi_14c_s_5g', brandId: 'b4', modelName: 'Redmi 14C S 5G', lcdScreenCode: 'XIA-14C-LCD', imageUrl: '/models/xi_14c_4g.webp' },
  { id: 'xi_a3_5g', brandId: 'b4', modelName: 'Redmi A3 5G', lcdScreenCode: 'XIA-RA3-LCD', imageUrl: '/models/xi42.webp', batteryImageUrl: '/models/xi_pc61-battery.webp' },
  { id: 'xi_a3x', brandId: 'b4', modelName: 'Redmi A3X', lcdScreenCode: 'XIA-RA3-LCD', imageUrl: '/models/xi42.webp', batteryImageUrl: '/models/xi_pc61-battery.webp' },
  { id: 'xi_pc61', brandId: 'b4', modelName: 'Poco C61', lcdScreenCode: 'XIA-RA3-LCD', imageUrl: '/models/xi42.webp', batteryImageUrl: '/models/xi_pc61-battery.webp' },
  { id: 'xi_a3x_india', brandId: 'b4', modelName: 'Redmi A3X India', lcdScreenCode: 'XIA-RA3-LCD', imageUrl: '/models/xi42.webp', batteryImageUrl: '/models/xi_pc61-battery.webp' },
  { id: 'sam_m03s', brandId: 'b1', modelName: 'Samsung M03s', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sam_m04', brandId: 'b1', modelName: 'Samsung M04', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sam_f04', brandId: 'b1', modelName: 'Samsung F04', lcdScreenCode: 'SAM-A02S-LCD', imageUrl: '/models/sa4.webp' },
  { id: 'sam_m02', brandId: 'b1', modelName: 'Samsung M02', lcdScreenCode: 'SAM-A12-LCD', imageUrl: '/models/sa3.webp' },
  { id: 'rlm_narzo_50i_prime', brandId: 'b7', modelName: 'Narzo 50i Prime', lcdScreenCode: 'OPPO-C30_C31-LCD', imageUrl: '/models/rlm_c30_c31.webp', batteryImageUrl: '/models/rlm_c30_c31-battery.webp' }
];

