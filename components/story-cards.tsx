"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ChevronLeft, Plus } from "lucide-react"

interface Story {
  id: string
  month: string
  year: number
  content: string
}

interface StoryCardsProps {
  currentMonth: string
  currentYear: number
  onMonthSelect?: (month: string, year: number) => void
}

export default function StoryCards({ currentMonth, currentYear, onMonthSelect }: StoryCardsProps) {
  const [stories, setStories] = useState<Story[]>([])
  const [editingStories, setEditingStories] = useState<{ [key: string]: string }>({})
  const [showMonthSelector, setShowMonthSelector] = useState(false)
  const selectedMonth = currentMonth
  const selectedYear = currentYear

  useEffect(() => {
    const savedStories = localStorage.getItem("neuralMonitorStories")
    if (savedStories) {
      try {
        const parsed = JSON.parse(savedStories)
        setStories(parsed)
      } catch (error) {
        console.error("Failed to load stories:", error)
      }
    }
  }, [])

  useEffect(() => {
    if (stories.length > 0) {
      localStorage.setItem("neuralMonitorStories", JSON.stringify(stories))
    }
  }, [stories])

  const storyKey = `${selectedYear}-${selectedMonth}`
  const currentMonthStories = stories.filter((s) => s.month === selectedMonth && s.year === selectedYear)

  const monthsWithStories = Array.from(
    new Set(stories.filter((s) => s.content.trim() !== "").map((s) => `${s.year}-${s.month}`)),
  ).sort((a, b) => {
    const [yearA, monthA] = a.split("-")
    const [yearB, monthB] = b.split("-")
    return Number.parseInt(yearB) - Number.parseInt(yearA) || monthB.localeCompare(monthA)
  })

  const handleSaveEdit = (storyId: string) => {
    const content = editingStories[storyId]
    const existingStory = stories.find((s) => s.id === storyId)

    if (content && content.trim() !== "") {
      if (existingStory) {
        setStories((prev) => prev.map((s) => (s.id === storyId ? { ...s, content } : s)))
      } else {
        const newStory: Story = {
          id: storyId,
          month: selectedMonth,
          year: selectedYear,
          content,
        }
        setStories((prev) => [...prev, newStory])
      }
    }

    setEditingStories((prev) => {
      const newEditing = { ...prev }
      delete newEditing[storyId]
      return newEditing
    })
  }

  const handleEditStory = (storyId: string, content: string) => {
    setEditingStories((prev) => ({ ...prev, [storyId]: content }))
  }

  const handleDeleteStory = (storyId: string) => {
    setStories((prev) => prev.filter((s) => s.id !== storyId))
    setEditingStories((prev) => {
      const newEditing = { ...prev }
      delete newEditing[storyId]
      return newEditing
    })
  }

  const handleSelectMonth = (monthYear: string) => {
    const [year, month] = monthYear.split("-")
    if (onMonthSelect) {
      onMonthSelect(month, Number.parseInt(year))
    }
    setShowMonthSelector(false)
  }

  const handleWelcomeCardClick = () => {
    const welcomeStoryId = `${storyKey}-welcome`
    setEditingStories((prev) => ({ ...prev, [welcomeStoryId]: "" }))
  }

  const handleAddNewStory = () => {
    const newStoryId = `${storyKey}-${Date.now()}`
    setEditingStories((prev) => ({ ...prev, [newStoryId]: "" }))
  }

  const hasExistingStory = currentMonthStories.length > 0
  const hasEditingStory = Object.keys(editingStories).some(
    (id) => !stories.find((s) => s.id === id) && id.startsWith(storyKey),
  )

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {showMonthSelector ? (
          <motion.div
            key="month-selector"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => setShowMonthSelector(false)}
                className="p-2 rounded-lg hover:bg-[var(--glow-soft)] transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-[var(--text-primary)]" />
              </button>
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">Select a Month</h3>
            </div>
            {monthsWithStories.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {monthsWithStories.map((monthYear) => {
                  const [year, month] = monthYear.split("-")
                  const isActive = month === selectedMonth && Number.parseInt(year) === selectedYear
                  return (
                    <motion.button
                      key={monthYear}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectMonth(monthYear)}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? "bg-[var(--glow-main)] text-white"
                          : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--glow-soft)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {month} {year}
                    </motion.button>
                  )
                })}
              </div>
            ) : (
              <p className="text-[var(--text-muted)] text-center py-8">
                No stories saved yet. Start writing to see them here!
              </p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="story-cards"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {!hasExistingStory && !hasEditingStory ? (
              <div className="flex justify-center">
                <motion.button
                  key="welcome-card"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -4 }}
                  onClick={handleWelcomeCardClick}
                  className="glass-card p-6 flex flex-col items-center justify-center gap-4 group hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all duration-300"
                  style={{ width: "224px", height: "288px" }}
                >
                  <h3 className="text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--glow-highlight)] transition-colors text-center leading-relaxed">
                    Sweet Memories huh?
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] text-center">Click to start writing your story</p>
                </motion.button>
              </div>
            ) : (
              <motion.div
                layout
                className="flex flex-wrap gap-6 justify-center mx-0 my-44"
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnimatePresence mode="sync">
                  {currentMonthStories.map((story, index) => (
                    <motion.div
                      key={story.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        opacity: { duration: 0.4 },
                        layout: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                        scale: { duration: 0.3 },
                      }}
                      whileHover={{ y: -4 }}
                      className="glass-card p-6 flex flex-col relative group hover:shadow-[0_0_35px_rgba(139,92,246,0.6)] transition-all duration-300"
                      style={{ width: "224px", minHeight: "288px" }}
                    >
                      <button
                        onClick={() => handleDeleteStory(story.id)}
                        className="absolute top-3 right-3 p-1.5 rounded-full bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/30 z-10"
                      >
                        <X className="w-4 h-4 text-red-400" />
                      </button>
                      <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">
                        {story.month} {story.year}
                      </h3>
                      {editingStories[story.id] !== undefined ? (
                        <div className="flex flex-col flex-1">
                          <textarea
                            value={editingStories[story.id]}
                            onChange={(e) => handleEditStory(story.id, e.target.value)}
                            placeholder="Write your story here..."
                            className="flex-1 bg-[var(--bg-card)] text-[var(--text-primary)] rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--glow-main)] transition-all mb-3 min-h-[180px]"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(story.id)}
                            className="text-sm text-purple-400 hover:text-purple-300 transition-colors font-semibold"
                          >
                            Save Story
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col flex-1">
                          <p className="flex-1 text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-wrap mb-3 overflow-y-auto">
                            {story.content || "No content yet..."}
                          </p>
                          <button
                            onClick={() => handleEditStory(story.id, story.content)}
                            className="text-sm text-purple-400 hover:text-purple-300 transition-colors font-semibold"
                          >
                            Edit Story
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}

                  {Object.entries(editingStories).map(([storyId, content], index) => {
                    if (!stories.find((s) => s.id === storyId)) {
                      return (
                        <motion.div
                          key={storyId}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{
                            opacity: { duration: 0.4 },
                            layout: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                            scale: { duration: 0.3 },
                          }}
                          whileHover={{ y: -4 }}
                          className="glass-card p-6 flex flex-col relative group hover:shadow-[0_0_35px_rgba(139,92,246,0.6)] transition-all duration-300"
                          style={{ width: "224px", minHeight: "288px" }}
                        >
                          <button
                            onClick={() => handleDeleteStory(storyId)}
                            className="absolute top-3 right-3 p-1.5 rounded-full bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/30 z-10"
                          >
                            <X className="w-4 h-4 text-red-400" />
                          </button>
                          <h3 className="text-base font-semibold text-[var(--text-primary)] mb-4">
                            {selectedMonth} {selectedYear}
                          </h3>
                          <textarea
                            value={content}
                            onChange={(e) => handleEditStory(storyId, e.target.value)}
                            placeholder="Write your story here..."
                            className="flex-1 bg-[var(--bg-card)] text-[var(--text-primary)] rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--glow-main)] transition-all mb-3 min-h-[180px]"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(storyId)}
                            className="text-sm text-purple-400 hover:text-purple-300 transition-colors font-semibold"
                          >
                            Save Story
                          </button>
                        </motion.div>
                      )
                    }
                    return null
                  })}

                  <motion.button
                    key="add-story-card"
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      opacity: { duration: 0.4 },
                      layout: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                      scale: { duration: 0.3 },
                    }}
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleAddNewStory}
                    className="glass-card p-6 flex flex-col items-center justify-center gap-4 group hover:shadow-[0_0_35px_rgba(139,92,246,0.6)] transition-all duration-300 border-2 border-dashed border-[var(--glow-soft)]"
                    style={{ width: "224px", height: "288px" }}
                  >
                    <div className="p-4 rounded-full bg-[var(--glow-soft)] group-hover:bg-[var(--glow-main)] transition-all duration-300">
                      <Plus className="w-8 h-8 text-black group-hover:text-white transition-colors duration-300" />
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--glow-highlight)] transition-colors text-center">
                      Add Story
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] text-center">Create a new memory</p>
                  </motion.button>
                </AnimatePresence>
              </motion.div>
            )}

            {monthsWithStories.length > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setShowMonthSelector(true)}
                className="w-full max-w-md mx-auto block glass-card p-4 mt-8 flex items-center justify-center gap-2 group hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all duration-300"
              >
                <span className="text-[var(--text-primary)] font-semibold group-hover:text-[var(--glow-highlight)] transition-colors">
                  View Stories from Other Months
                </span>
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
