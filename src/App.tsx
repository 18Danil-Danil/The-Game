import { useEffect, useMemo, useRef, useState } from 'react'

type Gender = 'Мужской' | 'Женский'
type Stats = { health: number; mood: number; energy: number; intelligence: number; creativity: number; sport: number; social: number }
type Skills = { learning: number; fitness: number; creativity: number; communication: number }
type EventChoice = { label: string; log: string; skill?: keyof Skills; trait?: string; interest?: string; health?: number; mood?: number; energy?: number; intelligence?: number; creativity?: number; sport?: number; social?: number }
type Career = { field: string; role: string; salary: number; level: number } | null
type Choice = EventChoice & { money?: number; career?: Career; education?: string; relationship?: string; item?: string }
type Person = { name: string; gender: Gender; age: number; country: string; city: string; money: number; stats: Stats; skills: Skills; traits: string[]; interests: string[]; log: string[]; eventIndex: number; career?: Career; education?: string; relationship?: string; partner?: string; inventory?: string[]; home?: string; customEvent?: { title: string; text: string; choices: Choice[] } | null; reputation?: number; daysWorked?: number }

const places = [
  { country: 'Нидерланды', cities: ['Амстердам', 'Роттердам', 'Утрехт'] },
  { country: 'Германия', cities: ['Берлин', 'Гамбург', 'Мюнхен'] },
  { country: 'Франция', cities: ['Париж', 'Лион', 'Марсель'] },
  { country: 'Япония', cities: ['Токио', 'Осака', 'Киото'] },
  { country: 'Канада', cities: ['Торонто', 'Ванкувер', 'Монреаль'] },
  { country: 'Бразилия', cities: ['Сан-Паулу', 'Рио-де-Жанейро', 'Бразилиа'] },
  { country: 'Россия', cities: ['Москва', 'Санкт-Петербург', 'Казань'] },
  { country: 'Испания', cities: ['Мадрид', 'Барселона', 'Валенсия'] },
  { country: 'США', cities: ['Нью-Йорк', 'Лос-Анджелес', 'Чикаго'] },
  { country: 'Австралия', cities: ['Сидней', 'Мельбурн', 'Брисбен'] },
  { country: 'Италия', cities: ['Рим', 'Милан', 'Неаполь'] },
  { country: 'Швеция', cities: ['Стокгольм', 'Гётеборг', 'Мальмё'] },
]
const initialStats: Stats = { health: 92, mood: 82, energy: 90, intelligence: 5, creativity: 5, sport: 5, social: 5 }
const initialSkills: Skills = { learning: 0, fitness: 0, creativity: 0, communication: 0 }
const jobs = [{field:'Бизнес',role:'Стажёр',salary:650,skill:'learning' as keyof Skills,need:8},{field:'IT',role:'Младший разработчик',salary:1100,skill:'learning' as keyof Skills,need:18},{field:'Творчество',role:'Помощник дизайнера',salary:850,skill:'creativity' as keyof Skills,need:12},{field:'Спорт',role:'Помощник тренера',salary:700,skill:'fitness' as keyof Skills,need:12},{field:'Сфера услуг',role:'Сотрудник кафе',salary:600,skill:'communication' as keyof Skills,need:0},{field:'Медиа',role:'Автор контента',salary:750,skill:'creativity' as keyof Skills,need:10}]
const shops = [{name:'Подержанный велосипед',price:180},{name:'Ноутбук',price:750},{name:'Гитара',price:220},{name:'Спортивный инвентарь',price:140},{name:'Смартфон',price:420}]
const events: { age: number; title: string; text: string; choices: EventChoice[] }[] = [
  { age: 0, title: 'Первые дни жизни', text: 'Ты только появился на свет. Мир пока состоит из голосов, света и заботы близких.', choices: [{ label: 'Спокойно отдыхать', mood: 4, health: 2, trait: 'Спокойный характер', log: 'Первые дни прошли спокойно. Забота и стабильность стали важной частью твоего детства.' }, { label: 'Активно изучать мир', mood: 2, intelligence: 1, skill: 'learning', trait: 'Любознательность', interest: 'Исследование мира', log: 'Ты проявлял любопытство с первых дней.' }] },
  { age: 3, title: 'Любимая игрушка', text: 'У тебя появилась любимая игрушка. С ней можно придумывать целые истории.', choices: [{ label: 'Придумывать истории', creativity: 3, mood: 3, skill: 'creativity', trait: 'Богатое воображение', interest: 'Творчество', log: 'Фантазия стала твоей сильной стороной.' }, { label: 'Играть вместе с другими', social: 3, mood: 2, skill: 'communication', trait: 'Командный игрок', interest: 'Общение', log: 'Ты учишься общаться и делиться.' }] },
  { age: 6, title: 'Первый школьный день', text: 'Впереди новый этап: школа, одноклассники и первые самостоятельные открытия.', choices: [{ label: 'Подружиться с классом', social: 4, mood: 2, skill: 'communication', trait: 'Легко находишь общий язык', interest: 'Общение', log: 'В школе у тебя появились первые друзья.' }, { label: 'Уделить внимание учёбе', intelligence: 4, mood: -1, skill: 'learning', trait: 'Усидчивость', interest: 'Учёба', log: 'Ты быстро втянулся в учёбу.' }] },
  { age: 10, title: 'Новое увлечение', text: 'Можно попробовать себя в чём-то новом. Что тебе ближе?', choices: [{ label: 'Записаться в спортивную секцию', sport: 4, health: 2, skill: 'fitness', trait: 'Дисциплина', interest: 'Спорт', log: 'Спорт стал частью твоей жизни.' }, { label: 'Начать рисовать и мастерить', creativity: 4, mood: 2, skill: 'creativity', trait: 'Творческий подход', interest: 'Творчество', log: 'Ты нашёл творческое увлечение.' }] },
  { age: 14, title: 'Время выбора', text: 'Ты взрослеешь и начинаешь лучше понимать свои интересы.', choices: [{ label: 'Больше учиться', intelligence: 4, skill: 'learning', trait: 'Целеустремлённость', interest: 'Учёба', log: 'Ты решил серьёзнее заняться знаниями.' }, { label: 'Расширять круг общения', social: 4, mood: 2, skill: 'communication', trait: 'Общительность', interest: 'Общение', log: 'Твой круг общения заметно расширился.' }, { label: 'Развивать талант', creativity: 3, sport: 2, skill: 'creativity', trait: 'Развитый талант', interest: 'Творчество', log: 'Ты начал целенаправленно развивать свои способности.' }] },
]
const clamp = (n: number) => Math.max(0, Math.min(100, n))
const randomPlace = () => { const p = places[Math.floor(Math.random() * places.length)]; return { country: p.country, city: p.cities[Math.floor(Math.random() * p.cities.length)] } }

export default function App() {
  const [person, setPerson] = useState<Person | null>(() => {
    try { const saved = localStorage.getItem('the-game-save'); return saved ? JSON.parse(saved) as Person : null } catch { return null }
  })
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender>('Мужской')
  const [notice, setNotice] = useState('')
  const eventLock = useRef(false)
  useEffect(() => { eventLock.current = false }, [person?.eventIndex, person?.customEvent?.title])

  useEffect(() => { if (person) localStorage.setItem('the-game-save', JSON.stringify(person)) }, [person])

  const nextEvent = useMemo(() => person ? (person.customEvent ?? events.find((e, index) => e.age === person.age && index >= person.eventIndex)) : undefined, [person])
  const updateStat = (key: keyof Stats, amount: number) => setPerson(p => p ? ({ ...p, stats: { ...p.stats, [key]: clamp(p.stats[key] + amount) } }) : p)

  function beginLife() {
    const place = randomPlace()
    setPerson({ name: name.trim() || 'Алекс', gender, age: 0, ...place, money: 0, stats: { ...initialStats }, skills: { ...initialSkills }, traits: [], interests: [], log: ['Ты родился. Началась твоя история.'], eventIndex: 0 })
    setNotice('')
  }
  function chooseEvent(choice: Choice) {
    if (!person || eventLock.current) return
    eventLock.current = true
    const stats = { ...person.stats }
    ;(['health','mood','energy','intelligence','creativity','sport','social'] as (keyof Stats)[]).forEach(k => { if (typeof choice[k] === 'number') stats[k] = clamp(stats[k] + Number(choice[k])) })
    const skills = { ...(person.skills ?? initialSkills) }
    const money = Math.max(0, person.money + (choice.money ?? 0))
    const career = choice.career ?? person.career
    const education = choice.education ?? person.education
    const relationship = choice.relationship ?? person.relationship
    const partner = choice.relationship ?? person.partner
    const inventory = choice.item ? [...(person.inventory ?? []), choice.item] : (person.inventory ?? [])
    if (choice.skill) skills[choice.skill] = clamp(skills[choice.skill] + 8)
    const traits = [...new Set([...(person.traits ?? []), ...(choice.trait ? [choice.trait] : [])])]
    const interests = [...new Set([...(person.interests ?? []), ...(choice.interest ? [choice.interest] : [])])]
    setPerson({ ...person, money, career, education, relationship, partner, inventory, stats, skills, traits, interests, log: [String(choice.log), ...person.log].slice(0, 30), eventIndex: person.eventIndex + (person.customEvent ? 0 : 1), customEvent: person.customEvent ? null : person.customEvent })
    setNotice('Решение принято. Оно повлияло на развитие персонажа.')
  }
  function action(kind: string) {
    if (!person) return
    const p = { ...person, stats: { ...person.stats }, skills: { ...(person.skills ?? initialSkills) }, traits: person.traits ?? [], interests: person.interests ?? [], log: [...person.log] }
    if (kind === 'Играть') { p.stats.mood = clamp(p.stats.mood + 7); p.stats.energy = clamp(p.stats.energy - 5); p.stats.creativity = clamp(p.stats.creativity + 1); p.skills.creativity = clamp(p.skills.creativity + 2) }
    if (kind === 'Учиться') { p.stats.intelligence = clamp(p.stats.intelligence + 2); p.stats.energy = clamp(p.stats.energy - 8); p.stats.mood = clamp(p.stats.mood - 2); p.skills.learning = clamp(p.skills.learning + 3) }
    if (kind === 'Спорт') { p.stats.sport = clamp(p.stats.sport + 2); p.stats.health = clamp(p.stats.health + 2); p.stats.energy = clamp(p.stats.energy - 12); p.skills.fitness = clamp(p.skills.fitness + 3) }
    if (kind === 'Общаться') { p.stats.social = clamp(p.stats.social + 2); p.stats.mood = clamp(p.stats.mood + 4); p.stats.energy = clamp(p.stats.energy - 4); p.skills.communication = clamp(p.skills.communication + 3) }
    if (kind === 'Отдыхать') { p.stats.energy = clamp(p.stats.energy + 15); p.stats.health = clamp(p.stats.health + 1) }
    if (kind === 'Работать' && p.career && (p.daysWorked ?? 0) < 12) { p.money += p.career.salary; p.stats.energy = clamp(p.stats.energy - 16); p.stats.mood = clamp(p.stats.mood - 2); p.reputation = (p.reputation ?? 0) + 2; p.daysWorked = (p.daysWorked ?? 0) + 1 }
    if (kind === 'Работать' && p.career && (p.daysWorked ?? 0) >= 12) { setNotice('На этот год лимит рабочих месяцев исчерпан.'); return }
    if (kind === 'Подработка') { p.money += 90; p.stats.energy = clamp(p.stats.energy - 10); p.skills.communication = clamp(p.skills.communication + 1) }
    if (kind === 'Знакомиться') { p.stats.social = clamp(p.stats.social + 3); p.stats.mood = clamp(p.stats.mood + 2); p.skills.communication = clamp(p.skills.communication + 2) }
    if (kind === 'Учиться') p.education = p.education ?? 'Школьное образование'
    p.log = [`Ты выбрал действие: ${kind.toLowerCase()}. Навыки и самочувствие изменились.`, ...p.log].slice(0, 20)
    setPerson(p); setNotice(`Действие «${kind}» выполнено.`)
  }
  function growUp() {
    if (!person) return
    const age = person.age + 1
    const grown: Person = { ...person, skills: person.skills ?? { ...initialSkills }, traits: person.traits ?? [], interests: person.interests ?? [], age, stats: { ...person.stats, energy: clamp(person.stats.energy + 8), mood: clamp(person.stats.mood + 1) }, log: [`Тебе исполнилось ${age} ${age === 1 ? 'год' : age < 5 ? 'года' : 'лет'}.`, ...person.log].slice(0, 30) }
    if (age >= 15) {
      grown.money = Math.max(0, grown.money - (age >= 18 ? 120 : 25))
      grown.daysWorked = 0
      grown.stats.energy = clamp(grown.stats.energy + 5)
      const pool = age < 18 ? [
        {title:'Выбор после школы',text:'Учёба даётся по-разному. Какой следующий шаг?',choices:[{label:'Поступить в колледж',education:'Колледж',skill:'learning' as keyof Skills,log:'Ты поступил в колледж. Новые знания расширят выбор профессий.'},{label:'Искать первую подработку',money:120,log:'Ты нашёл небольшую подработку и получил первые собственные деньги.'},{label:'Развивать своё увлечение',interest:'Самостоятельный проект',skill:'creativity' as keyof Skills,log:'Ты решил развивать личный проект.'}]},
        {title:'Школьный проект',text:'Учитель предлагает выбрать направление для большого проекта.',choices:[{label:'Технический проект',skill:'learning' as keyof Skills,intelligence:3,log:'Технический проект укрепил аналитические навыки.'},{label:'Творческая работа',skill:'creativity' as keyof Skills,creativity:3,log:'Творческая работа получила хорошие отзывы.'},{label:'Организовать команду',skill:'communication' as keyof Skills,social:3,log:'Ты попробовал себя в роли организатора.'}]}
      ] : [
        {title:'Новый этап жизни',text:'Появилась возможность изменить привычный уклад. Что для тебя сейчас важнее?',choices:[{label:'Сосредоточиться на карьере',skill:'learning' as keyof Skills,mood:-2,log:'Ты решил вложить силы в карьерное развитие.'},{label:'Расширить круг общения',skill:'communication' as keyof Skills,social:3,log:'Ты стал чаще знакомиться с новыми людьми.'},{label:'Начать собственное дело',money:-250,interest:'Предпринимательство',skill:'creativity' as keyof Skills,log:'Ты вложил деньги в небольшой личный проект.'}]},
        {title:'Случайная возможность',text:'Знакомый предлагает интересный вариант подработки или проекта.',choices:[{label:'Взяться за дополнительную работу',money:220,energy:-8,log:'Дополнительная работа принесла доход, но отняла силы.'},{label:'Отказаться и отдохнуть',health:2,mood:3,log:'Ты решил не перегружать себя.'},{label:'Использовать шанс для знакомств',social:3,skill:'communication' as keyof Skills,log:'Новые контакты могут пригодиться в будущем.'}]},
        {title:'Личные отношения',text:'Ты чувствуешь, что готов уделить больше внимания личной жизни.',choices:[{label:'Начать искать отношения',relationship:'В отношениях',social:4,mood:4,log:'В твоей жизни появились романтические отношения.'},{label:'Сосредоточиться на себе',skill:'learning' as keyof Skills,log:'Ты решил пока сосредоточиться на собственных целях.'},{label:'Провести время с друзьями',social:3,mood:3,log:'Встреча с друзьями подняла настроение.'}]}
      ]
      const picked = pool[Math.floor(Math.random()*pool.length)]
      grown.customEvent = {title:picked.title,text:picked.text,choices:picked.choices}
    }
    setPerson(grown)
    setNotice('')
  }
  function reset() { if (confirm('Начать новую жизнь? Текущий прогресс будет удалён.')) { localStorage.removeItem('the-game-save'); setPerson(null); setNotice('') } }

  if (!person) return (
    <main className="landing">
      <div className="landing-glow glow-one" /><div className="landing-glow glow-two" />
      <header className="topbar"><div className="brand-mark">G</div><span>THE GAME</span><span className="version">EARLY ACCESS · 0.1.2</span></header>
      <section className="welcome">
        <div className="eyebrow"><span className="pulse" /> СИМУЛЯТОР ЖИЗНИ</div>
        <h1>Целая жизнь.<br /><span>Твоя история.</span></h1>
        <p className="intro">Родись в любой точке мира, принимай решения, открывай способности и строй собственный путь. Каждый выбор — часть твоей истории.</p>
        <div className="feature-row"><div><b>01</b><span>Начни с нуля</span></div><div><b>02</b><span>Выбирай свой путь</span></div><div><b>03</b><span>Оставь наследие</span></div></div>
        <div className="create-card">
          <div className="card-heading"><div><span className="section-kicker">НОВАЯ ИСТОРИЯ</span><h2>Создать персонажа</h2></div><span className="step-count">01 / 01</span></div>
          <label className="field-label" htmlFor="hero-name">ИМЯ ПЕРСОНАЖА</label>
          <input id="hero-name" value={name} onChange={e => setName(e.target.value)} placeholder="Как тебя будут звать?" maxLength={24} />
          <label className="field-label">ПОЛ</label>
          <div className="gender-options"><button className={gender === 'Мужской' ? 'gender selected' : 'gender'} onClick={() => setGender('Мужской')}><span>♂</span> Мужской</button><button className={gender === 'Женский' ? 'gender selected' : 'gender'} onClick={() => setGender('Женский')}><span>♀</span> Женский</button></div>
          <button className="primary-button" onClick={beginLife}>Начать жизнь <span>→</span></button>
          <p className="privacy-note">Место рождения будет выбрано случайным образом · Прогресс сохраняется автоматически</p>
        </div>
      </section>
      <footer className="landing-footer"><span>THE GAME © 2026</span><span>ОДНА ЖИЗНЬ — БЕСКОНЕЧНО ВОЗМОЖНОСТЕЙ</span></footer>
    </main>
  )

  const statRows: { key: keyof Stats; label: string; icon: string }[] = [
    { key:'health', label:'Здоровье', icon:'♡' }, { key:'mood', label:'Настроение', icon:'☼' }, { key:'energy', label:'Энергия', icon:'ϟ' },
    { key:'intelligence', label:'Интеллект', icon:'◇' }, { key:'creativity', label:'Творчество', icon:'✳' }, { key:'sport', label:'Спорт', icon:'↗' }, { key:'social', label:'Общение', icon:'◎' },
  ]
  return (
    <main className="game-shell">
      <header className="game-topbar"><div className="brand"><div className="brand-mark">G</div><span>THE GAME</span></div><div className="save-status"><span className="save-dot" /> СОХРАНЕНИЕ ВКЛЮЧЕНО</div><button className="text-button" onClick={reset}>Новая жизнь ↗</button></header>
      <div className="game-content">
        <div className="page-intro"><div><div className="eyebrow">ТВОЯ ИСТОРИЯ · {person.country.toUpperCase()}</div><h1>Жизнь <span>продолжается.</span></h1><p>Каждый день открывает новые возможности.</p></div><div className="age-card"><span>ТВОЙ ВОЗРАСТ</span><strong>{person.age}</strong><small>{person.age === 1 ? 'ГОД' : person.age < 5 ? 'ГОДА' : 'ЛЕТ'}</small></div></div>
        <section className="profile-strip"><div className="avatar">{person.gender === 'Мужской' ? '♂' : '♀'}</div><div className="profile-main"><strong>{person.name}</strong><span>{person.gender} · {person.city}, {person.country}</span></div><div className="money"><span>НАКОПЛЕНИЯ</span><strong>€ {person.money.toLocaleString('ru-RU')}</strong></div><div className="life-stage"><span className="stage-dot" /> {person.age < 3 ? 'МЛАДЕНЕЦ' : person.age < 6 ? 'ДОШКОЛЬНИК' : person.age < 14 ? 'ШКОЛЬНИК' : person.age < 18 ? 'ПОДРОСТОК' : 'ВЗРОСЛАЯ ЖИЗНЬ'}</div></section>
        <div className="dashboard-grid">
          <section className="panel stats-panel"><div className="panel-title"><div><span className="section-kicker">СОСТОЯНИЕ</span><h2>Твои показатели</h2></div><span className="live-tag">LIVE</span></div>
            <div className="stats-list">{statRows.map(s => <div className="stat-row" key={s.key}><span className="stat-icon">{s.icon}</span><span className="stat-name">{s.label}</span><div className="stat-track"><div className="stat-fill" style={{ width: `${person.stats[s.key]}%` }} /></div><strong>{person.stats[s.key]}</strong></div>)}</div>
            <div className="stat-footnote">Показатели меняются в зависимости от твоих решений.</div>
            <div className="skill-summary"><span className="section-kicker">НАКОПЛЕННЫЙ ОПЫТ</span><div className="skill-chips">{[{key:'learning',label:'Учёба'},{key:'fitness',label:'Физическая форма'},{key:'creativity',label:'Творчество'},{key:'communication',label:'Коммуникация'}].map(s => <span key={s.key}>{s.label} <b>{(person.skills ?? initialSkills)[s.key as keyof Skills]}</b></span>)}</div>{(person.traits?.length ?? 0) > 0 && <p className="traits-line">Черты характера: {person.traits.join(' · ')}</p>}</div>
          </section>
          <section className="panel action-panel"><div className="panel-title"><div><span className="section-kicker">ТВОЙ ВЫБОР</span><h2>Чем займёшься?</h2></div></div><p className="panel-description">Выбирай занятие. Оно повлияет на навыки и самочувствие.</p>
            <div className="actions-grid">{(person.age < 6 ? [{name:'Играть',icon:'✳',desc:'Радость и фантазия'},{name:'Общаться',icon:'◎',desc:'Контакт с близкими'},{name:'Отдыхать',icon:'☾',desc:'Восстановить силы'}] : person.age < 15 ? [{name:'Учиться',icon:'◇',desc:'Развивать интеллект'},{name:'Спорт',icon:'↗',desc:'Тренировать тело'},{name:'Играть',icon:'✳',desc:'Отдых и творчество'},{name:'Общаться',icon:'◎',desc:'Находить друзей'},{name:'Отдыхать',icon:'☾',desc:'Восстановить силы'}] : [{name:'Работать',icon:'€',desc:'Заработать зарплату'},{name:'Подработка',icon:'＋',desc:'Быстрый дополнительный доход'},{name:'Учиться',icon:'◇',desc:'Повысить квалификацию'},{name:'Спорт',icon:'↗',desc:'Тренировать тело'},{name:'Знакомиться',icon:'♡',desc:'Новые люди и отношения'},{name:'Отдыхать',icon:'☾',desc:'Восстановить силы'}]).map(a => <button className="action-button" key={a.name} onClick={() => action(a.name)}><span className="action-icon">{a.icon}</span><span><b>{a.name}</b><small>{a.desc}</small></span><span className="action-arrow">↗</span></button>)}</div>
            <button className="year-button" onClick={growUp} disabled={!!person.customEvent}>Перейти к следующему году <span>→</span></button>
            <p className="year-note">Год проходит: начисляется зарплата, списываются базовые расходы и может появиться новое событие.</p>
          </section>
        </div>
        {nextEvent && <section className="event-panel"><div className="event-symbol">✦</div><div className="event-copy"><span className="section-kicker">ВАЖНЫЙ МОМЕНТ · {person.age} ЛЕТ</span><h2>{nextEvent.title}</h2><p>{nextEvent.age === 14 && person.interests?.length ? `Раньше тебя уже заинтересовали: ${person.interests.join(', ').toLowerCase()}. ${nextEvent.text}` : nextEvent.text}</p></div><div className="event-choices">{nextEvent.choices.map((c, i) => <button key={i} onClick={() => chooseEvent(c)}>{c.label} <span>→</span></button>)}</div></section>}
        {notice && <div className="notice"><span>✓</span>{notice}</div>}
        {person.age >= 15 && <section className="panel career-panel"><div className="panel-title"><div><span className="section-kicker">ВЗРОСЛАЯ ЖИЗНЬ</span><h2>Карьера и возможности</h2></div><span className="history-count">{person.career ? 'ЕСТЬ РАБОТА' : 'ПОИСК РАБОТЫ'}</span></div><p className="panel-description">Выбирай направление. Навыки и образование повышают доступность лучших вакансий.</p>{person.education && <p className="career-meta">Образование: <b>{person.education}</b></p>}{person.career ? <div className="career-current"><div><b>{person.career.role}</b><small>{person.career.field} · уровень {person.career.level}</small></div><strong>€ {person.career.salary.toLocaleString('ru-RU')}<small>за рабочий месяц</small></strong></div> : <div className="job-list">{jobs.filter(j => person.age >= 18 || j.salary <= 700).map((job,i) => <button key={i} className="job-card" disabled={(person.skills ?? initialSkills)[job.skill] < job.need || person.age < 16} onClick={() => { const next = {...person,career:{field:job.field,role:job.role,salary:job.salary,level:1},log:[`Ты устроился: ${job.role} (${job.field}).`,...person.log].slice(0,30)}; setPerson(next); setNotice('Получена первая работа!') }}><span><b>{job.role}</b><small>{job.field} · требуется навык {job.need}</small></span><strong>€ {job.salary}<small>/ мес.</small></strong></button>)}</div>}<div className="shop-block"><div className="section-kicker">МАГАЗИН · ЛИЧНЫЕ ВЕЩИ</div><div className="shop-list">{shops.map(item => <button key={item.name} disabled={person.money < item.price || (person.inventory ?? []).includes(item.name)} onClick={() => setPerson({...person,money:person.money-item.price,inventory:[...(person.inventory ?? []),item.name],log:[`Покупка: ${item.name}.`,...person.log].slice(0,30)})}><span>{item.name}</span><b>{(person.inventory ?? []).includes(item.name) ? 'Куплено' : `€ ${item.price}`}</b></button>)}</div>{(person.inventory?.length ?? 0)>0 && <p className="career-meta">Вещи: {person.inventory?.join(' · ')}</p>}</div></section>}
        <section className="panel history-panel"><div className="panel-title"><div><span className="section-kicker">ХРОНИКА</span><h2>Последние события</h2></div><span className="history-count">{person.log.length} ЗАПИСЕЙ</span></div><div className="timeline">{person.log.map((entry, i) => <div className="timeline-item" key={i}><span className="timeline-dot" /><span>{entry}</span></div>)}</div></section>
        <footer className="game-footer"><span>THE GAME · BUILD 0.1.2</span><span>ТВОЯ ИСТОРИЯ ТОЛЬКО НАЧИНАЕТСЯ</span></footer>
      </div>
    </main>
  )
}
