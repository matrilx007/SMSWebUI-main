"use client"

import { motion } from "framer-motion"
import { useEffect, useState, useRef } from "react"
import { Link } from "react-router-dom"
import { Network, Bot, Users, MessageSquare, Workflow, Settings, Sparkles, Zap } from "lucide-react"

export default function HomePage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  // Enhanced particles with varied sizes and behaviors
  const particles = useState(() => {
    return Array.from({ length: 100 }, (_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      initialX: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
      initialY: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
      targetX: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
      targetY: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
      duration: Math.random() * 25 + 35,
      delay: Math.random() * 3,
      opacity: Math.random() * 0.5 + 0.1,
    }))
  })[0]

  const navigationItems = [
    {
      title: "Network Requests",
      icon: Network,
      path: "/network-requests",
      gradient: "from-cyan-400/30 via-blue-500/40 to-indigo-600/30",
      x: "-15%",
      y: "-80%",
      delay: 0.1
    },
    {
      title: "Telegram Bots",
      icon: Bot,
      path: "/telegram-bots",
      gradient: "from-purple-400/30 via-pink-500/40 to-rose-600/30",
      x: "-30%",
      y: "65%",
      delay: 0.2
    },
    {
      title: "User Management",
      icon: Users,
      path: "/users",
      gradient: "from-emerald-400/30 via-teal-500/40 to-green-600/30",
      x: "50%",
      y: "-95%",
      delay: 0.3
    },
    {
      title: "Chat Records",
      icon: MessageSquare,
      path: "/chat-records",
      gradient: "from-orange-400/30 via-red-500/40 to-pink-600/30",
      x: "10%",
      y: "130%",
      delay: 0.4
    },
    {
      title: "Proxy Pools",
      icon: Workflow,
      path: "/proxy-pools",
      gradient: "from-indigo-400/30 via-purple-500/40 to-pink-600/30",
      x: "80%",
      y: "110%",
      delay: 0.5
    },
    {
      title: "System Login",
      icon: Settings,
      path: "/login",
      gradient: "from-rose-400/30 via-pink-500/40 to-purple-600/30",
      x: "110%",
      y: "50%",
      delay: 0.6
    }
  ]

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("mousemove", updateMousePosition)

    return () => {
      window.removeEventListener("mousemove", updateMousePosition)
    }
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      {/* Enhanced Dynamic Background */}
      <div className="absolute inset-0">
        {/* Floating particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-white/30"
            style={{
              width: particle.size,
              height: particle.size,
            }}
            initial={{
              x: particle.initialX,
              y: particle.initialY,
              opacity: 0
            }}
            animate={{
              x: particle.targetX,
              y: particle.targetY,
              opacity: [0, particle.opacity, particle.opacity * 0.7, particle.opacity]
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              repeatType: "reverse",
              delay: particle.delay
            }}
          />
        ))}
      </div>

      {/* Enhanced mouse follower */}
      <motion.div
        className="fixed w-[600px] h-[600px] pointer-events-none z-10"
        style={{
          background: `radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, rgba(236, 72, 153, 0.08) 30%, rgba(59, 130, 246, 0.04) 60%, transparent 80%)`,
        }}
        animate={{
          x: mousePosition.x - 300,
          y: mousePosition.y - 300,
        }}
        transition={{
          type: "spring",
          damping: 35,
          stiffness: 80,
          mass: 1
        }}
      />

      {/* Main Content */}
      <div className="relative z-20 min-h-screen flex items-center justify-center">
        <div className="relative text-center">
          {/* Navigation Buttons Around Title */}
          <div className="relative inline-block">
            {/* Dynamic Title with Advanced Effects */}
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.5, delay: 0.3 }}
            >
              {/* Background glow */}
              <motion.div
                className="absolute -inset-8 bg-gradient-to-r from-purple-600/15 via-pink-600/15 to-blue-600/15 blur-3xl rounded-full"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.4, 0.7, 0.4]
                }}
                transition={{ duration: 5, repeat: Infinity }}
              />

              <motion.h1
                className="relative text-8xl md:text-9xl lg:text-[14rem] font-black bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-none select-none"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear"
                }}
                style={{
                  backgroundSize: "400% 400%",
                  fontFamily: "'Inter', sans-serif",
                  letterSpacing: "-0.05em"
                }}
              >
                SMS<span className="text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text"> Bot</span>
              </motion.h1>

              {/* Floating decorative elements */}
              <motion.div
                className="absolute -top-12 -right-12"
                animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                transition={{ duration: 10, repeat: Infinity }}
              >
                <Sparkles className="w-16 h-16 text-yellow-400/70" />
              </motion.div>

              <motion.div
                className="absolute -bottom-12 -left-12"
                animate={{ rotate: -360, y: [0, -25, 0] }}
                transition={{ duration: 8, repeat: Infinity }}
              >
                <Zap className="w-14 h-14 text-cyan-400/70" />
              </motion.div>
            </motion.div>

            {/* Navigation Bubbles Around Title */}
            {navigationItems.map((item, index) => (
              <motion.div
                key={item.title}
                className="absolute"
                style={{
                  left: item.x,
                  top: item.y,
                }}
                initial={{ opacity: 0, scale: 0, rotate: -360 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  duration: 1.2,
                  delay: 1.5 + item.delay,
                  ease: "backOut"
                }}
                whileHover={{
                  scale: 1.15,
                  y: -8,
                  transition: { duration: 0.3 }
                }}
              >
                <Link to={item.path}>
                  <div className="relative group">
                    {/* Bubble container */}
                    <motion.div
                      className={`w-40 h-40 rounded-full bg-gradient-to-br ${item.gradient} backdrop-blur-xl border border-white/20 flex items-center justify-center relative overflow-hidden shadow-2xl`}
                      animate={{
                        y: [0, -8, 0],
                        rotate: [0, 2, -2, 0],
                      }}
                      transition={{
                        duration: 5 + index,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.5
                      }}
                      whileHover={{
                        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                        border: "1px solid rgba(255, 255, 255, 0.4)"
                      }}
                    >
                      {/* Inner glow */}
                      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/10 to-transparent" />

                      {/* Icon */}
                      <motion.div
                        className="relative z-10"
                        animate={{
                          scale: [1, 1.1, 1],
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          delay: index * 0.3
                        }}
                      >
                        <item.icon className="w-16 h-16 text-white drop-shadow-lg" />
                      </motion.div>

                      {/* Floating particles inside bubble */}
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-2 h-2 bg-white/40 rounded-full"
                          animate={{
                            x: [0, 20, -20, 0],
                            y: [0, -20, 20, 0],
                            opacity: [0.2, 0.8, 0.2]
                          }}
                          transition={{
                            duration: 4 + i,
                            repeat: Infinity,
                            delay: i * 0.7
                          }}
                          style={{
                            left: `${20 + i * 20}%`,
                            top: `${30 + i * 15}%`
                          }}
                        />
                      ))}

                      {/* Hover ripple effect */}
                      <motion.div
                        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 pointer-events-none bg-gradient-to-r from-white/20 to-white/5"
                        initial={false}
                        transition={{ duration: 0.4 }}
                      />
                    </motion.div>

                    {/* Title below bubble */}
                    <motion.div
                      className="absolute top-full left-1/2 transform -translate-x-1/2 mt-6 whitespace-nowrap"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 2.2 + item.delay }}
                    >
                      <h3 className="text-white/90 font-semibold text-lg text-center group-hover:text-white transition-colors drop-shadow-md">
                        {item.title}
                      </h3>
                    </motion.div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Bottom Decorative Elements */}
          <motion.div
            className="flex justify-center items-center space-x-6 mt-32"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, delay: 2.8 }}
          >
            {[...Array(7)].map((_, i) => (
              <motion.div
                key={i}
                className={`w-5 h-5 rounded-full bg-gradient-to-r ${
                  i % 3 === 0 ? 'from-purple-500/60 to-pink-500/60' :
                  i % 3 === 1 ? 'from-cyan-500/60 to-blue-500/60' :
                  'from-emerald-500/60 to-teal-500/60'
                }`}
                animate={{
                  y: [0, -20, 0],
                  opacity: [0.4, 1, 0.4],
                  scale: [0.8, 1.3, 0.8],
                }}
                transition={{
                  duration: 2.5 + (i * 0.2),
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeInOut"
                }}
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* Enhanced Bottom Wave Animation */}
      <div className="absolute bottom-0 left-0 right-0 h-48">
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-purple-900/30 to-transparent"
          animate={{
            opacity: [0.2, 0.6, 0.2]
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <svg
            className="absolute bottom-0 w-full h-48"
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M0,120 C300,180 600,40 900,120 C1050,160 1200,80 1200,120 L1200,200 L0,200 Z"
              fill="rgba(168, 85, 247, 0.08)"
              animate={{
                d: [
                  "M0,120 C300,180 600,40 900,120 C1050,160 1200,80 1200,120 L1200,200 L0,200 Z",
                  "M0,160 C300,80 600,200 900,160 C1050,120 1200,200 1200,160 L1200,200 L0,200 Z",
                  "M0,80 C300,140 600,80 900,160 C1050,200 1200,120 1200,160 L1200,200 L0,200 Z",
                  "M0,120 C300,180 600,40 900,120 C1050,160 1200,80 1200,120 L1200,200 L0,200 Z"
                ]
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </svg>
        </motion.div>
      </div>
    </div>
  )
}