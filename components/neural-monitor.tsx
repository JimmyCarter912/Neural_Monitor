"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Sidebar from "./sidebar"
import OverviewChart from "./overview-chart"
import CalendarGrid from "./calendar-grid"
import DonutChart from "./donut-chart"
import TopTargets from "./top-targets"
import DailyGoals from "./daily-goals"
import StoryCards from "./story-cards"
import { RotateCcw, BarChart3, MessageSquare, ArrowLeft } from "lucide-react"

export interface Task {
  id: number
  name: string
  target: number
  completedDays: number[]
}

interface MonthlyData {
  tasks: Task[]
  lastUpdated: string
}

const initialTasks: Task[] = [
  { id: 1, name: "Task 1", target: 0, completedDays: [] },
  { id: 2, name: "Task 2", target: 0, completedDays: [] },
  { id: 3, name: "Task 3", target: 0, completedDays: [] },
  { id: 4, name: "Task 4", target: 0, completedDays: [] },
  { id: 5, name: "Task 5", target: 0, completedDays: [] },
  { id: 6, name: "Task 6", target: 0, completedDays: [] },
  { id: 7, name: "Task 7", target: 0, completedDays: [] },
  { id: 8, name: "Task 8", target: 0, completedDays: [] },
  { id: 9, name: "Task 9", target: 0, completedDays: [] },
  { id: 10, name: "Task 10", target: 0, completedDays: [] },
]

export default function NeuralMonitor() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [currentYear, setCurrentYear] = useState(2024)
  const [currentMonth, setCurrentMonth] = useState(0)
  const [isScrolled, setIsScrolled] = useState(false)
  const [showStories, setShowStories] = useState(false)
  const [showHistoricalData, setShowHistoricalData] = useState(false)
  const [monthlyDataStore, setMonthlyDataStore] = useState<Record<string, MonthlyData>>({})
  const [isInitialized, setIsInitialized] = useState(false)

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  useEffect(() => {
    const savedData = localStorage.getItem("neuralMonitorData")
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData)
        setMonthlyDataStore(parsedData)

        // Load the current month's data
        const monthKey = `${currentYear}-${currentMonth}`
        if (parsedData[monthKey]) {
          setTasks(parsedData[monthKey].tasks)
        }
      } catch (error) {
        console.error("Error loading saved data:", error)
      }
    }
    setIsInitialized(true)
  }, [])

  useEffect(() => {
    if (!isInitialized) return

    const monthKey = `${currentYear}-${currentMonth}`
    const updatedStore = {
      ...monthlyDataStore,
      [monthKey]: {
        tasks: tasks,
        lastUpdated: new Date().toISOString(),
      },
    }
    setMonthlyDataStore(updatedStore)
    localStorage.setItem("neuralMonitorData", JSON.stringify(updatedStore))
  }, [tasks, currentYear, currentMonth, isInitialized])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > window.innerHeight * 0.5)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate()
  }, [currentYear, currentMonth])

  const filteredTasks = useMemo(() => {
    return tasks.map((task) => ({
      ...task,
      completedDays: task.completedDays.filter((day) => day <= daysInMonth),
    }))
  }, [tasks, daysInMonth])

  const toggleTaskDay = (taskId: number, day: number) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          const completed = task.completedDays.includes(day)
          return {
            ...task,
            completedDays: completed
              ? task.completedDays.filter((d) => d !== day)
              : [...task.completedDays, day].sort((a, b) => a - b),
          }
        }
        return task
      }),
    )
  }

  const updateTaskName = (taskId: number, newName: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            name: newName,
          }
        }
        return task
      }),
    )
  }

  const updateTaskTarget = (taskId: number, newTarget: number) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            target: newTarget,
          }
        }
        return task
      }),
    )
  }

  const resetAllTasks = () => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => ({
        ...task,
        completedDays: [],
      })),
    )
  }

  const addNewTask = () => {
    const newTaskId = Math.max(...tasks.map((t) => t.id)) + 1
    const newTask: Task = {
      id: newTaskId,
      name: `Task ${newTaskId}`,
      target: 0,
      completedDays: [],
    }
    setTasks((prevTasks) => [...prevTasks, newTask])
  }

  const totalCompleted = useMemo(() => {
    return filteredTasks.reduce((sum, task) => sum + task.completedDays.length, 0)
  }, [filteredTasks])

  const totalTarget = useMemo(() => {
    return filteredTasks.reduce((sum, task) => sum + task.target, 0)
  }, [filteredTasks])

  const completionPercentage = useMemo(() => {
    return totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0
  }, [totalCompleted, totalTarget])

  useEffect(() => {
    if (!isInitialized) return

    const monthKey = `${currentYear}-${currentMonth}`
    if (monthlyDataStore[monthKey]) {
      setTasks(monthlyDataStore[monthKey].tasks)
    } else {
      // Start fresh with all tasks having 0 completed days
      setTasks(
        initialTasks.map((task) => ({
          ...task,
          completedDays: [],
        })),
      )
    }
  }, [currentYear, currentMonth, isInitialized])

  const handleMonthSelect = (month: string, year: number) => {
    const monthIndex = months.indexOf(month)
    if (monthIndex !== -1) {
      setCurrentMonth(monthIndex)
      setCurrentYear(year)
    }
  }

  const handleHistoricalMonthSelect = (year: number, month: number) => {
    setCurrentYear(year)
    setCurrentMonth(month)
    setShowHistoricalData(false)
  }

  const loadMonthData = (year: number, month: number) => {
    const monthKey = `${year}-${month}`
    if (monthlyDataStore[monthKey]) {
      setTasks(monthlyDataStore[monthKey].tasks)
    }
  }

  const getAvailableMonths = () => {
    const availableMonths: Array<{ year: number; month: number; label: string }> = []
    Object.keys(monthlyDataStore).forEach((key) => {
      const [year, month] = key.split("-").map(Number)
      const monthData = monthlyDataStore[key]

      // Check if month has actual data (any completed days or non-zero targets)
      const hasActualData = monthData.tasks.some((task) => task.completedDays.length > 0 || task.target > 0)

      if (hasActualData) {
        availableMonths.push({
          year,
          month,
          label: `${months[month]} ${year}`,
        })
      }
    })
    return availableMonths.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return b.month - a.month
    })
  }

  return (
    <div className="neural-bg min-h-screen text-[var(--text-primary)] overflow-x-hidden relative">
      <section className="h-screen flex flex-col items-center justify-center relative">
        <motion.h1
          initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-8xl md:text-9xl font-bold text-[var(--text-primary)] tracking-tight"
        >
          Neural Monitor
        </motion.h1>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isScrolled ? 0 : 1 }}
          transition={{ duration: 0.4, delay: isScrolled ? 0 : 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            className="text-[var(--text-muted)]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </motion.div>
        </motion.div>
      </section>

      <section className="min-h-screen flex items-center justify-center py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[1600px]"
        >
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-6xl font-bold text-[var(--text-primary)] text-center mb-16 tracking-tight"
          >
            Your Daily Progress
          </motion.h2>
          <OverviewChart tasks={filteredTasks} daysInMonth={daysInMonth} />
        </motion.div>
      </section>

      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="max-w-[1800px] mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-2"
            >
              <Sidebar
                currentMonth={months[currentMonth]}
                currentYear={currentYear}
                onYearChange={setCurrentYear}
                onMonthChange={setCurrentMonth}
                months={months}
                totalProgress={totalCompleted}
                totalTarget={totalTarget}
                completionPercentage={completionPercentage}
              />
            </motion.div>

            {/* Calendar Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
              className="lg:col-span-7"
            >
              <CalendarGrid
                tasks={filteredTasks}
                toggleTaskDay={toggleTaskDay}
                daysInMonth={daysInMonth}
                currentYear={currentYear}
                currentMonth={currentMonth}
              />
            </motion.div>

            {/* Right Sidebar - Stats */}
            <div className="lg:col-span-3 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              >
                <DonutChart completed={totalCompleted} total={totalTarget} percentage={completionPercentage} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              >
                <TopTargets tasks={filteredTasks} />
              </motion.div>
            </div>
          </div>

          {/* Daily Goals Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          >
            <DailyGoals
              tasks={filteredTasks}
              toggleTaskDay={toggleTaskDay}
              updateTaskTarget={updateTaskTarget}
              updateTaskName={updateTaskName}
              daysInMonth={daysInMonth}
              currentYear={currentYear}
              currentMonth={currentMonth}
              addNewTask={addNewTask}
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Manage Your Data Section */}
      <section className="px-6 py-52">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-[1600px] mx-auto"
        >
          <AnimatePresence mode="wait">
            {showStories ? (
              <motion.div
                key="stories"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="space-y-12 py-0"
              >
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight flex-1">
                    Your Stories
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowStories(false)}
                    className="px-6 py-2 rounded-lg bg-[var(--glow-soft)] text-[var(--text-primary)] font-semibold hover:bg-[var(--glow-main)] hover:text-white transition-all"
                  >
                    Back to Manage
                  </motion.button>
                </div>
                <div className="mt-[176px]">
                  <StoryCards
                    currentMonth={months[currentMonth]}
                    currentYear={currentYear}
                    onMonthSelect={handleMonthSelect}
                  />
                </div>
              </motion.div>
            ) : showHistoricalData ? (
              <motion.div
                key="historical"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="space-y-8 py-0"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-[var(--text-primary)] glow-text">Previous Month</h2>
                  <motion.button
                    onClick={() => setShowHistoricalData(false)}
                    className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--glow-highlight)] transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back</span>
                  </motion.button>
                </div>

                <div className="glass-card p-8 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                      Select a month to view its data
                    </h3>
                    {getAvailableMonths().length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {getAvailableMonths().map(({ year, month, label }) => (
                          <motion.button
                            key={`${year}-${month}`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setCurrentYear(year)
                              setCurrentMonth(month)
                              loadMonthData(year, month)
                              setShowHistoricalData(false)
                            }}
                            className="glass-card p-4 text-center cursor-pointer hover:bg-[var(--bg-card)]/50 transition-all duration-300"
                          >
                            <div className="text-base font-semibold text-[var(--text-primary)]">{label}</div>
                          </motion.button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-[var(--text-muted)]">
                        No previous months with data yet. Start tracking to see your history!
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="manage"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="space-x-0"
              >
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <h2 className="text-4xl md:text-5xl font-bold text-center text-[var(--text-primary)] mb-16 tracking-tight">
                    Manage Your Data
                  </h2>

                  <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={resetAllTasks}
                        className="glass-card px-8 py-6 text-center cursor-pointer group transition-all duration-300"
                      >
                        <div className="mb-4 flex justify-center">
                          <div className="p-4 rounded-full bg-gradient-to-br from-purple-500/20 to-violet-600/20 group-hover:from-purple-500/30 group-hover:to-violet-600/30 transition-all duration-300">
                            <RotateCcw className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--glow-highlight)] transition-colors">
                          Reset Progress
                        </h3>
                        <p className="text-sm text-[var(--text-muted)]">Clear all completed tasks and start fresh</p>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowHistoricalData(true)}
                        className="glass-card px-8 py-6 text-center cursor-pointer group transition-all duration-300"
                      >
                        <div className="mb-4 flex justify-center">
                          <div className="p-4 rounded-full bg-gradient-to-br from-purple-500/20 to-violet-600/20 group-hover:from-purple-500/30 group-hover:to-violet-600/30 transition-all duration-300">
                            <BarChart3 className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--glow-highlight)] transition-colors">
                          Previous Month
                        </h3>
                        <p className="text-sm text-[var(--text-muted)]">View your historical progress and trends</p>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowStories(true)}
                        className="glass-card px-8 py-6 text-center cursor-pointer group transition-all duration-300"
                      >
                        <div className="mb-4 flex justify-center">
                          <div className="p-4 rounded-full bg-gradient-to-br from-purple-500/20 to-violet-600/20 group-hover:from-purple-500/30 group-hover:to-violet-600/30 transition-all duration-300">
                            <MessageSquare className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
                          </div>
                        </div>
                        <h3 className="text-xl font-semibold text-[var(--text-primary)] mb-2 group-hover:text-[var(--glow-highlight)] transition-colors">
                          Add Stories
                        </h3>
                        <p className="text-sm text-[var(--text-muted)]">
                          Share memories, goods and bads from your journey
                        </p>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  )
}
