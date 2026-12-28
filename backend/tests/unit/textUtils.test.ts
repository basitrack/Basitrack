import { normalizeArabicName, isValidSaudiId, convertArabicDigitsToEnglish } from '../../src/utils/textUtils';

describe('textUtils (معالجة النصوص العربية والتحقق من الهويات)', () => {
  describe('convertArabicDigitsToEnglish (تحويل الأرقام العربية المشرقية إلى إنجليزية)', () => {
    it('يحول الأرقام العربية (٠-٩) إلى أرقام إنجليزية قياسية (0-9)', () => {
      expect(convertArabicDigitsToEnglish('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
      expect(convertArabicDigitsToEnglish('٠٥٠١٢٣٤٥٦٧')).toBe('0501234567');
    });

    it('يتعامل بنجاح مع نصوص مختلطة بأرقام وحروف', () => {
      expect(convertArabicDigitsToEnglish('طالب رقم ١٢٣ و 45')).toBe('طالب رقم 123 و 45');
    });

    it('يرجع نصاً فارغاً بأمان عند تمرير قيم غير صالحة', () => {
      expect(convertArabicDigitsToEnglish('')).toBe('');
      // @ts-expect-error اختبار قيمة null
      expect(convertArabicDigitsToEnglish(null)).toBe('');
      // @ts-expect-error اختبار نوع غير نصي
      expect(convertArabicDigitsToEnglish(12345)).toBe('');
    });
  });

  describe('normalizeArabicName (توحيد ومعالجة الأسماء العربية)', () => {
    it('يحذف علامات التشكيل (الفتحة، الضمة، الكسرة، الشدة، التنوين)', () => {
      const withTashkeel = 'مُحَمَّدٌ عَبْدُ الرَّحْمَٰنِ';
      const normalized = normalizeArabicName(withTashkeel);
      expect(normalized).toBe('محمد عبد الرحمن');
    });

    it('يحذف التطويل / الكشيدة (ـ) لمنع تكرار الأسماء المزخرفة', () => {
      expect(normalizeArabicName('مـحـمـد')).toBe('محمد');
      expect(normalizeArabicName('ســـارة')).toBe('ساره');
    });

    it('يُوحد همزات الألف المختلفة (أ، إ، آ، ٱ) إلى ألف مجردة (ا)', () => {
      expect(normalizeArabicName('أحمد')).toBe('احمد');
      expect(normalizeArabicName('إبراهيم')).toBe('ابراهيم');
      expect(normalizeArabicName('آدم')).toBe('ادم');
      expect(normalizeArabicName('ٱلرياض')).toBe('الرياض'); // همزة الوصل
    });

    it('يُوحد التاء المربوطة (ة) إلى هاء (ه)', () => {
      expect(normalizeArabicName('فاطمة')).toBe('فاطمه');
      expect(normalizeArabicName('مدرسة')).toBe('مدرسه');
    });

    it('يُوحد الألف المقصورة (ى) إلى ياء (ي)', () => {
      expect(normalizeArabicName('منى')).toBe('مني');
      expect(normalizeArabicName('مصطفى')).toBe('مصطفي');
      expect(normalizeArabicName('هدى')).toBe('هدي');
    });

    it('ينظف المسافات الزائدة من البداية والنهاية والوسط', () => {
      const spaced = '   سارة    عبدالله    الغامدي   ';
      expect(normalizeArabicName(spaced)).toBe('ساره عبدالله الغامدي');
    });

    it('يرجع نصاً فارغاً بأمان إذا كان المدخل فارغاً أو نوعاً غير نصي (حماية من الانهيار)', () => {
      expect(normalizeArabicName('')).toBe('');
      // @ts-expect-error اختبار قيمة null
      expect(normalizeArabicName(null)).toBe('');
      // @ts-expect-error اختبار قيمة undefined
      expect(normalizeArabicName(undefined)).toBe('');
      // @ts-expect-error اختبار تمرير رقم كاسم طالب
      expect(normalizeArabicName(999)).toBe('');
    });
  });

  describe('admission number', () => {
    it('accepts school formats and rejects spaces, symbols and long values', () => {
      expect(isValidSaudiId('ADM1')).toBe(true);
      expect(isValidSaudiId('2026/045')).toBe(true);
      expect(isValidSaudiId('')).toBe(false);
      expect(isValidSaudiId('AB 1')).toBe(false);
      expect(isValidSaudiId('A'.repeat(21))).toBe(false);
    });
  });
});
