import { getCollection, getNextId, saveDb } from './db.js';

export function seedDatabase(): void {
  const languages = getCollection('languages');
  if (languages.length > 0) return;

  // 插入语种
  const langCollection = getCollection('languages');
  langCollection.push({ id: 1, code: 'english', name: '英语', flag: '🇬🇧' });
  langCollection.push({ id: 2, code: 'japanese', name: '日语', flag: '🇯🇵' });
  langCollection.push({ id: 3, code: 'korean', name: '韩语', flag: '🇰🇷' });

  // 插入徽章
  const badges = getCollection('badges');
  badges.push({ id: 1, name: '初学者', description: '完成第一个单元', icon: 'Star', condition: 'complete_first_unit' });
  badges.push({ id: 2, name: '勤奋学习者', description: '连续打卡7天', icon: 'Flame', condition: 'streak_7' });
  badges.push({ id: 3, name: '坚持不懈', description: '连续打卡30天', icon: 'Trophy', condition: 'streak_30' });
  badges.push({ id: 4, name: '单词达人', description: '掌握100个单词', icon: 'BookOpen', condition: 'words_100' });
  badges.push({ id: 5, name: '语法大师', description: '完成10个语法单元', icon: 'PenTool', condition: 'grammar_10' });
  badges.push({ id: 6, name: '社交达人', description: '发布5个话题', icon: 'MessageCircle', condition: 'topics_5' });
  badges.push({ id: 7, name: '全能选手', description: '听说读写各完成5个单元', icon: 'Award', condition: 'all_skills_5' });
  badges.push({ id: 8, name: '积分猎手', description: '累计获得1000积分', icon: 'Zap', condition: 'points_1000' });

  // 插入课程
  const courses = getCollection('courses');
  const courseData = [
    { id: 1, title: '英语入门基础', description: '从字母和基础发音开始，掌握日常问候用语', language_id: 1, level: 'beginner', sort_order: 1 },
    { id: 2, title: '英语日常会话', description: '学习购物、点餐、问路等日常场景对话', language_id: 1, level: 'beginner', sort_order: 2 },
    { id: 3, title: '英语进阶语法', description: '掌握时态、从句等中级语法知识', language_id: 1, level: 'intermediate', sort_order: 3 },
    { id: 4, title: '英语商务沟通', description: '学习商务邮件、会议、谈判等职场英语', language_id: 1, level: 'intermediate', sort_order: 4 },
    { id: 5, title: '英语高级阅读', description: '阅读原版文章、新闻，提升阅读理解能力', language_id: 1, level: 'advanced', sort_order: 5 },
    { id: 6, title: '日语五十音图', description: '学习平假名和片假名的读写', language_id: 2, level: 'beginner', sort_order: 1 },
    { id: 7, title: '日语基础会话', description: '掌握自我介绍、购物、问路等基础对话', language_id: 2, level: 'beginner', sort_order: 2 },
    { id: 8, title: '日语中级语法', description: '学习日语敬语、条件形、使役形等', language_id: 2, level: 'intermediate', sort_order: 3 },
    { id: 9, title: '日语商务日语', description: '学习职场日语和商务礼仪', language_id: 2, level: 'intermediate', sort_order: 4 },
    { id: 10, title: '日语高级阅读', description: '阅读日文小说、新闻，提升阅读理解能力', language_id: 2, level: 'advanced', sort_order: 5 },
    { id: 11, title: '韩语基础发音', description: '学习韩文字母和基础发音规则', language_id: 3, level: 'beginner', sort_order: 1 },
    { id: 12, title: '韩语日常会话', description: '掌握日常问候、购物、点餐等基础对话', language_id: 3, level: 'beginner', sort_order: 2 },
    { id: 13, title: '韩语中级语法', description: '学习韩语连接词尾、间接引语等', language_id: 3, level: 'intermediate', sort_order: 3 },
    { id: 14, title: '韩语职场韩语', description: '学习职场韩语和商务礼仪', language_id: 3, level: 'intermediate', sort_order: 4 },
    { id: 15, title: '韩语高级阅读', description: '阅读韩文新闻、文学作品，提升阅读理解能力', language_id: 3, level: 'advanced', sort_order: 5 },
  ];
  for (const c of courseData) {
    courses.push(c);
  }

  // 插入单元和练习
  const units = getCollection('units');
  const exercises = getCollection('exercises');
  let unitId = 1;
  let exerciseId = 1;

  function addUnit(courseId: number, title: string, type: string, exs: { type: string; question: string; options: string; answer: string }[]) {
    units.push({ id: unitId, course_id: courseId, title, order: 0, type });
    for (const ex of exs) {
      exercises.push({ id: exerciseId, unit_id: unitId, type: ex.type, question: ex.question, options: ex.options, answer: ex.answer });
      exerciseId++;
    }
    unitId++;
  }

  // 英语入门基础 (course 1)
  addUnit(1, '字母与发音', 'vocabulary', [
    { type: 'flashcard', question: 'Apple', options: '', answer: '苹果' },
    { type: 'flashcard', question: 'Book', options: '', answer: '书' },
    { type: 'choice', question: '"Cat" 的中文意思是？', options: JSON.stringify(['猫', '狗', '鸟', '鱼']), answer: '猫' },
    { type: 'fill', question: 'D__g (填写完整单词，中文意思：狗)', options: '', answer: 'Dog' },
    { type: 'listen', question: 'Hello', options: '', answer: '你好' },
  ]);
  addUnit(1, '问候与介绍', 'speaking', [
    { type: 'speak', question: 'Hello, how are you?', options: '', answer: '你好，你好吗？' },
    { type: 'speak', question: 'My name is John.', options: '', answer: '我叫约翰。' },
    { type: 'fill', question: 'Nice to ____ you. (见面)', options: '', answer: 'meet' },
    { type: 'choice', question: '"Goodbye" 的意思是？', options: JSON.stringify(['你好', '再见', '谢谢', '对不起']), answer: '再见' },
    { type: 'listen', question: 'Good morning', options: '', answer: '早上好' },
  ]);
  addUnit(1, '基础语法：Be动词', 'grammar', [
    { type: 'choice', question: 'I ___ a student.', options: JSON.stringify(['am', 'is', 'are', 'be']), answer: 'am' },
    { type: 'choice', question: 'She ___ a teacher.', options: JSON.stringify(['am', 'is', 'are', 'be']), answer: 'is' },
    { type: 'fill', question: 'They ____ friends.', options: '', answer: 'are' },
    { type: 'choice', question: 'We ___ happy.', options: JSON.stringify(['am', 'is', 'are', 'be']), answer: 'are' },
    { type: 'fill', question: 'He ____ a doctor.', options: '', answer: 'is' },
  ]);
  addUnit(1, '听力入门', 'listening', [
    { type: 'listen', question: 'How are you?', options: '', answer: '你好吗？' },
    { type: 'listen', question: 'What is your name?', options: '', answer: '你叫什么名字？' },
    { type: 'choice', question: '听到的单词是？', options: JSON.stringify(['Hello', 'Help', 'Hill', 'Hell']), answer: 'Hello' },
    { type: 'fill', question: '听到的问候语是：Good _______', options: '', answer: 'morning' },
    { type: 'listen', question: 'Thank you very much.', options: '', answer: '非常感谢。' },
  ]);

  // 日语五十音图 (course 6)
  addUnit(6, 'あ行假名', 'vocabulary', [
    { type: 'flashcard', question: 'あ', options: '', answer: 'a' },
    { type: 'flashcard', question: 'い', options: '', answer: 'i' },
    { type: 'choice', question: '"う" 的罗马音是？', options: JSON.stringify(['a', 'i', 'u', 'e']), answer: 'u' },
    { type: 'fill', question: '"e" 对应的平假名是？', options: '', answer: 'え' },
    { type: 'listen', question: 'おはよう', options: '', answer: '早上好' },
  ]);
  addUnit(6, 'か行假名', 'vocabulary', [
    { type: 'flashcard', question: 'か', options: '', answer: 'ka' },
    { type: 'flashcard', question: 'き', options: '', answer: 'ki' },
    { type: 'choice', question: '"く" 的罗马音是？', options: JSON.stringify(['ka', 'ki', 'ku', 'ke']), answer: 'ku' },
    { type: 'fill', question: '"ko" 对应的平假名是？', options: '', answer: 'こ' },
    { type: 'listen', question: 'こんにちは', options: '', answer: '你好' },
  ]);
  addUnit(6, '基础问候语', 'speaking', [
    { type: 'speak', question: 'こんにちは', options: '', answer: '你好' },
    { type: 'speak', question: 'ありがとう', options: '', answer: '谢谢' },
    { type: 'choice', question: '"すみません" 的意思是？', options: JSON.stringify(['谢谢', '对不起', '你好', '再见']), answer: '对不起' },
    { type: 'fill', question: 'さようなら 的意思是？', options: '', answer: '再见' },
    { type: 'listen', question: 'おやすみなさい', options: '', answer: '晚安' },
  ]);
  addUnit(6, '日语听力入门', 'listening', [
    { type: 'listen', question: 'おはようございます', options: '', answer: '早上好（敬语）' },
    { type: 'listen', question: 'ありがとうございます', options: '', answer: '谢谢（敬语）' },
    { type: 'choice', question: '听到的问候语是？', options: JSON.stringify(['おはよう', 'こんにちは', 'こんばんは', 'さようなら']), answer: 'こんにちは' },
    { type: 'fill', question: '听到的感谢语是：ありがとう _______', options: '', answer: 'ございます' },
    { type: 'listen', question: 'いただきます', options: '', answer: '我开动了' },
  ]);

  // 韩语基础发音 (course 11)
  addUnit(11, '基础辅音', 'vocabulary', [
    { type: 'flashcard', question: 'ㄱ', options: '', answer: 'g/k' },
    { type: 'flashcard', question: 'ㄴ', options: '', answer: 'n' },
    { type: 'choice', question: '"ㄷ" 的发音是？', options: JSON.stringify(['g/k', 'n', 'd/t', 'r/l']), answer: 'd/t' },
    { type: 'fill', question: '"m" 对应的韩文辅音是？', options: '', answer: 'ㅁ' },
    { type: 'listen', question: '안녕', options: '', answer: '你好' },
  ]);
  addUnit(11, '基础元音', 'vocabulary', [
    { type: 'flashcard', question: 'ㅏ', options: '', answer: 'a' },
    { type: 'flashcard', question: 'ㅓ', options: '', answer: 'eo' },
    { type: 'choice', question: '"ㅗ" 的发音是？', options: JSON.stringify(['a', 'eo', 'o', 'u']), answer: 'o' },
    { type: 'fill', question: '"i" 对应的韩文元音是？', options: '', answer: 'ㅣ' },
    { type: 'listen', question: '감사합니다', options: '', answer: '谢谢' },
  ]);
  addUnit(11, '基础问候语', 'speaking', [
    { type: 'speak', question: '안녕하세요', options: '', answer: '你好' },
    { type: 'speak', question: '감사합니다', options: '', answer: '谢谢' },
    { type: 'choice', question: '"죄송합니다" 的意思是？', options: JSON.stringify(['谢谢', '对不起', '你好', '再见']), answer: '对不起' },
    { type: 'fill', question: '안녕히 계세요 的意思是？', options: '', answer: '再见（对留下的人说）' },
    { type: 'listen', question: '사랑해요', options: '', answer: '我爱你' },
  ]);
  addUnit(11, '韩语听力入门', 'listening', [
    { type: 'listen', question: '안녕하세요', options: '', answer: '你好' },
    { type: 'listen', question: '감사합니다', options: '', answer: '谢谢' },
    { type: 'choice', question: '听到的问候语是？', options: JSON.stringify(['안녕하세요', '감사합니다', '죄송합니다', '사랑해요']), answer: '안녕하세요' },
    { type: 'fill', question: '听到的感谢语是：_______', options: '', answer: '감사합니다' },
    { type: 'listen', question: '맛있어요', options: '', answer: '好吃' },
  ]);

  // 其他课程简单单元
  const otherCourses = [2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 15];
  const types = ['vocabulary', 'grammar', 'speaking', 'listening'];
  const titles: Record<string, Record<number, string[]>> = {
    english: { 2: ['购物用语', '餐厅点餐', '问路指路', '交通出行'], 3: ['一般现在时', '现在进行时', '过去时态', '将来时态'], 4: ['商务邮件', '会议英语', '电话沟通', '谈判技巧'], 5: ['新闻报道', '科技文章', '文学作品', '学术论文'] },
    japanese: { 7: ['自我介绍', '购物对话', '餐厅点餐', '问路指路'], 8: ['敬语基础', '条件形', '使役形', '被动形'], 9: ['商务邮件', '会议日语', '电话应对', '商务礼仪'], 10: ['新闻阅读', '小说鉴赏', '商务文书', '学术文章'] },
    korean: { 12: ['日常问候', '购物对话', '餐厅点餐', '问路指路'], 13: ['连接词尾', '间接引语', '使动形', '被动形'], 14: ['商务邮件', '会议韩语', '电话应对', '商务礼仪'], 15: ['新闻阅读', '文学作品', '商务文书', '学术文章'] },
  };
  const langMap: Record<number, string> = { 2: 'english', 3: 'english', 4: 'english', 5: 'english', 7: 'japanese', 8: 'japanese', 9: 'japanese', 10: 'japanese', 12: 'korean', 13: 'korean', 14: 'korean', 15: 'korean' };

  for (const courseId of otherCourses) {
    const lang = langMap[courseId];
    const courseTitles = titles[lang]?.[courseId] || ['基础单元', '进阶单元', '实践单元', '综合单元'];
    for (let i = 0; i < 4; i++) {
      addUnit(courseId, courseTitles[i], types[i], [
        { type: 'choice', question: '练习 1', options: JSON.stringify(['选项A', '选项B', '选项C', '选项D']), answer: '选项A' },
        { type: 'choice', question: '练习 2', options: JSON.stringify(['选项A', '选项B', '选项C', '选项D']), answer: '选项B' },
        { type: 'choice', question: '练习 3', options: JSON.stringify(['选项A', '选项B', '选项C', '选项D']), answer: '选项C' },
        { type: 'fill', question: '请填写正确答案', options: '', answer: '正确答案' },
        { type: 'choice', question: '练习 5', options: JSON.stringify(['选项A', '选项B', '选项C', '选项D']), answer: '选项A' },
      ]);
    }
  }

  saveDb();
  console.log('Seed data inserted successfully');
}