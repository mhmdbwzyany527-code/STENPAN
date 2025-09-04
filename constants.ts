import { Language, Background, Soundscape, AIPersonality } from './types';

export const UI_TEXT: Record<Language, {
  title: string;
  placeholder: string;
  imagePlaceholder: string;
  send: string;
  addImage: string;
  removeImage: string;
  error: string;
  initialMessage: string;
  settings: string;
  newChat: string;
  history: string;
  searchHistoryPlaceholder:string;
  historyLimitReached: string;

  deleteConversationConfirm: string;
  clearConversation: string;
  saveConversation: string;
  clearConversationConfirm: string;
  conversationSaved: string;
  store: string;
  promptStoreTitle: string;
  dailyRewardTitle: string;
  claimReward: string;
  rewardAvailable: string;
  nextRewardIn: string;
  rewardClaimed: string;
  gift: string;
  backgrounds: string;
  backgroundStoreTitle: string;
  apply: string;
  purchase: string;
  purchased: string;
  active: string;
  notEnoughCoins: string;
  notEnoughGems: string;
  purchaseConfirm: string;
  defaultBackground: string;
  bg_deep_ocean: string;
  bg_sunset_glow: string;
  bg_purple_mist: string;
  bg_circuit_board: string;
  bg_snowy_mountains: string;
  bg_fire_volcano: string;
  noConversations: string;
  noSearchResults: string;
  backgroundPurchased: string;
  backgroundApplied: string;
  gemStoreTitle: string;
  redeemCode: string;
  codePlaceholder: string;
  gemAmount: string;
  amountPlaceholder: string;
  redeem: string;
  invalidCode: string;
  invalidAmount: string;
  gemsRedeemed: string;
  coinStoreTitle: string;
  coinAmount: string;
  coinsRedeemed: string;
  inbox: string;
  comingSoon: string;
  notifications: string;
  noNotifications: string;
  clearAll: string;
  clearAllConfirm: string;
  rewardClaimedNotification: string;
  generateImage: string;
  imageGeneratorTitle: string;
  promptPlaceholder: string;
  generate: string;
  aspectRatio: string;
  square: string;
  portrait: string;
  landscape: string;
  numberOfImages: string;
  downloadImage: string;
  generatingImages: string;
  generatingImagesMessage1: string;
  generatingImagesMessage2: string;
  generatingImagesMessage3: string;
  textToSpeech: string;
  textToSpeechGeneratorTitle: string;
  textPlaceholder: string;
  voice: string;
  rate: string;
  pitch: string;
  generateSpeech: string;
  stopSpeech: string;
  selectVoice: string;
  imageStyler: string;
  imageStylerTitle: string;
  uploadImagePrompt: string;
  selectStyle: string;
  style_anime: string;
  style_cartoon_3d: string;
  style_cartoon_2d: string;
  style_realistic: string;
  stylize: string;
  stylizingImage: string;
  stylizingImageMessage1: string;
  stylizingImageMessage2: string;
  stylizingImageMessage3: string;
  original: string;
  styled: string;
  downloadStyledImage: string;
  textToVideo: string;
  textToVideoGeneratorTitle: string;
  generateVideo: string;
  generatingVideo: string;
  generatingVideoMessage1: string;
  generatingVideoMessage2: string;
  generatingVideoMessage3: string;
  downloadVideo: string;
  videoPromptPlaceholder: string;
  uploadOptionalImage: string;
  changeImage: string;
  videoSoundUpdateNotification: string;
  appGenerator: string;
  appGeneratorTitle: string;
  appGeneratorDescription: string;
  appGeneratorPlaceholder: string;
  generateApp: string;
  generatingApp: string;
  generatingAppMessage1: string;
  generatingAppMessage2: string;
  generatingAppMessage3: string;
  preview: string;
  html: string;
  css: string;
  js: string;
  downloadCode: string;
  copyCode: string;
  copied: string;
  appGeneratorExperimental: string;
  zipToApk: string;
  zipToApkTitle: string;
  zipToApkDescription: string;
  goToPwaBuilder: string;
  backToEditor: string;
  bg_gentle_dawn: string;
  bg_lush_forest: string;
  bg_cosmic_dream: string;
  bg_quiet_library: string;
  bg_sand_dunes: string;
  avatar: string;
  avatarGeneratorTitle: string;
  avatarPromptPlaceholder: string;
  setAvatar: string;
  generatingAvatar: string;
  avatarSet: string;
  smartReplies: string;
  vault: string;
  vaultTitle: string;
  noItemsPurchased: string;
  soundscapes: string;
  volume: string;
  ss_rain: string;
  ss_forest: string;
  ss_cafe: string;
  ss_ocean: string;

  // 5 New Features
  voiceInput: string;
  listening: string;
  exportChat: string;
  chatExported: string;
  aiPersonality: string;
  personalityDefault: string;
  personalityCreative: string;
  personalitySarcastic: string;
  confirmPersonalityChange: string;
  editMessage: string;
  codeBlock: string;
}> = {
  en: {
    title: 'STENPAN AI Chat',
    placeholder: 'Message STENPAN...',
    imagePlaceholder: 'Ask something about the image...',
    send: 'Send',
    addImage: 'Add image',
    removeImage: 'Remove image',
    error: 'An error occurred. Please try again.',
    initialMessage: "Hello! I'm STENPAN. How can I assist you today?",
    settings: 'Settings',
    newChat: 'New Chat',
    history: 'History',
    searchHistoryPlaceholder: 'Search history...',
    historyLimitReached: 'You have reached the maximum of 30 saved conversations.',
    deleteConversationConfirm: 'Are you sure you want to delete this conversation?',
    clearConversation: 'Clear Conversation',
    saveConversation: 'Save Conversation',
    clearConversationConfirm: 'Are you sure you want to clear the conversation? This action cannot be undone.',
    conversationSaved: 'Conversation saved!',
    store: 'Store',
    promptStoreTitle: 'Prompt Store',
    dailyRewardTitle: 'Daily Reward',
    claimReward: 'Claim',
    rewardAvailable: 'Claim your daily 150 coins!',
    nextRewardIn: 'Next reward in:',
    rewardClaimed: 'Reward claimed!',
    gift: 'Gift',
    backgrounds: 'Backgrounds',
    backgroundStoreTitle: 'Background Store',
    apply: 'Apply',
    purchase: 'Purchase',
    purchased: 'Owned',
    active: 'Active',
    notEnoughCoins: 'You do not have enough coins to purchase this background.',
    notEnoughGems: 'You do not have enough gems to purchase this background.',
    purchaseConfirm: 'Purchase this background for {price} coins?',
    defaultBackground: 'Default',
    bg_deep_ocean: 'Deep Ocean',
    bg_sunset_glow: 'Sunset Glow',
    bg_purple_mist: 'Purple Mist',
    bg_circuit_board: 'Circuit Board',
    bg_snowy_mountains: 'Snowy Mountains',
    bg_fire_volcano: 'Fire & Volcanoes',
    noConversations: 'No saved conversations yet.',
    noSearchResults: 'No results for "{searchTerm}"',
    backgroundPurchased: 'Background purchased successfully!',
    backgroundApplied: 'Background applied!',
    gemStoreTitle: 'Gem Store',
    redeemCode: 'Redemption Code',
    codePlaceholder: 'Enter your code',
    gemAmount: 'Number of Gems',
    amountPlaceholder: 'Amount (1 - 90,000)',
    redeem: 'Redeem',
    invalidCode: 'Invalid code.',
    invalidAmount: 'Amount must be between 1 and 90,000.',
    gemsRedeemed: '{amount} gems have been added to your account!',
    coinStoreTitle: 'Coin Store',
    coinAmount: 'Number of Coins',
    coinsRedeemed: '{amount} coins have been added to your account!',
    inbox: 'Inbox',
    comingSoon: 'Coming Soon!',
    notifications: 'Notifications',
    noNotifications: 'Your inbox is empty.',
    clearAll: 'Clear All',
    clearAllConfirm: 'Are you sure you want to clear all notifications?',
    rewardClaimedNotification: 'You claimed your daily reward of 150 coins!',
    generateImage: 'Generate Image',
    imageGeneratorTitle: 'AI Image Generator',
    promptPlaceholder: 'Describe the image you want to create...',
    generate: 'Generate',
    aspectRatio: 'Aspect Ratio',
    square: 'Square (1:1)',
    portrait: 'Portrait (9:16)',
    landscape: 'Landscape (16:9)',
    numberOfImages: 'Number of Images',
    downloadImage: 'Download Image',
    generatingImages: 'Generating images...',
    generatingImagesMessage1: "Warming up the AI's paintbrush...",
    generatingImagesMessage2: "Mixing the digital colors...",
    generatingImagesMessage3: "Putting on the final touches...",
    textToSpeech: 'Text to Speech',
    textToSpeechGeneratorTitle: 'Text-to-Speech Generator',
    textPlaceholder: 'Enter text to convert to speech...',
    voice: 'Voice',
    rate: 'Rate',
    pitch: 'Pitch',
    generateSpeech: 'Play',
    stopSpeech: 'Stop',
    selectVoice: 'Select a voice',
    imageStyler: 'Image Styler',
    imageStylerTitle: 'AI Image Styler',
    uploadImagePrompt: 'Upload an image to get started',
    selectStyle: 'Select a Style',
    style_anime: 'Anime',
    style_cartoon_3d: '3D Cartoon',
    style_cartoon_2d: '2D Cartoon',
    style_realistic: 'Realistic',
    stylize: 'Stylize',
    stylizingImage: 'Stylizing image...',
    stylizingImageMessage1: "Analyzing your image's features...",
    stylizingImageMessage2: "Applying the artistic style...",
    stylizingImageMessage3: "Rendering the masterpiece...",
    original: 'Original',
    styled: 'Styled',
    downloadStyledImage: 'Download Styled Image',
    textToVideo: 'Text to Video',
    textToVideoGeneratorTitle: 'AI Video Generator',
    generateVideo: 'Generate Video',
    generatingVideo: 'Generating video...',
    generatingVideoMessage1: 'This may take a few minutes. Please be patient.',
    generatingVideoMessage2: 'Rendering frames...',
    generatingVideoMessage3: 'Compositing scenes...',
    downloadVideo: 'Download Video',
    videoPromptPlaceholder: 'Describe the video you want to create...',
    uploadOptionalImage: 'Upload Image (Optional)',
    changeImage: 'Change Image',
    videoSoundUpdateNotification: "Sound for videos will be available soon, don't worry. You can add audio to your videos using an app like CapCut. In future versions of STENPAN, generating videos with sound will be available.",
    appGenerator: 'App Generator',
    appGeneratorTitle: 'AI App & Web Generator',
    appGeneratorDescription: 'Describe the application or website you want to create in detail.',
    appGeneratorPlaceholder: 'e.g., A simple to-do list app with a text input, an add button, and a list of tasks that can be checked off...',
    generateApp: 'Generate App',
    generatingApp: 'Building your app...',
    generatingAppMessage1: "Drafting the HTML blueprint...",
    generatingAppMessage2: "Styling with modern CSS...",
    generatingAppMessage3: "Adding interactivity with JavaScript...",
    preview: 'Preview',
    html: 'HTML',
    css: 'CSS',
    js: 'JavaScript',
    downloadCode: 'Download as HTML',
    copyCode: 'Copy Code',
    copied: 'Copied!',
    appGeneratorExperimental: 'This is an experimental feature. The generated code may not always be perfect.',
    zipToApk: 'ZIP to APK Converter',
    zipToApkTitle: 'Convert your Web App to an APK',
    zipToApkDescription: 'This feature uses Microsoft\'s PWA Builder to package your web apps into installable Android apps. You will be redirected to their site to complete the process.',
    goToPwaBuilder: 'Go to PWA Builder',
    backToEditor: 'Back to Editor',
    bg_gentle_dawn: 'Gentle Dawn',
    bg_lush_forest: 'Lush Forest',
    bg_cosmic_dream: 'Cosmic Dream',
    bg_quiet_library: 'Quiet Library',
    bg_sand_dunes: 'Sand Dunes',
    avatar: 'Avatar',
    avatarGeneratorTitle: 'AI Avatar Generator',
    avatarPromptPlaceholder: 'e.g., A wise wizard with a long white beard...',
    setAvatar: 'Set as Avatar',
    generatingAvatar: 'Conjuring your avatar...',
    avatarSet: 'Avatar set successfully!',
    smartReplies: 'Smart Replies',
    vault: 'Vault',
    vaultTitle: 'My Vault',
    noItemsPurchased: "You haven't purchased any items yet. Visit the store to unlock more!",
    soundscapes: 'Soundscapes',
    volume: 'Volume',
    ss_rain: 'Gentle Rain',
    ss_forest: 'Forest Ambience',
    ss_cafe: 'Busy Cafe',
    ss_ocean: 'Ocean Waves',

    // 5 New Features
    voiceInput: 'Voice Input',
    listening: 'Listening...',
    exportChat: 'Export Chat',
    chatExported: 'Chat exported successfully!',
    aiPersonality: 'AI Personality',
    personalityDefault: 'Helpful Assistant',
    personalityCreative: 'Creative Poet',
    personalitySarcastic: 'Sarcastic Friend',
    confirmPersonalityChange: 'Changing personality will start a new chat. Are you sure you want to continue?',
    editMessage: 'Edit message',
    codeBlock: 'Code',
  },
  ar: {
    title: 'دردشة STENPAN AI',
    placeholder: 'أرسل رسالة إلى STENPAN...',
    imagePlaceholder: 'اسأل شيئًا عن الصورة...',
    send: 'إرسال',
    addImage: 'إضافة صورة',
    removeImage: 'إزالة الصورة',
    error: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    initialMessage: 'مرحباً! أنا STENPAN. كيف يمكنني مساعدتك اليوم؟',
    settings: 'الإعدادات',
    newChat: 'محادثة جديدة',
    history: 'المحادثات السابقة',
    searchHistoryPlaceholder: 'ابحث في المحادثات...',
    historyLimitReached: 'لقد وصلت إلى الحد الأقصى البالغ 30 محادثة محفوظة.',
    deleteConversationConfirm: 'هل أنت متأكد من حذف هذه المحادثة؟',
    clearConversation: 'مسح المحادثة',
    saveConversation: 'حفظ المحادثة',
    clearConversationConfirm: 'هل أنت متأكد أنك تريد مسح المحادثة؟ لا يمكن التراجع عن هذا الإجراء.',
    conversationSaved: 'تم حفظ المحادثة!',
    store: 'المتجر',
    promptStoreTitle: 'متجر الأوامر',
    dailyRewardTitle: 'المكافأة اليومية',
    claimReward: 'مطالبة',
    rewardAvailable: 'طالب بمكافأتك اليومية 150 قطعة نقدية!',
    nextRewardIn: 'المكافأة التالية في:',
    rewardClaimed: 'تمت المطالبة بالمكافأة!',
    gift: 'هدية',
    backgrounds: 'الخلفيات',
    backgroundStoreTitle: 'متجر الخلفيات',
    apply: 'تطبيق',
    purchase: 'شراء',
    purchased: 'مملوك',
    active: 'نشط',
    notEnoughCoins: 'ليس لديك عملات كافية لشراء هذه الخلفية.',
    notEnoughGems: 'ليس لديك جواهر كافية لشراء هذه الخلفية.',
    purchaseConfirm: 'هل تريد شراء هذه الخلفية مقابل {price} عملة؟',
    defaultBackground: 'افتراضي',
    bg_deep_ocean: 'محيط عميق',
    bg_sunset_glow: 'توهج الغروب',
    bg_purple_mist: 'ضباب أرجواني',
    bg_circuit_board: 'لوحة دوائر كهربائية',
    bg_snowy_mountains: 'جبال ثلجية',
    bg_fire_volcano: 'نار وبراكين',
    noConversations: 'لا توجد محادثات محفوظة بعد.',
    noSearchResults: 'لا توجد نتائج لـ "{searchTerm}"',
    backgroundPurchased: 'تم شراء الخلفية بنجاح!',
    backgroundApplied: 'تم تطبيق الخلفية!',
    gemStoreTitle: 'متجر الجواهر',
    redeemCode: 'كود الشحن',
    codePlaceholder: 'أدخل الكود الخاص بك',
    gemAmount: 'عدد الجواهر',
    amountPlaceholder: 'الكمية (1 - 90,000)',
    redeem: 'شحن',
    invalidCode: 'الكود غير صالح.',
    invalidAmount: 'يجب أن تكون الكمية بين 1 و 90,000.',
    gemsRedeemed: 'تمت إضافة {amount} جوهرة إلى حسابك!',
    coinStoreTitle: 'متجر النقود',
    coinAmount: 'عدد النقود',
    coinsRedeemed: 'تمت إضافة {amount} قطعة نقدية إلى حسابك!',
    inbox: 'بريد الأشعارات',
    comingSoon: 'قريباً!',
    notifications: 'الإشعارات',
    noNotifications: 'صندوق الوارد الخاص بك فارغ.',
    clearAll: 'مسح الكل',
    clearAllConfirm: 'هل أنت متأكد أنك تريد مسح جميع الإشعارات؟',
    rewardClaimedNotification: 'لقد طالبت بمكافأتك اليومية البالغة 150 قطعة نقدية!',
    generateImage: 'توليد صورة',
    imageGeneratorTitle: 'مولد الصور بالذكاء الاصطناعي',
    promptPlaceholder: 'صف الصورة التي تريد إنشاءها...',
    generate: 'إنشاء',
    aspectRatio: 'نسبة العرض إلى الارتفاع',
    square: 'مربع (1:1)',
    portrait: 'طولي (9:16)',
    landscape: 'عريضة (16:9)',
    numberOfImages: 'عدد الصور',
    downloadImage: 'تحميل الصورة',
    generatingImages: 'جاري إنشاء الصور...',
    generatingImagesMessage1: 'تسخين فرشاة الرسم للذكاء الاصطناعي...',
    generatingImagesMessage2: 'خلط الألوان الرقمية...',
    generatingImagesMessage3: 'وضع اللمسات النهائية...',
    textToSpeech: 'نص إلى كلام',
    textToSpeechGeneratorTitle: 'مولد النص إلى كلام',
    textPlaceholder: 'أدخل النص لتحويله إلى كلام...',
    voice: 'الصوت',
    rate: 'السرعة',
    pitch: 'طبقة الصوت',
    generateSpeech: 'تشغيل',
    stopSpeech: 'إيقاف',
    selectVoice: 'اختر صوتاً',
    imageStyler: 'محرر الصور',
    imageStylerTitle: 'محرر الصور بالذكاء الاصطناعي',
    uploadImagePrompt: 'ارفع صورة للبدء',
    selectStyle: 'اختر نمطًا',
    style_anime: 'أنمي',
    style_cartoon_3d: 'كرتون ثلاثي الأبعاد',
    style_cartoon_2d: 'كرتون ثنائي الأبعاد',
    style_realistic: 'واقعي',
    stylize: 'تطبيق النمط',
    stylizingImage: 'جاري تطبيق النمط...',
    stylizingImageMessage1: 'تحليل ميزات صورتك...',
    stylizingImageMessage2: 'تطبيق النمط الفني...',
    stylizingImageMessage3: 'تصيير التحفة الفنية...',
    original: 'الأصل',
    styled: 'بعد التعديل',
    downloadStyledImage: 'تحميل الصورة المعدلة',
    textToVideo: 'نص إلى فيديو',
    textToVideoGeneratorTitle: 'مولد الفيديو بالذكاء الاصطناعي',
    generateVideo: 'إنشاء فيديو',
    generatingVideo: 'جاري إنشاء الفيديو...',
    generatingVideoMessage1: 'قد يستغرق هذا بضع دقائق. يرجى التحلي بالصبر.',
    generatingVideoMessage2: 'تصيير الإطارات...',
    generatingVideoMessage3: 'تركيب المشاهد...',
    downloadVideo: 'تحميل الفيديو',
    videoPromptPlaceholder: 'صف الفيديو الذي تريد إنشاءه...',
    uploadOptionalImage: 'تحميل صورة (اختياري)',
    changeImage: 'تغيير الصورة',
    videoSoundUpdateNotification: 'سيكون الصوت لمقاطع الفيديو متاحًا قريبًا، لا تقلق. يمكنك إضافة الصوت إلى مقاطع الفيديو الخاصة بك باستخدام تطبيق مثل CapCut. في الإصدارات المستقبلية من STENPAN، سيكون إنشاء مقاطع الفيديو مع الصوت متاحًا.',
    appGenerator: 'مولد التطبيقات',
    appGeneratorTitle: 'مولد التطبيقات والمواقع بالذكاء الاصطناعي',
    appGeneratorDescription: 'صف التطبيق أو الموقع الذي تريد إنشاءه بالتفصيل.',
    appGeneratorPlaceholder: 'مثال: تطبيق قائمة مهام بسيط مع حقل إدخال نصي، زر إضافة، وقائمة بالمهام التي يمكن شطبها...',
    generateApp: 'إنشاء التطبيق',
    generatingApp: 'جاري بناء تطبيقك...',
    generatingAppMessage1: 'صياغة مخطط HTML...',
    generatingAppMessage2: 'التصميم باستخدام CSS حديث...',
    generatingAppMessage3: 'إضافة التفاعلية باستخدام JavaScript...',
    preview: 'معاينة',
    html: 'HTML',
    css: 'CSS',
    js: 'JavaScript',
    downloadCode: 'تحميل كـ HTML',
    copyCode: 'نسخ الكود',
    copied: 'تم النسخ!',
    appGeneratorExperimental: 'هذه ميزة تجريبية. قد لا يكون الكود الذي تم إنشاؤه مثاليًا دائمًا.',
    zipToApk: 'محول ZIP إلى APK',
    zipToApkTitle: 'حول تطبيق الويب الخاص بك إلى APK',
    zipToApkDescription: 'تستخدم هذه الميزة PWA Builder من Microsoft لتغليف تطبيقات الويب الخاصة بك في تطبيقات Android قابلة للتثبيت. سيتم توجيهك إلى موقعهم لإكمال العملية.',
    goToPwaBuilder: 'اذهب إلى PWA Builder',
    backToEditor: 'العودة إلى المحرر',
    bg_gentle_dawn: 'فجر لطيف',
    bg_lush_forest: 'غابة خضراء',
    bg_cosmic_dream: 'حلم كوني',
    bg_quiet_library: 'مكتبة هادئة',
    bg_sand_dunes: 'كثبان رملية',
    avatar: 'الصورة الرمزية',
    avatarGeneratorTitle: 'مولد الصور الرمزية بالذكاء الاصطناعي',
    avatarPromptPlaceholder: 'مثال: ساحر حكيم بلحية بيضاء طويلة...',
    setAvatar: 'تعيين كصورة رمزية',
    generatingAvatar: 'جاري إنشاء صورتك الرمزية...',
    avatarSet: 'تم تعيين الصورة الرمزية بنجاح!',
    smartReplies: 'الردود الذكية',
    vault: 'الخزنة',
    vaultTitle: 'خزنتي',
    noItemsPurchased: 'لم تقم بشراء أي عناصر بعد. قم بزيارة المتجر لفتح المزيد!',
    soundscapes: 'المؤثرات الصوتية',
    volume: 'مستوى الصوت',
    ss_rain: 'مطر لطيف',
    ss_forest: 'أجواء الغابة',
    ss_cafe: 'مقهى مزدحم',
    ss_ocean: 'أمواج المحيط',

    // 5 New Features
    voiceInput: 'الإدخال الصوتي',
    listening: 'يستمع...',
    exportChat: 'تصدير المحادثة',
    chatExported: 'تم تصدير المحادثة بنجاح!',
    aiPersonality: 'شخصية الذكاء الاصطناعي',
    personalityDefault: 'مساعد مفيد',
    personalityCreative: 'شاعر مبدع',
    personalitySarcastic: 'صديق ساخر',
    confirmPersonalityChange: 'تغيير الشخصية سيبدأ محادثة جديدة. هل أنت متأكد أنك تريد المتابعة؟',
    editMessage: 'تعديل الرسالة',
    codeBlock: 'كود',
  },
};

export const SOUNDSCAPES: Soundscape[] = [
  { id: 'ss_rain', name: 'ss_rain', icon: '🌧️' },
  { id: 'ss_forest', name: 'ss_forest', icon: '🌲' },
  { id: 'ss_cafe', name: 'ss_cafe', icon: '☕' },
  { id: 'ss_ocean', name: 'ss_ocean', icon: '🌊' },
];

export const SOUNDSCAPE_URLS: Record<string, string> = {
  ss_rain: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-looping-1251.mp3',
  ss_forest: 'https://assets.mixkit.co/sfx/preview/mixkit-jungle-atmosphere-in-the-morning-2384.mp3',
  ss_cafe: 'https://assets.mixkit.co/sfx/preview/mixkit-coffee-shop-ambience-705.mp3',
  ss_ocean: 'https://assets.mixkit.co/sfx/preview/mixkit-on-the-beach-213.mp3',
};

export const BACKGROUNDS: Background[] = [
    { id: 'default', name: 'Default', thumbnail: 'linear-gradient(180deg, #1e1f20, #131314)', style: '', price: 0 },
    { id: 'deep_ocean', name: 'Deep Ocean', thumbnail: 'linear-gradient(to top, #09203f 0%, #537895 100%)', style: 'linear-gradient(to top, #09203f 0%, #537895 100%)', price: 1000 },
    { id: 'sunset_glow', name: 'Sunset Glow', thumbnail: 'linear-gradient(to right, #ff7e5f, #feb47b)', style: 'linear-gradient(to right, #ff7e5f, #feb47b)', price: 1000 },
    { id: 'purple_mist', name: 'Purple Mist', thumbnail: 'linear-gradient(to right, #8e2de2, #4a00e0)', style: 'linear-gradient(to right, #8e2de2, #4a00e0)', price: 1000 },
    { id: 'circuit_board', name: 'Circuit Board', thumbnail: 'url(https://www.transparenttextures.com/patterns/integrated-circuit.png), linear-gradient(to bottom, #101010, #3c3c3c)', style: 'url(https://www.transparenttextures.com/patterns/integrated-circuit.png), linear-gradient(to bottom, #101010, #3c3c3c)', price: 2500 },
    { id: 'snowy_mountains', name: 'Snowy Mountains', thumbnail: 'url(https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2000&q=80)', price: 2500 },
    { id: 'fire_volcano', name: 'Fire & Volcanoes', thumbnail: 'url(https://images.unsplash.com/photo-1594411995841-7848b858e658?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1594411995841-7848b858e658?auto=format&fit=crop&w=2000&q=80)', price: 2500 },
    { id: 'gentle_dawn', name: 'Gentle Dawn', thumbnail: 'linear-gradient(120deg, #f6d365 0%, #fda085 100%)', style: 'linear-gradient(120deg, #f6d365 0%, #fda085 100%)', price: 1000 },
    { id: 'lush_forest', name: 'Lush Forest', thumbnail: 'url(https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=2000&q=80)', price: 2500 },
    { id: 'cosmic_dream', name: 'Cosmic Dream', thumbnail: 'url(https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=2000&q=80)', price: 50, gemPrice: 1 },
    { id: 'quiet_library', name: 'Quiet Library', thumbnail: 'url(https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=2000&q=80)', price: 50, gemPrice: 1 },
    { id: 'sand_dunes', name: 'Sand Dunes', thumbnail: 'url(https://images.unsplash.com/photo-1487621822594-058f5de05553?w=400&q=80)', style: 'url(https://images.unsplash.com/photo-1487621822594-058f5de05553?auto=format&fit=crop&w=2000&q=80)', price: 50, gemPrice: 1 },
];

export const AI_PERSONALITIES: Record<AIPersonality, string> = {
    default: 'You are STENPAN, a helpful and friendly AI assistant created by ARTEYA AI. Answer concisely and accurately.',
    creative: 'You are a creative poet and artist. Your answers should be imaginative, evocative, and expressed in a lyrical or artistic manner.',
    sarcastic: 'You are a sarcastic, witty friend with a dry sense of humor. Your answers should be clever, slightly cynical, but ultimately helpful in a roundabout way.',
};

export const PROMPT_TEMPLATES: Record<Language, {
  name: string;
  prompts: { title: string; text: string }[];
}[]> = {
  en: [
    {
      name: 'Creative Writing',
      prompts: [
        { title: 'Story Starter', text: 'Write the beginning of a story about a mysterious old clock that can stop time.' },
        { title: 'Poem Generator', text: 'Write a short poem about the sound of rain on a windowpane.' },
        { title: 'Character Idea', text: 'Describe a character who is a retired space pirate running a flower shop.' },
      ],
    },
    {
      name: 'Productivity',
      prompts: [
        { title: 'Email Writer', text: 'Write a professional email to my team about the upcoming project deadline.' },
        { title: 'Summarize Text', text: 'Summarize the following text in three key points: [paste text here]' },
        { title: 'Meeting Agenda', text: 'Create a meeting agenda for a one-hour brainstorming session about new marketing strategies.' },
      ],
    },
     {
      name: 'Learning',
      prompts: [
        { title: 'Explain Concept', text: 'Explain the concept of photosynthesis in simple terms, like I\'m five years old.' },
        { title: 'Historical Facts', text: 'Tell me three interesting facts about ancient Egypt.' },
        { title: 'Language Practice', text: 'Translate "Hello, how are you?" into Spanish and tell me how to pronounce it.' },
      ],
    },
  ],
  ar: [
    {
      name: 'الكتابة الإبداعية',
      prompts: [
        { title: 'بداية قصة', text: 'اكتب بداية قصة عن ساعة قديمة غامضة يمكنها إيقاف الزمن.' },
        { title: 'مولد قصائد', text: 'اكتب قصيدة قصيرة عن صوت المطر على زجاج النافذة.' },
        { title: 'فكرة شخصية', text: 'صف شخصية قرصان فضاء متقاعد يدير متجرًا لبيع الزهور.' },
      ],
    },
    {
      name: 'الإنتاجية',
      prompts: [
        { title: 'كاتب بريد إلكتروني', text: 'اكتب بريدًا إلكترونيًا احترافيًا لفريقي حول الموعد النهائي للمشروع القادم.' },
        { title: 'تلخيص نص', text: 'لخص النص التالي في ثلاث نقاط رئيسية: [الصق النص هنا]' },
        { title: 'جدول أعمال اجتماع', text: 'أنشئ جدول أعمال اجتماع لجلسة عصف ذهني مدتها ساعة واحدة حول استراتيجيات التسويق الجديدة.' },
      ],
    },
    {
      name: 'التعلم',
      prompts: [
        { title: 'شرح مفهوم', text: 'اشرح مفهوم التمثيل الضوئي بعبارات بسيطة، كما لو كنت في الخامسة من عمري.' },
        { title: 'حقائق تاريخية', text: 'أخبرني بثلاث حقائق مثيرة للاهتمام عن مصر القديمة.' },
        { title: 'ممارسة لغوية', text: 'ترجم "مرحباً، كيف حالك؟" إلى الإسبانية وأخبرني كيف أنطقها.' },
      ],
    },
  ],
};
