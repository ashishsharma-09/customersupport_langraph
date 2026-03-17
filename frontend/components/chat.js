// ============================================================
// chat.js — The Chat Component
//
// This is the main component of our frontend.
// It shows a chat window where customers can talk to the
// BigCompany Inc. customer service agent.
// ============================================================

import { useState, useRef, useEffect } from 'react'
import styles from '../styles/chat.module.css'

export default function Chat() {
  // ---- STATE ----
  // messages: the list of all messages in the conversation
  //   Each message is an object: { role: 'user' or 'agent', content: 'the text' }
  const [messages, setMessages] = useState([])

  // input: what the user is currently typing in the text field
  const [input, setInput] = useState('')

  // isLoading: true while waiting for the agent's response
  const [isLoading, setIsLoading] = useState(false)

  // threadId: a unique ID for this conversation
  //   Generated once when the component loads.
  //   Same threadId = same conversation (the agent remembers previous messages).
  const [threadId] = useState(() => 'thread-' + Date.now())

  // messagesEndRef: a reference to the bottom of the messages area
  //   Used to auto-scroll to the latest message.
  const messagesEndRef = useRef(null)

  // ---- AUTO-SCROLL ----
  // Whenever the messages list changes, scroll to the bottom.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // ---- SEND MESSAGE ----
  // This function is called when the user clicks Send or presses Enter.
  async function sendMessage(e) {
    e.preventDefault()

    // Don't send empty messages or send while already loading
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')  // Clear the input field

    // Step 1: Add the user's message to the list immediately
    //   (so the user sees their message right away)
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])

    // Step 2: Send the message to the backend
    setIsLoading(true)

    try {
      const res = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          thread_id: threadId,
        }),
      })

      if (res.ok) {
        // Step 3: Add the agent's response to the list
        const data = await res.json()
        setMessages(prev => [...prev, { role: 'agent', content: data.response }])
      } else {
        // Something went wrong on the server
        setMessages(prev => [...prev, {
          role: 'agent',
          content: 'Sorry, something went wrong. Please try again.'
        }])
      }
    } catch (error) {
      // Could not connect to the backend
      setMessages(prev => [...prev, {
        role: 'agent',
        content: 'Could not connect to the server. Is the backend running on 127.0.0.1:8000 ?'
      }])
    }

    setIsLoading(false)
  }

  // ---- RENDER ----
  return (
    <div className={styles.container}>

      {/* Messages area (scrollable) */}
      <div className={styles.messages}>

        {/* Empty state: shown when there are no messages yet */}
        {messages.length === 0 && (
          <div className={styles.emptyState}>
            Welcome to BigCompany Inc. support!<br />
            Send a message to start chatting with our AI agent.
          </div>
        )}

        {/* Render each message */}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`${styles.message} ${msg.role === 'user' ? styles.user : styles.agent}`}
          >
            <div className={styles.sender}>
              {msg.role === 'user' ? 'You' : 'Agent'}
            </div>
            <div className={styles.content}>{msg.content}</div>
          </div>
        ))}

        {/* Loading indicator: shown while waiting for the agent */}
        {isLoading && (
          <div className={`${styles.message} ${styles.agent}`}>
            <div className={styles.sender}>Agent</div>
            <div className={styles.content}>Thinking...</div>
          </div>
        )}

        {/* Invisible element at the bottom — used for auto-scroll */}
        <div ref={messagesEndRef} />
      </div>

      {/* Input form at the bottom */}
      <form className={styles.inputForm} onSubmit={sendMessage}>
        <input
          className={styles.input}
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button
          className={styles.sendBtn}
          type="submit"
          disabled={isLoading || !input.trim()}
        >
          Send
        </button>
      </form>
    </div>
  )
}