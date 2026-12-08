import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Float, Sparkles, Environment } from '@react-three/drei'
import { ArrowLeft, Volume2, Star, Trophy, Flame, Play, RotateCcw, CheckCircle2, XCircle, Lock, BookOpen, Gamepad2, Settings2 } from 'lucide-react'

type GameId = 'match' | 'memory' | 'listen'
type Game = { id: GameId; title: string; subtitle: string; icon: string; color: string; tag: string }

const games: Game[] = [
  { id: 'match', title: 'Word Match', subtitle: 'Párosítsd a szavakat!', icon: '🧩', color: 'coral', tag: 'SZÓKINCS' },
  { id: 'memory', title: 'Memory', subtitle: 'Találd meg a párokat!', icon: '🃏', color: 'violet', tag: 'MEMÓRIA' },
  { id: 'listen', title: 'Listen & Find', subtitle: 'Figyelj és keresd meg!', icon: '🎧', color: 'mint', tag: 'HALLÁS UTÁN' },
]

function IslandScene() {
  return <Canvas camera={{ position: [0, 3.5, 8], fov: 42 }} dpr={[1, 1.5]}>
    <ambientLight intensity={1.2} />
    <directionalLight position={[4, 7, 5]} intensity={2.2} castShadow />
    <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.35}>
      <mesh position={[0, -1.05, 0]} receiveShadow>
        <cylinderGeometry args={[3.5, 2.8, 0.8, 9]} />
        <meshStandardMaterial color="#62c99b" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[3.25, 3.25, 0.12, 9]} />
        <meshStandardMaterial color="#a6e9a2" />
      </mesh>
      <mesh position={[-1.2, -0.3, 0.2]}><sphereGeometry args={[0.65, 24, 24]} /><meshStandardMaterial color="#ffbd69" /></mesh>
      <mesh position={[1.15, -0.25, -0.25]}><sphereGeometry args={[0.82, 24, 24]} /><meshStandardMaterial color="#8c8cf5" /></mesh>
      <mesh position={[0, 0.05, 0.55]}><coneGeometry args={[0.65, 1.15, 8]} /><meshStandardMaterial color="#ff7e83" /></mesh>
      <mesh position={[0, 0.68, 0.55]}><sphereGeometry args={[0.28, 20, 20]} /><meshStandardMaterial color="#ffe38b" emissive="#ffc85b" emissiveIntensity={0.3} /></mesh>
      <mesh position={[-2.15, 0.1, -0.4]}><coneGeometry args={[0.35, 1.25, 7]} /><meshStandardMaterial color="#3eae83" /></mesh>
      <mesh position={[2.1, 0.05, 0.6]}><coneGeometry args={[0.42, 1.5, 7]} /><meshStandardMaterial color="#3eae83" /></mesh>
    </Float>
    <Sparkles count={70} scale={9} size={2.4} speed={0.35} color="#fff0b0" />
    <Environment preset="sunset" />
  </Canvas>
}

function speak(word: string) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = 'en-US'
    utterance.rate = 0.82
    window.speechSynthesis.speak(utterance)
  }
}

function WordMatch({ onBack }: { onBack: () => void }) {
  const pairs = [{ en: 'Apple', hu: 'Alma', emoji: '🍎' }, { en: 'Cat', hu: 'Macska', emoji: '🐱' }, { en: 'Sun', hu: 'Nap', emoji: '☀️' }, { en: 'Book', hu: 'Könyv', emoji: '📚' }]
  const [selected, setSelected] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [wrong, setWrong] = useState(false)
  const [round, setRound] = useState(0)
  const shuffled = useMemo(() => [...pairs].sort(() => 0.5 - Math.random()), [round])
  const words = [...shuffled.map(p => ({ key: p.en, label: p.en, side: 'en', emoji: p.emoji })), ...[...shuffled].sort(() => 0.5 - Math.random()).map(p => ({ key: p.hu, label: p.hu, side: 'hu', emoji: '✨' }))].sort((a,b) => a.side.localeCompare(b.side))
  const choose = (key: string) => {
    if (matched.includes(key)) return
    if (!selected) { setSelected(key); setWrong(false); return }
    if (selected === key) { setSelected(null); return }
    const a = pairs.find(p => p.en === selected || p.hu === selected)
    const b = pairs.find(p => p.en === key || p.hu === key)
    if (a && b && a.en === b.en && selected !== key) {
      setMatched(prev => [...prev, a.en, a.hu]); setSelected(null)
    } else { setWrong(true); setSelected(null) }
  }
  const done = matched.length === 8
  return <GameShell title="Word Match" subtitle="Kösd össze az angol szót a magyar jelentésével!" onBack={onBack} progress={matched.length / 8}>
    <div className="match-grid">{words.map(w => <button key={w.key} className={`word-tile ${selected === w.key ? 'selected' : ''} ${matched.includes(w.key) ? 'matched' : ''}`} onClick={() => choose(w.key)} disabled={matched.includes(w.key)}><span>{w.emoji}</span>{w.label}</button>)}</div>
    <div className="game-feedback">{done ? '🎉 Szuper! Minden pár sikerült!' : wrong ? 'Majdnem! Próbáld újra! 💪' : `Már ${matched.length / 2} / 4 párt megtaláltál`}</div>
    {done && <button className="primary-btn" onClick={() => { setMatched([]); setRound(r => r + 1) }}>Új kör <RotateCcw size={17}/></button>}
  </GameShell>
}

function Memory({ onBack }: { onBack: () => void }) {
  const deck = useMemo(() => {
    const base = [{ id:'apple', text:'🍎', pair:'Apple' },{ id:'cat',text:'🐱',pair:'Cat' },{id:'sun',text:'☀️',pair:'Sun'},{id:'dog',text:'🐶',pair:'Dog'}]
    return [...base.map(x => ({...x, side:'emoji'})), ...base.map(x => ({...x, text:x.pair, side:'word'}))].sort(() => Math.random() - .5)
  }, [])
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(deck[i].id)) return
    const next = [...open, i]; setOpen(next)
    if (next.length === 2) {
      setMoves(m => m + 1)
      if (deck[next[0]].id === deck[next[1]].id && deck[next[0]].side !== deck[next[1]].side) {
        setTimeout(() => { setFound(f => [...f, deck[next[0]].id]); setOpen([]) }, 450)
      } else setTimeout(() => setOpen([]), 850)
    }
  }
  return <GameShell title="Memory" subtitle="Találd meg az állat és az angol szó párját!" onBack={onBack} progress={found.length / 4}>
    <div className="memory-grid">{deck.map((c,i) => <button key={i} className={`memory-card ${open.includes(i) || found.includes(c.id) ? 'flipped' : ''} ${found.includes(c.id) ? 'found' : ''}`} onClick={() => flip(i)}><span>{open.includes(i) || found.includes(c.id) ? c.text : '?'}</span></button>)}</div>
    <div className="game-feedback">{found.length === 4 ? '🏆 Fantasztikus memória!' : `Párok: ${found.length}/4 · Lépések: ${moves}`}</div>
  </GameShell>
}

function Listen({ onBack }: { onBack: () => void }) {
  const questions = [{word:'Apple',emoji:'🍎',options:['🍎','🚗','🐶','⚽']},{word:'Dog',emoji:'🐶',options:['🌞','🐱','🐶','🍌']},{word:'Car',emoji:'🚗',options:['📚','🚗','🍓','🐟']},{word:'Sun',emoji:'☀️',options:['🌙','🌳','☀️','🏠']}]
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const q = questions[index]
  const choose = (emoji: string) => { if (answer) return; setAnswer(emoji); if (emoji === q.emoji) setScore(s => s + 1) }
  return <GameShell title="Listen & Find" subtitle="Hallgasd meg a szót, majd válaszd ki a képet!" onBack={onBack} progress={index / questions.length}>
    <div className="listen-card"><div className="sound-orb">🔊</div><button className="listen-btn" onClick={() => speak(q.word)}><Volume2 size={22}/> Hallgasd meg!</button><div className="listen-hint">Melyik képen hallod ezt a szót?</div></div>
    <div className="listen-options">{q.options.map(o => <button key={o} className={`listen-option ${answer === o ? (o === q.emoji ? 'correct' : 'incorrect') : ''}`} onClick={() => choose(o)}>{o}</button>)}</div>
    {answer && <button className="primary-btn" onClick={() => { if(index === questions.length - 1) { setIndex(0); setScore(0) } else setIndex(i => i + 1); setAnswer(null) }}>{index === questions.length - 1 ? `Újra · ${score}/4` : 'Következő'} <Play size={16}/></button>}
  </GameShell>
}

function GameShell({ title, subtitle, onBack, progress, children }: { title:string; subtitle:string; onBack:()=>void; progress:number; children:React.ReactNode }) {
  return <main className="game-screen"><header className="game-header"><button className="back-btn" onClick={onBack}><ArrowLeft size={19}/> Vissza</button><div className="mini-brand">🌈 EnglishWorld</div><div className="progress-pill"><Star size={15}/> Tanulás</div></header><section className="game-panel"><div className="game-title"><span className="eyebrow">JÁTÉKIDŐ</span><h1>{title}</h1><p>{subtitle}</p></div><div className="progress-track"><div style={{width:`${Math.round(progress*100)}%`}}/></div>{children}</section></main>
}

export default function App() {
  const [active, setActive] = useState<GameId | null>(null)
  const [stars, setStars] = useState(12)
  const game = games.find(g => g.id === active)
  return active ? <>{active === 'match' && <WordMatch onBack={() => setActive(null)}/ >}{active === 'memory' && <Memory onBack={() => setActive(null)}/ >}{active === 'listen' && <Listen onBack={() => setActive(null)}/ >}</> : <main className="hub">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <nav className="topbar"><div className="brand"><span className="brand-mark">🌈</span><span>English<span>World</span></span></div><div className="nav-right"><div className="stat-chip"><Star size={17} fill="#ffd166" color="#ffd166"/> <b>{stars}</b> <span>csillag</span></div><div className="avatar">🦊</div></div></nav>
    <section className="hero"><div className="hero-copy"><div className="welcome-tag"><span className="pulse-dot"/> KALANDRA FEL!</div><h1>Learn English.<br/><span>Have fun!</span></h1><p>Játssz, tanulj és fedezz fel új szavakat minden nap!</p><div className="hero-actions"><button className="primary-btn" onClick={() => setActive('match')}><Play size={18} fill="currentColor"/> Játék indítása</button><div className="streak"><Flame size={18} color="#ff9b54" fill="#ff9b54"/> <b>3 napos</b> sorozat</div></div></div>
      <div className="scene-wrap"><div className="scene-glow"/><IslandScene/><div className="float-label label-top">✨ Explore!</div><div className="float-label label-bottom">🌱 Learn & grow</div></div>
    </section>
    <section className="games-section"><div className="section-heading"><div><span className="eyebrow">VÁLASSZ JÁTÉKOT</span><h2>Mivel játszunk ma?</h2></div><button className="see-all"><BookOpen size={16}/> Összes játék</button></div><div className="game-cards">{games.map((g,i)=><button key={g.id} className={`game-card ${g.color}`} onClick={() => setActive(g.id)}><div className="card-top"><span className="game-tag">{g.tag}</span><span className="card-arrow">↗</span></div><div className="game-illustration"><span className="blob"/><span className="game-emoji">{g.icon}</span></div><div className="card-info"><h3>{g.title}</h3><p>{g.subtitle}</p><div className="card-bottom"><span>JÁTÉK INDÍTÁSA</span><span className="play-circle"><Play size={13} fill="currentColor"/></span></div></div></button>)}</div></section>
    <footer className="footer"><div><span>🌟</span> Minden nap egy új szóval több!</div><span className="footer-right"><Gamepad2 size={15}/> ENGLISHWORLD · BETA</span></footer>
  </main>
}