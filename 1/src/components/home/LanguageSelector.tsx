interface LanguageSelectorProps {
  selected: string;
  onSelect: (code: string) => void;
}

const languages = [
  { code: 'english', name: '英语', flag: '🇬🇧', desc: '全球通用语言' },
  { code: 'japanese', name: '日语', flag: '🇯🇵', desc: '动漫爱好者的选择' },
  { code: 'korean', name: '韩语', flag: '🇰🇷', desc: 'K-pop文化必备' },
];

export default function LanguageSelector({ selected, onSelect }: LanguageSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {languages.map((lang, index) => (
        <button
          key={lang.code}
          onClick={() => onSelect(lang.code)}
          className={`glass-card p-6 text-center transition-all duration-300 animate-fade-in ${
            selected === lang.code
              ? 'ring-2 ring-brand-orange/50 bg-brand-orange/5'
              : 'hover:bg-white/5'
          }`}
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="text-5xl mb-3 animate-float">{lang.flag}</div>
          <h3 className="text-lg font-bold text-white mb-1">{lang.name}</h3>
          <p className="text-xs text-brand-muted">{lang.desc}</p>
          {selected === lang.code && (
            <div className="mt-3 inline-flex items-center gap-1 text-xs text-brand-green">
              <span className="w-2 h-2 rounded-full bg-brand-green" />
              当前学习
            </div>
          )}
        </button>
      ))}
    </div>
  );
}