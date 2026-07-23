import { type Variants, motion } from 'framer-motion'

interface Props {
  text: string
  highlight?: string
  as?: 'h1' | 'h2' | 'h3'
  className?: string
}

const wordAnim: Variants = {
  hidden: { opacity: 0, y: 20, rotateX: -20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.5, delay: i * 0.04, ease: 'easeOut' },
  }),
}

export default function TextReveal({ text, highlight, as = 'h2', className = '' }: Props) {
  const Tag = as

  const words = text.split(' ')

  if (!highlight) {
    return (
      <Tag className={className}>
        <motion.span
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="inline-flex flex-wrap"
        >
          {words.map((w, i) => (
            <motion.span key={i} variants={wordAnim} custom={i} className="inline-block mr-[0.25em]">
              {w}
            </motion.span>
          ))}
        </motion.span>
      </Tag>
    )
  }

  const parts = text.split(highlight)
  const highlightWords = highlight.split(' ')

  return (
    <Tag className={className}>
      {parts.map((part, pi) => (
        <span key={pi} className="inline-flex flex-wrap">
          <motion.span
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="inline-flex flex-wrap"
          >
            {part.split(' ').filter(Boolean).map((w, i) => (
              <motion.span key={i} variants={wordAnim} custom={i} className="inline-block mr-[0.25em]">
                {w}
              </motion.span>
            ))}
          </motion.span>
          {pi < parts.length - 1 && (
            <motion.span
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-80px' }}
              className="inline-flex flex-wrap text-gradient"
            >
              {highlightWords.map((w, i) => (
                <motion.span key={i} variants={wordAnim} custom={i + part.split(' ').filter(Boolean).length} className="inline-block mr-[0.25em]">
                  {w}
                </motion.span>
              ))}
            </motion.span>
          )}
        </span>
      ))}
    </Tag>
  )
}
