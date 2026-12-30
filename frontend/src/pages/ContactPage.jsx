import React from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowUpRight } from 'lucide-react';

const GITHUB_LINKS = [
  { title: 'Report a problem or suggest an idea', text: 'Open an issue on the Evolve repository', href: 'https://github.com/16ritikpandey/Evolve/issues' },
  { title: 'See the code', text: 'github.com/16ritikpandey/Evolve', href: 'https://github.com/16ritikpandey/Evolve' },
  { title: 'Meet the developer', text: 'Ritik Pandey on GitHub', href: 'https://github.com/16ritikpandey' },
];

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-orange-500 selection:text-white overflow-hidden">
      <div className="flex flex-col lg:flex-row min-h-screen relative">

        {/* Decorative Elements */}
        <div className="fixed top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="fixed bottom-0 left-0 w-64 h-64 md:w-96 md:h-96 bg-black/5 rounded-full blur-3xl pointer-events-none" />

        {/* Left Side: Brand & Info */}
        <motion.section
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:w-[55%] bg-black text-white p-6 sm:p-10 md:p-16 flex flex-col justify-between relative overflow-hidden z-0 min-h-[50vh] lg:min-h-screen"
        >
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px'
          }} />

          {/* Gradient orb */}
          <div className="absolute -top-32 -right-32 w-64 h-64 md:w-96 md:h-96 bg-orange-500/20 rounded-full blur-[100px]" />

          <div className="relative z-10 pt-10 md:pt-0">
            {/* Animated Title */}
            <motion.div
              className="mb-8 md:mb-16"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none" style={{ fontFamily: 'sans-serif' }}>
                Let's <br />
                <span className="text-orange-500 italic">Connect.</span>
              </h1>
              
              {/* Responsive Animated accent bar */}
              <motion.div
                className="h-1.5 md:h-2 bg-gradient-to-r from-orange-500 to-orange-600 mt-2 sm:mt-3 md:ml-2 max-w-[280px] sm:max-w-[340px] md:max-w-[454px]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.5, delay: 0.5, ease: "easeOut" }}
                style={{ transformOrigin: 'left' }}
              />
            </motion.div>

            <motion.p
              className="text-zinc-400 text-base sm:text-lg md:text-xl max-w-md mb-12 md:mb-16 leading-relaxed"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Need Help? We are happy to help you! Reach out and let's build something great.
            </motion.p>

            <div className="space-y-6 pb-12 lg:pb-0">
              {[
                { icon: Mail, label: 'Email Us', value: 'evolve.support@gmail.com', delay: 0.5 }
              ].map((item, index) => (
                <ContactInfoItem key={index} {...item} />
              ))}
            </div>
          </div>
        </motion.section>

        {/* Right Side: GitHub links */}
        <motion.section
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          // Responsive layout overlapping: Vertical overlap on mobile (-mt-10), Horizontal overlap on desktop (-ml-[10%])
          className="w-full lg:w-[55%] p-6 sm:p-10 md:p-16 flex items-center justify-center relative rounded-t-[2.5rem] lg:rounded-t-none lg:rounded-l-[3rem] bg-amber-50 -mt-10 lg:mt-0 lg:-ml-[10%] z-30 shadow-2xl"
        >
          <div className="w-full max-w-2xl relative z-20">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mb-8 md:mb-12 pt-4 lg:pt-0"
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-2 tracking-tight">Start a Conversation</h2>
              <p className="text-zinc-500 text-base sm:text-lg">Evolve is built in the open, so GitHub is the best place to reach us.</p>
            </motion.div>

            <div className="space-y-4 md:space-y-6">
              {GITHUB_LINKS.map((link, index) => (
                <ContactLink key={link.href} {...link} delay={0.4 + index * 0.1} />
              ))}
            </div>
          </div>
        </motion.section>

      </div>
    </div>
  );
};

// Reusable Contact Info Component
const ContactInfoItem = ({ icon: Icon, label, value, delay }) => {
  return (
    <motion.div
      className="flex items-center space-x-4 group cursor-pointer"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ x: 8 }}
    >
      <motion.div
        className="p-3 bg-zinc-900 relative overflow-hidden shrink-0"
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className="absolute inset-0 bg-orange-500"
          initial={{ y: '100%' }}
          whileHover={{ y: 0 }}
          transition={{ duration: 0.3 }}
        />
        <Icon size={18} className="text-white relative z-10 sm:w-5 sm:h-5" />
      </motion.div>
      <div className="pt-0.5">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.15em] text-zinc-500 font-bold mb-0.5">{label}</p>
        <p className="text-base sm:text-lg md:text-xl font-bold group-hover:text-orange-500 transition-colors duration-300 break-all sm:break-normal">{value}</p>
      </div>
    </motion.div>
  );
};

// Reusable External Link Component
const ContactLink = ({ title, text, href, delay }) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noreferrer"
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ duration: 0.6, delay }}
    className="group flex items-center justify-between gap-4 border-2 border-black bg-white p-5 md:p-6 hover:bg-black hover:text-white transition-colors duration-300"
  >
    <span>
      <span className="block text-lg md:text-xl font-black">{title}</span>
      <span className="block text-sm md:text-base text-zinc-500 group-hover:text-zinc-300">{text}</span>
    </span>
    <ArrowUpRight size={24} className="shrink-0 text-orange-500" />
  </motion.a>
);

export default ContactPage;