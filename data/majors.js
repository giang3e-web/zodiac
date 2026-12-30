// 22 lá Ẩn Chính (Major Arcana) — bộ Rider-Waite-Smith.
// astro: tương ứng chiêm tinh theo hệ Golden Dawn.
//   { type: 'sign', id }    → lá gắn với một cung Hoàng đạo
//   { type: 'planet', id }  → lá gắn với một hành tinh
//   { type: 'element', id } → lá gắn với một nguyên tố (The Fool, Hanged Man, Judgement)
// Ý nghĩa được viết lại bằng lời của dự án này, không chép từ sách nào.

export const MAJORS = [
  {
    number: 0, id: 'the-fool', en: 'The Fool', vi: 'Chàng Khờ',
    astro: { type: 'element', id: 'air' },
    keywords: { vi: ['khởi đầu', 'tự do', 'liều lĩnh'], en: ['beginnings', 'freedom', 'leap of faith'] },
    upright: {
      vi: 'Bước vào điều mới với tâm thế cởi mở, sẵn sàng thử nghiệm dù chưa biết hết đường đi.',
      en: 'Stepping into something new with an open mind, willing to try before knowing the whole path.',
    },
    reversed: {
      vi: 'Hành động thiếu suy nghĩ, bỏ qua rủi ro rõ ràng, hoặc sợ hãi đến mức không dám bắt đầu.',
      en: 'Acting carelessly and ignoring obvious risks, or being too afraid to begin at all.',
    },
  },
  {
    number: 1, id: 'the-magician', en: 'The Magician', vi: 'Nhà Ảo Thuật',
    astro: { type: 'planet', id: 'mercury' },
    keywords: { vi: ['ý chí', 'kỹ năng', 'hiện thực hóa'], en: ['willpower', 'skill', 'manifestation'] },
    upright: {
      vi: 'Bạn có đủ công cụ trong tay; tập trung ý chí sẽ biến ý tưởng thành kết quả.',
      en: 'You already hold the tools you need; focused will turns an idea into results.',
    },
    reversed: {
      vi: 'Tài năng bị lãng phí, thiếu tập trung, hoặc dùng sự khéo léo để thao túng người khác.',
      en: 'Wasted talent and scattered focus, or cleverness used to manipulate others.',
    },
  },
  {
    number: 2, id: 'the-high-priestess', en: 'The High Priestess', vi: 'Nữ Tư Tế',
    astro: { type: 'planet', id: 'moon' },
    keywords: { vi: ['trực giác', 'bí ẩn', 'tĩnh lặng'], en: ['intuition', 'mystery', 'inner knowing'] },
    upright: {
      vi: 'Câu trả lời nằm bên trong; hãy lắng nghe trực giác và để mọi thứ tự hé lộ.',
      en: 'The answer lies within; listen to intuition and let things reveal themselves.',
    },
    reversed: {
      vi: 'Phớt lờ tiếng nói bên trong, giữ quá nhiều bí mật, hoặc mất kết nối với bản thân.',
      en: 'Ignoring the inner voice, keeping too many secrets, or losing touch with yourself.',
    },
  },
  {
    number: 3, id: 'the-empress', en: 'The Empress', vi: 'Nữ Hoàng',
    astro: { type: 'planet', id: 'venus' },
    keywords: { vi: ['sung túc', 'nuôi dưỡng', 'sáng tạo'], en: ['abundance', 'nurturing', 'creativity'] },
    upright: {
      vi: 'Giai đoạn sinh sôi: chăm sóc bản thân và những gì bạn vun trồng sẽ đơm hoa kết trái.',
      en: 'A fertile season: caring for yourself and what you grow brings it to bloom.',
    },
    reversed: {
      vi: 'Bỏ bê bản thân, phụ thuộc vào người khác, hoặc sáng tạo bị tắc nghẽn.',
      en: 'Self-neglect, over-dependence on others, or blocked creativity.',
    },
  },
  {
    number: 4, id: 'the-emperor', en: 'The Emperor', vi: 'Hoàng Đế',
    astro: { type: 'sign', id: 'aries' },
    keywords: { vi: ['cấu trúc', 'quyền lực', 'kỷ luật'], en: ['structure', 'authority', 'discipline'] },
    upright: {
      vi: 'Xây dựng trật tự và đặt ra quy tắc rõ ràng; sự vững vàng mang lại an toàn.',
      en: 'Building order and setting clear rules; steadiness creates security.',
    },
    reversed: {
      vi: 'Kiểm soát quá mức, cứng nhắc, hoặc thiếu kỷ luật khiến mọi thứ rối loạn.',
      en: 'Over-control and rigidity, or a lack of discipline that lets things fall apart.',
    },
  },
  {
    number: 5, id: 'the-hierophant', en: 'The Hierophant', vi: 'Giáo Hoàng',
    astro: { type: 'sign', id: 'taurus' },
    keywords: { vi: ['truyền thống', 'niềm tin', 'người thầy'], en: ['tradition', 'belief', 'mentorship'] },
    upright: {
      vi: 'Học hỏi từ truyền thống, tổ chức hoặc người có kinh nghiệm; đi theo con đường đã được kiểm chứng.',
      en: 'Learning from tradition, institutions or experienced guides; following a proven path.',
    },
    reversed: {
      vi: 'Thách thức lề lối cũ, tự tìm niềm tin riêng, hoặc bị gò bó bởi quy tắc vô lý.',
      en: 'Challenging convention, finding your own beliefs, or feeling boxed in by empty rules.',
    },
  },
  {
    number: 6, id: 'the-lovers', en: 'The Lovers', vi: 'Tình Nhân',
    astro: { type: 'sign', id: 'gemini' },
    keywords: { vi: ['tình yêu', 'lựa chọn', 'hòa hợp'], en: ['love', 'choice', 'alignment'] },
    upright: {
      vi: 'Một mối gắn kết chân thành hoặc lựa chọn quan trọng phù hợp với giá trị của bạn.',
      en: 'A sincere bond or an important choice that matches your values.',
    },
    reversed: {
      vi: 'Mất cân bằng trong quan hệ, giá trị mâu thuẫn, hoặc né tránh một lựa chọn cần thiết.',
      en: 'Imbalance in a relationship, clashing values, or avoiding a necessary choice.',
    },
  },
  {
    number: 7, id: 'the-chariot', en: 'The Chariot', vi: 'Cỗ Xe',
    astro: { type: 'sign', id: 'cancer' },
    keywords: { vi: ['quyết tâm', 'chiến thắng', 'kiểm soát'], en: ['determination', 'victory', 'control'] },
    upright: {
      vi: 'Dồn sức về một hướng và giữ vững tay lái; quyết tâm đưa bạn vượt qua trở ngại.',
      en: 'Pulling your forces in one direction and holding the reins; resolve carries you through.',
    },
    reversed: {
      vi: 'Mất phương hướng, bị kéo về nhiều phía, hoặc cố ép buộc kết quả.',
      en: 'Losing direction, being pulled in many ways, or trying to force an outcome.',
    },
  },
  {
    number: 8, id: 'strength', en: 'Strength', vi: 'Sức Mạnh',
    astro: { type: 'sign', id: 'leo' },
    keywords: { vi: ['can đảm', 'nhẫn nại', 'dịu dàng'], en: ['courage', 'patience', 'gentle power'] },
    upright: {
      vi: 'Sức mạnh thật sự đến từ sự kiên nhẫn và lòng trắc ẩn, không phải từ cưỡng ép.',
      en: 'Real strength comes from patience and compassion rather than force.',
    },
    reversed: {
      vi: 'Nghi ngờ bản thân, để cảm xúc lấn át, hoặc dùng sức ép thay cho sự thấu hiểu.',
      en: 'Self-doubt, emotions taking over, or pressure used in place of understanding.',
    },
  },
  {
    number: 9, id: 'the-hermit', en: 'The Hermit', vi: 'Ẩn Sĩ',
    astro: { type: 'sign', id: 'virgo' },
    keywords: { vi: ['nội tâm', 'tìm kiếm', 'đơn độc'], en: ['introspection', 'seeking', 'solitude'] },
    upright: {
      vi: 'Lùi lại khỏi ồn ào để suy ngẫm; ánh sáng dẫn đường đến từ bên trong.',
      en: 'Stepping back from the noise to reflect; the guiding light comes from within.',
    },
    reversed: {
      vi: 'Cô lập quá lâu, trốn tránh người khác, hoặc sợ nhìn vào chính mình.',
      en: 'Isolating for too long, avoiding others, or fearing to look inward.',
    },
  },
  {
    number: 10, id: 'wheel-of-fortune', en: 'Wheel of Fortune', vi: 'Bánh Xe Số Phận',
    astro: { type: 'planet', id: 'jupiter' },
    keywords: { vi: ['chu kỳ', 'bước ngoặt', 'vận may'], en: ['cycles', 'turning point', 'fortune'] },
    upright: {
      vi: 'Vòng quay thay đổi; một cơ hội hoặc bước ngoặt xuất hiện ngoài dự tính.',
      en: 'The wheel turns; an opportunity or turning point arrives unexpectedly.',
    },
    reversed: {
      vi: 'Chống lại sự thay đổi, cảm giác xui xẻo lặp lại, hoặc chưa rút ra bài học từ chu kỳ cũ.',
      en: 'Resisting change, a run of bad luck, or a lesson from an old cycle not yet learned.',
    },
  },
  {
    number: 11, id: 'justice', en: 'Justice', vi: 'Công Lý',
    astro: { type: 'sign', id: 'libra' },
    keywords: { vi: ['công bằng', 'sự thật', 'nhân quả'], en: ['fairness', 'truth', 'cause and effect'] },
    upright: {
      vi: 'Mọi việc được cân nhắc khách quan; hành động trung thực sẽ mang lại kết quả xứng đáng.',
      en: 'Things are weighed objectively; honest action brings a fitting result.',
    },
    reversed: {
      vi: 'Thiếu công bằng, né tránh trách nhiệm, hoặc tự lừa dối mình về sự thật.',
      en: 'Unfairness, dodging accountability, or deceiving yourself about the truth.',
    },
  },
  {
    number: 12, id: 'the-hanged-man', en: 'The Hanged Man', vi: 'Người Treo Ngược',
    astro: { type: 'element', id: 'water' },
    keywords: { vi: ['tạm dừng', 'buông bỏ', 'góc nhìn mới'], en: ['pause', 'surrender', 'new perspective'] },
    upright: {
      vi: 'Tạm dừng và chấp nhận chờ đợi; nhìn vấn đề từ một góc khác sẽ mở ra lối đi.',
      en: 'Pausing and accepting the wait; seeing the problem from another angle opens a way.',
    },
    reversed: {
      vi: 'Trì hoãn vô ích, hy sinh không cần thiết, hoặc cứng đầu không chịu đổi góc nhìn.',
      en: 'Pointless stalling, needless sacrifice, or stubbornly refusing to see differently.',
    },
  },
  {
    number: 13, id: 'death', en: 'Death', vi: 'Cái Chết (Sự Chuyển Hóa)',
    astro: { type: 'sign', id: 'scorpio' },
    keywords: { vi: ['kết thúc', 'chuyển hóa', 'tái sinh'], en: ['endings', 'transformation', 'renewal'] },
    upright: {
      vi: 'Một giai đoạn khép lại để nhường chỗ cho điều mới; đây là chuyển hóa, không phải điềm xấu theo nghĩa đen.',
      en: 'A chapter closes to make room for the new; this is transformation, not literal doom.',
    },
    reversed: {
      vi: 'Níu giữ điều đã hết, sợ thay đổi, khiến quá trình chuyển tiếp kéo dài và nặng nề.',
      en: 'Clinging to what has ended and fearing change, which drags the transition out.',
    },
  },
  {
    number: 14, id: 'temperance', en: 'Temperance', vi: 'Tiết Độ',
    astro: { type: 'sign', id: 'sagittarius' },
    keywords: { vi: ['cân bằng', 'điều hòa', 'kiên nhẫn'], en: ['balance', 'moderation', 'patience'] },
    upright: {
      vi: 'Pha trộn các mặt đối lập một cách vừa phải; nhịp độ đều đặn tạo nên sự hài hòa.',
      en: 'Blending opposites in the right measure; a steady pace creates harmony.',
    },
    reversed: {
      vi: 'Thái quá hoặc thiếu hụt, mất cân bằng, nóng vội muốn có kết quả ngay.',
      en: 'Excess or lack, imbalance, and impatience for instant results.',
    },
  },
  {
    number: 15, id: 'the-devil', en: 'The Devil', vi: 'Ác Quỷ',
    astro: { type: 'sign', id: 'capricorn' },
    keywords: { vi: ['ràng buộc', 'cám dỗ', 'vật chất'], en: ['attachment', 'temptation', 'materialism'] },
    upright: {
      vi: 'Bị trói buộc bởi thói quen, nỗi sợ hoặc ham muốn; xiềng xích thường lỏng hơn ta nghĩ.',
      en: 'Bound by habit, fear or desire; the chains are often looser than they seem.',
    },
    reversed: {
      vi: 'Nhận ra sự ràng buộc và bắt đầu thoát ra, lấy lại quyền tự chủ.',
      en: 'Recognising the bond and starting to break free, reclaiming your power.',
    },
  },
  {
    number: 16, id: 'the-tower', en: 'The Tower', vi: 'Tòa Tháp',
    astro: { type: 'planet', id: 'mars' },
    keywords: { vi: ['đổ vỡ', 'thức tỉnh', 'biến động'], en: ['upheaval', 'revelation', 'sudden change'] },
    upright: {
      vi: 'Một sự thật hoặc biến cố bất ngờ làm sụp đổ nền móng không vững, dọn đường để xây lại chắc hơn.',
      en: 'A sudden truth or event topples a shaky foundation, clearing the ground to rebuild stronger.',
    },
    reversed: {
      vi: 'Né tránh một đổ vỡ cần thiết, hoặc biến động diễn ra âm ỉ bên trong.',
      en: 'Avoiding a necessary collapse, or upheaval happening quietly on the inside.',
    },
  },
  {
    number: 17, id: 'the-star', en: 'The Star', vi: 'Ngôi Sao',
    astro: { type: 'sign', id: 'aquarius' },
    keywords: { vi: ['hy vọng', 'chữa lành', 'cảm hứng'], en: ['hope', 'healing', 'inspiration'] },
    upright: {
      vi: 'Sau cơn bão là sự bình yên; niềm tin và hy vọng được hồi phục.',
      en: 'Calm after the storm; faith and hope are restored.',
    },
    reversed: {
      vi: 'Mất niềm tin, chán nản, hoặc không nhận ra những điều tốt đẹp đang có.',
      en: 'Loss of faith, discouragement, or failing to see the good already present.',
    },
  },
  {
    number: 18, id: 'the-moon', en: 'The Moon', vi: 'Mặt Trăng',
    astro: { type: 'sign', id: 'pisces' },
    keywords: { vi: ['mơ hồ', 'tiềm thức', 'lo âu'], en: ['illusion', 'subconscious', 'anxiety'] },
    upright: {
      vi: 'Con đường chưa rõ ràng; cảm xúc và nỗi sợ có thể làm méo mó cách bạn nhìn sự việc.',
      en: 'The path is unclear; feelings and fears may distort how you see things.',
    },
    reversed: {
      vi: 'Sương mù dần tan, sự thật lộ ra, hoặc bạn bắt đầu đối diện với nỗi sợ.',
      en: 'The fog lifts, truths surface, or you begin to face your fears.',
    },
  },
  {
    number: 19, id: 'the-sun', en: 'The Sun', vi: 'Mặt Trời',
    astro: { type: 'planet', id: 'sun' },
    keywords: { vi: ['niềm vui', 'thành công', 'sức sống'], en: ['joy', 'success', 'vitality'] },
    upright: {
      vi: 'Mọi thứ sáng tỏ và tích cực; niềm vui giản dị và thành công xứng đáng.',
      en: 'Clarity and positivity; simple joy and well-earned success.',
    },
    reversed: {
      vi: 'Niềm vui bị che khuất tạm thời, lạc quan quá mức, hoặc thiếu năng lượng.',
      en: 'Joy temporarily clouded, over-optimism, or low energy.',
    },
  },
  {
    number: 20, id: 'judgement', en: 'Judgement', vi: 'Phán Xét',
    astro: { type: 'element', id: 'fire' },
    keywords: { vi: ['thức tỉnh', 'tổng kết', 'tiếng gọi'], en: ['awakening', 'reckoning', 'calling'] },
    upright: {
      vi: 'Nhìn lại chặng đường đã qua, tha thứ và đáp lại tiếng gọi cho một bước tiến mới.',
      en: 'Reviewing the road behind, forgiving, and answering the call to a new stage.',
    },
    reversed: {
      vi: 'Tự phán xét quá khắt khe, phớt lờ tiếng gọi bên trong, hoặc sợ bị đánh giá.',
      en: 'Harsh self-judgement, ignoring an inner calling, or fear of being judged.',
    },
  },
  {
    number: 21, id: 'the-world', en: 'The World', vi: 'Thế Giới',
    astro: { type: 'planet', id: 'saturn' },
    keywords: { vi: ['hoàn thành', 'trọn vẹn', 'thành tựu'], en: ['completion', 'wholeness', 'achievement'] },
    upright: {
      vi: 'Một chu kỳ hoàn tất trọn vẹn; bạn đạt được mục tiêu và sẵn sàng cho hành trình tiếp theo.',
      en: 'A cycle completes in full; the goal is reached and you are ready for the next journey.',
    },
    reversed: {
      vi: 'Việc còn dang dở, thiếu một mảnh ghép cuối, hoặc ngại khép lại để bước tiếp.',
      en: 'Unfinished business, a missing final piece, or reluctance to close and move on.',
    },
  },
];
