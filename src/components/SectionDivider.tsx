import { motion } from 'framer-motion'

export default function SectionDivider() {
  return (
    <div className="relative flex justify-center py-6 sm:py-8 overflow-hidden">
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-48 sm:w-64"
      >
        <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />
        <motion.div
          className="absolute -top-[2px] left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan/40"
          animate={{ opacity: [0.2, 0.6, 0.2], scale: [1, 1.5, 1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </div>
  )
}
