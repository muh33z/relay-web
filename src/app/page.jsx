'use client'

import './page.css'
import NavBar from '../components/NavBar/NavBar'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FaGithub, FaXTwitter, FaLinkedin } from 'react-icons/fa6'
import { ReactLenis } from 'lenis/react'
import { useGSAP } from '@gsap/react'
import { useEffect, useRef, useState } from 'react'

gsap.registerPlugin(ScrollTrigger)

const faqs = [
  {
    question: 'Why not just use Chrome\'s "Send to your devices" feature?',
    answer: "Chrome's built-in feature only works if you're using Chrome on both devices, signed into the exact same Google account. If you have two Chrome profiles with different Google accounts, it won't work between them. If your phone runs Chrome but your laptop runs Edge or Brave, it won't work at all. Relay works across every browser and every profile, with no restrictions."
  },
  {
    question: "Does Relay work if my phone or laptop is turned off?",
    answer: "Yes. When you send a link, it gets saved to a queue. The moment you open that browser again, the link is waiting and opens automatically. You don't have to do anything."
  },
  {
    question: "Can I send a link to multiple browsers at the same time?",
    answer: "Yes. When you send a link you can pick as many targets as you want. One link can open across three different browsers on two different devices simultaneously."
  },
  {
    question: "Do both devices need to be on the same Wi-Fi network?",
    answer: "No. Relay works over the internet, so your devices can be anywhere. Your phone on mobile data and your laptop on a completely different network — it still works."
  },
  {
    question: "What browsers does Relay support?",
    answer: "Any browser that supports extensions. Chrome, Edge, Brave, Firefox, Arc — if it has an extension store, Relay works on it. You can even have multiple profiles of the same browser all registered separately."
  },
  {
    question: "Is my data private?",
    answer: "Relay only stores the URL, the page title, and which device it was meant for. Links are marked as opened and cleared from the queue once delivered. We don't read your links, sell your data, or show you ads."
  }
];

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef(null);

  return (
    <div className={`faq-item ${isOpen ? 'open' : ''}`}>
      <div className="faq-question" onClick={() => setIsOpen(!isOpen)}>
        <h4>{question}</h4>
        <div className="faq-icon">
          <ion-icon name={isOpen ? 'remove' : 'add'}></ion-icon>
        </div>
      </div>
      <div 
        className="faq-answer-wrapper" 
        style={{ 
          height: isOpen ? contentRef.current?.scrollHeight : 0 
        }}
      >
        <div className="faq-answer" ref={contentRef}>
          <p>{answer}</p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const lenisRef = useRef()
  const containerRef = useRef()

  useEffect(() => {
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000)
    }

    lenisRef.current?.lenis?.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => gsap.ticker.remove(update)
  }, [])

  useGSAP(() => {
    const stickyCards = document.querySelectorAll('.card')
    const frontStickyCard = document.querySelector('.card-front')
    const backStickyCards = document.querySelectorAll('.card-back')
    const heroHeadline = document.querySelector('.hero-content')
    const stickyCardCount = backStickyCards.length

    const CARDS_ENTER_END = 100
    const CARDS_FLIP_TRIGGER = 200
    const CARD_DISMISS_START = 300
    const CARD_DISMISS_DURATION = 100
    const TOTAL_SCROLL_SVH = CARD_DISMISS_START + stickyCardCount * CARD_DISMISS_DURATION

    const svhToProgress = (svh) => svh / TOTAL_SCROLL_SVH
    const totalScroll = window.innerHeight * (TOTAL_SCROLL_SVH / 100)

    const cardFlipTiltAngles = [-10, -20, -5, 10]
    const cardDismissTiltAngles = [-50, -60, -45, 50]

    const cardDismissRanges = Array.from({ length: stickyCardCount }, (_, i) => {
      const dismissOrder = stickyCardCount - 1 - i
      return [
        svhToProgress(CARD_DISMISS_START + dismissOrder * CARD_DISMISS_DURATION),
        svhToProgress(
          CARD_DISMISS_START + (dismissOrder + 1) * CARD_DISMISS_DURATION
        )
      ]
    })

    gsap.set(frontStickyCard, { rotationY: 0 })
    gsap.set(backStickyCards, { rotationY: -180 })

    let isFlipped = false

    const revealBackCards = () => {
      gsap.to(frontStickyCard, {
        rotationY: 180,
        duration: 1,
        ease: 'elastic.out(1, 0.5)'
      })
      backStickyCards.forEach((card, i) => {
        gsap.to(card, {
          rotationY: 0,
          rotationZ: cardFlipTiltAngles[i],
          duration: 1,
          ease: 'elastic.out(1, 0.5)',
        })
      })
    }

    const concealBackCards = () => {
      gsap.to(frontStickyCard, {
        rotationY: 0,
        duration: 1,
        ease: 'elastic.out(1, 0.5)'
      })
      backStickyCards.forEach((card) => {
        gsap.to(card, {
          rotationY: -180,
          rotationZ: 0,
          duration: 1,
          ease: 'elastic.out(1, 0.5)',
        })
      })
    }

    ScrollTrigger.create({
      trigger: '.hero',
      start: 'top top',
      end: `+=${totalScroll}px`,
      pin: true,
      pinSpacing: true,
      scrub: true,
      onUpdate: ({ progress }) => {
        const enterProgress = gsap.utils.clamp(
          0,
          1,
          gsap.utils.mapRange(0, svhToProgress(CARDS_ENTER_END), 0, 1, progress),
        )

        gsap.set(stickyCards, {
          y: `${gsap.utils.mapRange(0, 1, 50, -50, enterProgress)}%`,
        })
        gsap.set(heroHeadline, {
          y: `${gsap.utils.mapRange(0, 1, 0, -100, enterProgress)}%`
        })

        if (progress > svhToProgress(CARDS_FLIP_TRIGGER) && !isFlipped) {
          revealBackCards()
          isFlipped = true
        } else if (progress <= svhToProgress(CARDS_FLIP_TRIGGER) && isFlipped) {
          concealBackCards()
          isFlipped = false
        }

        backStickyCards.forEach((card, i) => {
          const [dismssStart, dismissEnd] = cardDismissRanges[i]
          const dismissProgress = gsap.utils.clamp(
            0,
            1,
            gsap.utils.mapRange(dismssStart, dismissEnd, 0, 1, progress),
          )

          const cardProps = {
            y: `${gsap.utils.mapRange(0, 1, -50, -250, dismissProgress)}%`,
          }

          if (dismissProgress > 0) {
            cardProps.rotation = gsap.utils.mapRange(
              0,
              1,
              cardFlipTiltAngles[i],
              cardDismissTiltAngles[i],
              dismissProgress
            )
            card._isDismissing = true
          } else if (card._isDismissing) {
            cardProps.rotation = cardFlipTiltAngles[i]
            card._isDismissing = false
          }

          gsap.set(card, cardProps)
        })
      },
    })
  })

  return (
    <>
      <ReactLenis root options={{ autoRaf: false }} ref={lenisRef} />
      <NavBar />
      <section className='hero' ref={containerRef}>
        <div className='hero-content'>
          <div className="hero-badge">
            <img src="/relay.png" alt="Relay logo" className="hero-badge-icon" />
            <span className="badge-text">Relay</span>
          </div>
          <h1>
            Send links to <span className="highlight">any browser<svg className="squiggle" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 150" preserveAspectRatio="none"><path d="M3.2,127.3c49.4-15.6,150.2-22.1,254.4-24.3c57.4-1.2,114.7-1.3,171.6,2.2c28.5,1.7,56.7,4.3,84.7,7.8" vectorEffect="non-scaling-stroke"></path></svg></span>,<br />
            on any device. Instantly.
          </h1>
          <p className="hero-subtitle">Stop emailing yourself links. Cross-device sharing that actually works.</p>
        </div>

        <div className='sticky-cards'>
          <div className='card card-front'>
            <h3>How It Works</h3>
            <span>Start Here</span>
            <p>
              Relay - Link sharing steps
            </p>
            <div className="icon">
              <ion-icon name='caret-down'></ion-icon>
            </div>
          </div>

          <div className='card card-back' id='card-1'>
            <h3>It just opens</h3>
            <div className="icon">
              <ion-icon name='infinite'></ion-icon>
            </div>
            <p>
              The link automatically opens in the right browser, on the right device
            </p>
          </div>

          <div className="card card-back" id='card-2'>
            <h3>Send a link</h3>
            <div className="icon">
              <ion-icon name='prism'></ion-icon>
            </div>
            <p>
              Hit "Send with Relay". Pick exactly which browser or profile should open it.
            </p>
          </div>

          <div className='card card-back' id='card-3'>
            <h3>Register your browsers</h3>
            <div className="icon">
              <ion-icon name='layers'></ion-icon>
            </div>
            <p>
              Install the Relay extension on every browser and profile you use.
            </p>
          </div>

          <div className="card card-back" id='card-4'>
            <h3>Create your account</h3>
            <div className="icon">
              <ion-icon name='lock-open'></ion-icon>
            </div>
            <p>
              Sign up on the Relay web app.
            </p>
          </div>
        </div>
      </section>

      <section className='faq'>
        <div className="faq-container">
          <h3 className="faq-title">
            Frequently Asked Questions
          </h3>
          <div className="faq-list">
            {faqs.map((faq, i) => (
              <FAQItem key={i} question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <img src="/relay.png" alt="Relay logo" className="footer-logo" />
            <span>Relay</span>
          </div>
          <div className="footer-socials">
            <a href="https://github.com/muh33z" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <FaGithub />
            </a>
            <a href="https://x.com/muh33z" target="_blank" rel="noopener noreferrer" aria-label="X">
              <FaXTwitter />
            </a>
            <a href="https://www.linkedin.com/in/muheez-adeko-1818852b6/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <FaLinkedin />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} muh33z. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}