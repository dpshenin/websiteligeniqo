import { Fragment, useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"

const STATEMENT = "Turn market complexity into a measurable international pipeline."
const START_OPACITY = 0.15
const SPREAD = 0.8
const WORD_DURATION = 0.2

function Word({ children, progress, index, count, reducedMotion }) {
  const start = count <= 1 ? 0 : (index / (count - 1)) * SPREAD
  const end = Math.min(1, start + WORD_DURATION)
  const opacity = useTransform(progress, (latest) => {
    if (latest <= start) return START_OPACITY
    if (latest >= end) return 1
    return START_OPACITY + (1 - START_OPACITY) * ((latest - start) / (end - start))
  })
  return <motion.span aria-hidden="true" style={reducedMotion ? undefined : { opacity }}>{children}</motion.span>
}

export default function TextScrollWordReveal() {
  const sectionRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
  const words = STATEMENT.split(" ")
  return <section ref={sectionRef} className="scroll-word-reveal" aria-labelledby="scroll-word-reveal-heading"><div className="scroll-word-reveal__stage"><div className="scroll-word-reveal__layout"><div className="scroll-word-reveal__progress" aria-hidden="true"><motion.span style={{ scaleY: reducedMotion ? 1 : scrollYProgress }} /></div><div className="scroll-word-reveal__content"><p className="scroll-word-reveal__kicker">The Ligeniqo point of view</p><h2 id="scroll-word-reveal-heading" className="scroll-word-reveal__heading" aria-label={STATEMENT}>{words.map((word, index) => <Fragment key={`${word}-${index}`}><Word progress={scrollYProgress} index={index} count={words.length} reducedMotion={Boolean(reducedMotion)}>{word}</Word>{index < words.length - 1 ? " " : null}</Fragment>)}</h2></div></div></div></section>
}
