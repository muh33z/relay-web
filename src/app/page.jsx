'use client'

import './page.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ReactLenis } from 'lenis/react'
import { useGSAP } from '@gsap/react'
import { useEffect, useRef } from 'react'

gsap.registerPlugin(ScrollTrigger)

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
      <section className='hero' ref={containerRef}>
        <div className='hero-content'>
          <h1><b>Relay</b> Send links to any browser, on any device. Instantly</h1>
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
        <h3>
          Why use Relay
        </h3>
      </section>
    </>
  )
}