import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import Confetti from 'react-confetti'
import './App.css'

function App() {
  const [stage, setStage] = useState(0)
  const [buttonPosition, setButtonPosition] = useState({ x: 0, y: 0 })
  const [yesButtonSize, setYesButtonSize] = useState(1)
  const [noButtonSize, setNoButtonSize] = useState(1)
  const [showConfetti, setShowConfetti] = useState(false)
  const [hearts, setHearts] = useState([])
  const [floatingEmojis, setFloatingEmojis] = useState([])
  const [answers, setAnswers] = useState(['', '', ''])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [scratchProgress, setScratchProgress] = useState(Array(9).fill(0))
  const [scratchAttempt, setScratchAttempt] = useState(1)
  const [showLoseMessage, setShowLoseMessage] = useState(false)
  const [showWinMessage, setShowWinMessage] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [canvasLoaded, setCanvasLoaded] = useState(false)
  
  const [noButtonClicked, setNoButtonClicked] = useState(false)
  const canvasRefs = useRef([])

  const questions = [
    {
      question: "Jakie jest moje ulubione jedzenie?",
      correctAnswer: "burger",
      emoji: "🍕"
    },
    {
      question: "W którym miesiącu się poznaliśmy?",
      correctAnswer: "luty",
      emoji: "📅"
    },
    {
      question: "W jaki sposób uwielbiam spać?",
      correctAnswer: "na łyżeczke",
      emoji: "🛏️"
    }
  ]

  const scratchEmojis = [
    ['🍀', '❌', '❌'],
    ['❌', '❌', '❌'],
    ['❌', '❌', '🍀']
  ]

  const winningEmojis = [
    ['🍀', '🍀', '🍀'],
    ['🍀', '🍀', '🍀'],
    ['🍀', '🍀', '🍀']
  ]

  const initializeScratchCards = () => {
    setCanvasLoaded(false)

    const tryInit = (retries = 0) => {
      const canvases = canvasRefs.current.filter(c => c !== null && c !== undefined)
      
      if (canvases.length < 9 && retries < 20) {
        // Canvasy jeszcze nie zamontowane, czekaj
        requestAnimationFrame(() => tryInit(retries + 1))
        return
      }

      canvases.forEach((canvas) => {
        const rect = canvas.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return
        
        canvas.width = rect.width
        canvas.height = rect.height
        const ctx = canvas.getContext('2d')

        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = '#c0c0c0'
        ctx.fillRect(0, 0, rect.width, rect.height)

        ctx.fillStyle = '#a0a0a0'
        for (let i = 0; i < rect.width; i += 4) {
          for (let j = 0; j < rect.height; j += 4) {
            if (Math.random() > 0.5) {
              ctx.fillRect(i, j, 2, 2)
            }
          }
        }
      })
      setCanvasLoaded(true)
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        tryInit()
      })
    })
  }

  const createHearts = () => {
    const newHearts = []
    for (let i = 0; i < 40; i++) {
      newHearts.push({
        id: i,
        x: Math.random() * window.innerWidth,
        delay: Math.random() * 2,
        emoji: ['❤️', '💕', '💖', '💗', '💓', '💝', '💘', '💞'][Math.floor(Math.random() * 8)]
      })
    }
    setHearts(newHearts)
  }

  const createMassiveHearts = () => {
    const newHearts = []
    for (let i = 0; i < 30; i++) {
      newHearts.push({
        id: i + 1000,
        x: Math.random() * window.innerWidth,
        delay: Math.random() * 3,
        emoji: ['❤️', '💕', '💖', '💗', '💓', '💝', '💘', '💞', '✨', '🌟'][Math.floor(Math.random() * 10)]
      })
    }
    setHearts(prev => [...prev, ...newHearts])
  }

  const createFloatingEmoji = (emoji, x, y) => {
    const newEmoji = {
      id: Date.now() + Math.random(),
      emoji: emoji,
      x: x,
      y: y
    }
    setFloatingEmojis(prev => [...prev, newEmoji])
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => e.id !== newEmoji.id))
    }, 1500)
  }

  const handleScratch = (e, index) => {
    e.preventDefault()
    const canvas = canvasRefs.current[index]
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()

    let x, y
    if (e.type.includes('mouse')) {
      x = e.clientX - rect.left
      y = e.clientY - rect.top
    } else if (e.touches && e.touches[0]) {
      x = e.touches[0].clientX - rect.left
      y = e.touches[0].clientY - rect.top
    } else {
      return
    }

    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 20, 0, Math.PI * 2)
    ctx.fill()

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = imageData.data
    let transparentPixels = 0

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparentPixels++
    }

    const progress = (transparentPixels / (pixels.length / 4)) * 100

    setScratchProgress(prev => {
      const newProgress = [...prev]
      newProgress[index] = progress
      return newProgress
    })
  }

  const noButtonRef = useRef(null)

const moveNoButton = (e) => {
  e.preventDefault();
  e.stopPropagation();

  const rect = e.target.getBoundingClientRect();
  createFloatingEmoji('💨', rect.left + rect.width / 2, rect.top + rect.height / 2);

  setNoButtonSize(prev => Math.max(prev * 0.95, 0.3));
  setYesButtonSize(prev => prev * 1.05);

  const areaX = window.innerWidth * 0.2;
  const areaY = window.innerHeight * 0.2;
  const areaW = window.innerWidth * 0.6;
  const areaH = window.innerHeight * 0.6;

  const newX = areaX + Math.random() * (areaW - 120);
  const newY = areaY + Math.random() * (areaH - 60);

  setButtonPosition({ x: newX, y: newY });
  setNoButtonClicked(true);
};

  const handleYes = () => {
    setShowConfetti(true)
    createHearts()
    setTimeout(() => {
      setStage(6)
      setShowConfetti(false)
    }, 1000)
  }

  const handleQuestionSubmit = () => {
    const currentAnswer = answers[currentQuestion].toLowerCase().trim()
    const correctAnswer = questions[currentQuestion].correctAnswer.toLowerCase().trim()

    if (!currentAnswer) {
      setErrorMessage('Proszę wpisać odpowiedź!')
      setTimeout(() => setErrorMessage(''), 4000)
      return
    }

    if (currentAnswer === correctAnswer) {
      setErrorMessage('')
      if (currentQuestion < 2) {
        setCurrentQuestion(prev => prev + 1)
      } else {
        setStage(prev => prev + 1)
      }
    } else {
      setErrorMessage('Nieprawidłowa odpowiedź! Spróbuj ponownie.')
      createFloatingEmoji('❌', window.innerWidth / 2, window.innerHeight / 2)
      setTimeout(() => setErrorMessage(''), 2000)
    }
  }

  const handleAnswerChange = (value) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = value
    setAnswers(newAnswers)
  }

  useEffect(() => {
    if (stage === 6 && !showLoseMessage) {
      setTimeout(() => {
        initializeScratchCards()
      }, 500)
    }
  }, [stage, scratchAttempt, showLoseMessage])

  useEffect(() => {
  const allScratched = scratchProgress.every(progress => progress > 50)
  if (allScratched && stage === 6 && !showLoseMessage && !showWinMessage) {
    if (scratchAttempt === 1) {
      setTimeout(() => {
        setShowLoseMessage(true)
        setTimeout(() => {
          // Najpierw resetuj dane, potem dopiero ukryj lose message
          setScratchProgress(Array(9).fill(0))
          setCanvasLoaded(false)
          // NIE czyść canvasRefs - niech ref callback je nadpisze
          setScratchAttempt(2)
          setShowLoseMessage(false)
        }, 5000)
      }, 500)
    } else if (scratchAttempt === 2) {
      setTimeout(() => {
        setShowWinMessage(true)
        setShowConfetti(true)
        createMassiveHearts()
      }, 500)
    }
  }
}, [scratchProgress, stage, scratchAttempt, showLoseMessage, showWinMessage])

  const renderStage = () => {
    switch(stage) {
      case 0:
        return (
          <div
            key="stage0"
            className="stage-content"
          >
            <div className="emoji-big">💝</div>
            <h1>Hej Amelcia! 💕</h1>
            <p className="subtitle">Przygotowałem dla Ciebie coś specjalnego...</p><br/>
            <p className="subtitle">Ale najpierw muszę mieć pewność, że ty to ty...</p><br/>
            <p className="subtitle">Udowodnij, że jesteś AMELCIA!!!!</p><br/>
            <button
              className="next-button"
              onClick={() => setStage(1)}
            >
              Dalej 💖
            </button>
          </div>
        )

      case 1:
        return (
          <div
            key="stage1"
            className="stage-content"
          >
            <div className="emoji-big">{questions[currentQuestion].emoji}</div>
            <h1>Pytanie {currentQuestion + 1}/3</h1>
            <p className="subtitle">{questions[currentQuestion].question}</p>
            <input
              type="text"
              className="answer-input"
              placeholder="Twoja odpowiedź..."
              value={answers[currentQuestion]}
              onChange={(e) => handleAnswerChange(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleQuestionSubmit()}
            />
            {errorMessage && (
              <p className="error-message">{errorMessage}</p>
            )}
            <button
              className="next-button"
              onClick={handleQuestionSubmit}
            >
              Sprawdź ✓
            </button>
          </div>
        )

      case 2:
        return (
          <div
            key="stage2"
            className="stage-content"
          >
            <div className="emoji-big">✨</div>
            <h1>TO TY AMELCIU! 🎉</h1>
            <p className="subtitle">W takim razie jesteś gotowa na etap drugi.</p><br />
            <p className="subtitle">Droga nie będzie łatwa....</p><br />
            <p className="subtitle">Będziesz musiała poświęcić coś co bardzo kochasz.....</p><br />
            <p className="subtitle">Przejdź dalej, a poznasz prawdę.....</p>
            <button
              className="next-button"
              onClick={() => setStage(3)}
            >
              Jestem gotowa! 💪
            </button>
          </div>
        )

      case 3:
  return (
    <div
      key="stage3"
      className="stage-content"
    >
      <div className="emoji-big">💖</div>
      <h1>Czy zostaniesz moją Walentynką? 💝</h1>
      <div className="valentine-buttons-grid">
        <button
          className="yes-button"
          onClick={handleYes}
          style={{ transform: `scale(${yesButtonSize})` }}
        >
          TAK! 💕
        </button>
        <button
          ref={noButtonRef}
          className={`no-button ${noButtonClicked ? 'no-button-floating' : ''}`}
          onClick={moveNoButton}
          onMouseEnter={moveNoButton}
          onTouchStart={moveNoButton}
          style={noButtonClicked ? {
            position: 'fixed',
            left: `${buttonPosition.x}px`,
            top: `${buttonPosition.y}px`,
            transform: `scale(${noButtonSize})`,
            transformOrigin: 'center center',
          } : {
            transform: `scale(${noButtonSize})`,
          }}
        >
          Nie
        </button>
      </div>
    </div>
  )

      case 6:
        return (
          <div
            key="stage6"
            className="stage-content-full celebration"
          >
            {showWinMessage ? (
              <div className="win-layout">
                <div className="win-hurray">
                  <h1 className="hurray-text">BIG WINNNNNNNN!!!!</h1>
                  <div className="celebration-emojis-small">
                    <span>🎊</span>
                    <span>💖</span>
                    <span>💝</span>
                    <span>💕</span>
                    <span>🎉</span>
                  </div>
                </div>

                <div className="win-card-container">
                  <div className="win-card">
                    <div className="win-emoji-top">✨</div>
                    <h2>GRATULACJE!</h2>
                    <p>WYGRANA TO</p>
                    <p className="prize">MASAŻYK<br/>MIŁOSTKOWY</p>
                    <div className="win-emoji-bottom">💆‍♀️💕</div>
                  </div>
                </div>
              </div>
            ) : !showLoseMessage && (
              <div className="scratch-container">
                <h1 className="hurray-text">HUUUUUUURAAAAA!!!! 🎊</h1>

                <div className="celebration-emojis">
                  <span>💖</span>
                  <span>💝</span>
                  <span>💕</span>
                  <span>💗</span>
                  <span>💓</span>
                </div>

                <p className="scratch-instruction">Zdrap pola poniżej! 👇</p>
                <div className="scratch-grid">
                  {(scratchAttempt === 1 ? scratchEmojis : winningEmojis).flat().map((emoji, index) => (
                    <div key={`${scratchAttempt}-${index}`} className="scratch-card">
                      <div className="scratch-emoji">{emoji}</div>
                      {!canvasLoaded && (
                        <div className="scratch-placeholder" />
                      )}
                      <canvas
                        ref={el => {
                          canvasRefs.current[index] = el
                        }}
                        className="scratch-canvas"
                        onMouseDown={() => {}}
                        onMouseMove={(e) => e.buttons === 1 && handleScratch(e, index)}
                        onTouchMove={(e) => handleScratch(e, index)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="app">
      {showConfetti && (
        <div className="confetti-wrapper">
          <Confetti
            recycle={true}
            numberOfPieces={300}
            width={window.innerWidth}
            height={window.innerHeight}
            confettiSource={{
              x: 0,
              y: 0,
              w: window.innerWidth,
              h: 0
            }}
          />
        </div>
      )}

      {showLoseMessage && (
        <div className="lose-overlay">
          <div className="lose-message">
            <h2>HA HA HA!</h2>
            <p>DAJE CI OSTATNIA SZANSE! 😈</p>
          </div>
        </div>
      )}

      <div className="hearts-container">
        {hearts.map(heart => (
          <div
            key={heart.id}
            className="floating-heart"
            style={{
              left: heart.x,
              animationDelay: `${heart.delay}s`
            }}
          >
            {heart.emoji}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {floatingEmojis.map(item => (
          <div
            key={item.id}
            className="random-emoji"
            style={{
              left: item.x,
              top: item.y
            }}
          >
            {item.emoji}
          </div>
        ))}
      </AnimatePresence>

      <div className="content" style={showLoseMessage ? { display: 'none' } : {}}>
        <AnimatePresence mode="wait">
          {renderStage()}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default App