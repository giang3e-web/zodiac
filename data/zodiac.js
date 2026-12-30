// 12 cung Hoàng đạo (hệ nhiệt đới / tropical).
// start/end: [tháng, ngày] — ngày đầu và ngày cuối của cung (bao gồm cả hai đầu).
// Ranh giới thực tế lệch ±1 ngày tùy năm; đây là mốc phổ biến.

export const ELEMENTS = ['fire', 'earth', 'air', 'water'];
export const MODALITIES = ['cardinal', 'fixed', 'mutable'];

export const PLANETS = {
  sun: { vi: 'Mặt Trời', en: 'Sun', element: 'fire' },
  moon: { vi: 'Mặt Trăng', en: 'Moon', element: 'water' },
  mercury: { vi: 'Sao Thủy', en: 'Mercury', element: 'air' },
  venus: { vi: 'Sao Kim', en: 'Venus', element: 'earth' },
  mars: { vi: 'Sao Hỏa', en: 'Mars', element: 'fire' },
  jupiter: { vi: 'Sao Mộc', en: 'Jupiter', element: 'fire' },
  saturn: { vi: 'Sao Thổ', en: 'Saturn', element: 'earth' },
  uranus: { vi: 'Sao Thiên Vương', en: 'Uranus', element: 'air' },
  neptune: { vi: 'Sao Hải Vương', en: 'Neptune', element: 'water' },
  pluto: { vi: 'Sao Diêm Vương', en: 'Pluto', element: 'fire' },
};

export const SIGNS = [
  {
    id: 'aries', index: 0, symbol: '♈', vi: 'Bạch Dương', en: 'Aries',
    start: [3, 21], end: [4, 19], element: 'fire', modality: 'cardinal',
    ruler: 'mars', modernRuler: 'mars',
    traits: {
      vi: ['tiên phong', 'dũng cảm', 'nóng vội', 'thẳng thắn'],
      en: ['pioneering', 'brave', 'impatient', 'direct'],
    },
  },
  {
    id: 'taurus', index: 1, symbol: '♉', vi: 'Kim Ngưu', en: 'Taurus',
    start: [4, 20], end: [5, 20], element: 'earth', modality: 'fixed',
    ruler: 'venus', modernRuler: 'venus',
    traits: {
      vi: ['kiên định', 'thực tế', 'yêu cái đẹp', 'bướng bỉnh'],
      en: ['steady', 'practical', 'sensual', 'stubborn'],
    },
  },
  {
    id: 'gemini', index: 2, symbol: '♊', vi: 'Song Tử', en: 'Gemini',
    start: [5, 21], end: [6, 20], element: 'air', modality: 'mutable',
    ruler: 'mercury', modernRuler: 'mercury',
    traits: {
      vi: ['tò mò', 'linh hoạt', 'giỏi giao tiếp', 'dễ phân tán'],
      en: ['curious', 'adaptable', 'communicative', 'restless'],
    },
  },
  {
    id: 'cancer', index: 3, symbol: '♋', vi: 'Cự Giải', en: 'Cancer',
    start: [6, 21], end: [7, 22], element: 'water', modality: 'cardinal',
    ruler: 'moon', modernRuler: 'moon',
    traits: {
      vi: ['chu đáo', 'giàu cảm xúc', 'gắn bó gia đình', 'dễ tổn thương'],
      en: ['nurturing', 'emotional', 'protective', 'sensitive'],
    },
  },
  {
    id: 'leo', index: 4, symbol: '♌', vi: 'Sư Tử', en: 'Leo',
    start: [7, 23], end: [8, 22], element: 'fire', modality: 'fixed',
    ruler: 'sun', modernRuler: 'sun',
    traits: {
      vi: ['tự tin', 'hào phóng', 'thích được chú ý', 'kiêu hãnh'],
      en: ['confident', 'generous', 'expressive', 'proud'],
    },
  },
  {
    id: 'virgo', index: 5, symbol: '♍', vi: 'Xử Nữ', en: 'Virgo',
    start: [8, 23], end: [9, 22], element: 'earth', modality: 'mutable',
    ruler: 'mercury', modernRuler: 'mercury',
    traits: {
      vi: ['tỉ mỉ', 'phân tích', 'chăm chỉ', 'cầu toàn'],
      en: ['meticulous', 'analytical', 'helpful', 'perfectionist'],
    },
  },
  {
    id: 'libra', index: 6, symbol: '♎', vi: 'Thiên Bình', en: 'Libra',
    start: [9, 23], end: [10, 22], element: 'air', modality: 'cardinal',
    ruler: 'venus', modernRuler: 'venus',
    traits: {
      vi: ['hài hòa', 'công bằng', 'duyên dáng', 'do dự'],
      en: ['harmonious', 'fair-minded', 'charming', 'indecisive'],
    },
  },
  {
    id: 'scorpio', index: 7, symbol: '♏', vi: 'Bọ Cạp (Thiên Yết)', en: 'Scorpio',
    start: [10, 23], end: [11, 21], element: 'water', modality: 'fixed',
    ruler: 'mars', modernRuler: 'pluto',
    traits: {
      vi: ['sâu sắc', 'mãnh liệt', 'trung thành', 'đa nghi'],
      en: ['intense', 'perceptive', 'loyal', 'secretive'],
    },
  },
  {
    id: 'sagittarius', index: 8, symbol: '♐', vi: 'Nhân Mã', en: 'Sagittarius',
    start: [11, 22], end: [12, 21], element: 'fire', modality: 'mutable',
    ruler: 'jupiter', modernRuler: 'jupiter',
    traits: {
      vi: ['lạc quan', 'thích tự do', 'ham học hỏi', 'thiếu kiên nhẫn'],
      en: ['optimistic', 'freedom-loving', 'philosophical', 'blunt'],
    },
  },
  {
    id: 'capricorn', index: 9, symbol: '♑', vi: 'Ma Kết', en: 'Capricorn',
    start: [12, 22], end: [1, 19], element: 'earth', modality: 'cardinal',
    ruler: 'saturn', modernRuler: 'saturn',
    traits: {
      vi: ['kỷ luật', 'tham vọng', 'có trách nhiệm', 'khắt khe'],
      en: ['disciplined', 'ambitious', 'responsible', 'reserved'],
    },
  },
  {
    id: 'aquarius', index: 10, symbol: '♒', vi: 'Bảo Bình', en: 'Aquarius',
    start: [1, 20], end: [2, 18], element: 'air', modality: 'fixed',
    ruler: 'saturn', modernRuler: 'uranus',
    traits: {
      vi: ['độc lập', 'sáng tạo', 'nhân đạo', 'xa cách'],
      en: ['independent', 'inventive', 'humanitarian', 'detached'],
    },
  },
  {
    id: 'pisces', index: 11, symbol: '♓', vi: 'Song Ngư', en: 'Pisces',
    start: [2, 19], end: [3, 20], element: 'water', modality: 'mutable',
    ruler: 'jupiter', modernRuler: 'neptune',
    traits: {
      vi: ['giàu trực giác', 'đồng cảm', 'mơ mộng', 'dễ trốn tránh'],
      en: ['intuitive', 'compassionate', 'dreamy', 'escapist'],
    },
  },
];

export const ELEMENT_NAMES = {
  fire: { vi: 'Lửa', en: 'Fire' },
  earth: { vi: 'Đất', en: 'Earth' },
  air: { vi: 'Khí', en: 'Air' },
  water: { vi: 'Nước', en: 'Water' },
};

export const MODALITY_NAMES = {
  cardinal: { vi: 'Khởi xướng (Tiên phong)', en: 'Cardinal' },
  fixed: { vi: 'Kiên định (Cố định)', en: 'Fixed' },
  mutable: { vi: 'Linh hoạt (Biến đổi)', en: 'Mutable' },
};
