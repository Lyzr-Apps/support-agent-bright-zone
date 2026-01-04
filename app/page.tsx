'use client'

import { useState, useEffect, useRef } from 'react'
import {
  MessageSquare,
  X,
  Send,
  ChevronDown,
  Search,
  Filter,
  Settings,
  ExternalLink,
  Download,
  Clock,
  CheckCircle,
  AlertTriangle,
  Home,
  Loader2,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

// Simple UUID v4 implementation
function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// Types
interface Message {
  id: string
  role: 'customer' | 'agent'
  content: string
  timestamp: Date
}

interface Conversation {
  id: string
  customerId: string
  messages: Message[]
  status: 'open' | 'resolved'
  createdAt: Date
  updatedAt: Date
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    response: string
    sources: string[]
    tone: string
    needs_human_support: boolean
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Agent ID from requirements
const AGENT_ID = '695aba48c2dad05ba69ac4ea'

// Mock data for admin dashboard
const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-001',
    customerId: 'Customer #123',
    messages: [
      {
        id: 'msg-001',
        role: 'customer',
        content: 'How do I reset my password?',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        id: 'msg-002',
        role: 'agent',
        content:
          'You can reset your password by clicking the "Forgot Password" link on the login page.',
        timestamp: new Date(Date.now() - 1.9 * 60 * 60 * 1000),
      },
      {
        id: 'msg-003',
        role: 'customer',
        content: 'That worked, thanks!',
        timestamp: new Date(Date.now() - 1.8 * 60 * 60 * 1000),
      },
    ],
    status: 'resolved',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1.8 * 60 * 60 * 1000),
  },
  {
    id: 'conv-002',
    customerId: 'Customer #456',
    messages: [
      {
        id: 'msg-004',
        role: 'customer',
        content: "What's your pricing model?",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
      {
        id: 'msg-005',
        role: 'agent',
        content:
          'We offer flexible pricing plans starting at $29/month. Check our pricing page for more details.',
        timestamp: new Date(Date.now() - 59 * 60 * 1000),
      },
    ],
    status: 'resolved',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 59 * 60 * 1000),
  },
  {
    id: 'conv-003',
    customerId: 'Customer #789',
    messages: [
      {
        id: 'msg-006',
        role: 'customer',
        content: 'I need help with my account settings',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
      },
      {
        id: 'msg-007',
        role: 'agent',
        content: "I'd be happy to help! Could you describe what you're trying to do?",
        timestamp: new Date(Date.now() - 12 * 60 * 1000),
      },
      {
        id: 'msg-008',
        role: 'customer',
        content: 'How do I enable two-factor authentication?',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
      },
    ],
    status: 'open',
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000),
  },
  {
    id: 'conv-004',
    customerId: 'Customer #234',
    messages: [
      {
        id: 'msg-009',
        role: 'customer',
        content: 'Can I export my data?',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: 'msg-010',
        role: 'agent',
        content:
          'Yes! You can export your data from your account settings under Data & Privacy.',
        timestamp: new Date(Date.now() - 28 * 60 * 1000),
      },
    ],
    status: 'resolved',
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    updatedAt: new Date(Date.now() - 28 * 60 * 1000),
  },
  {
    id: 'conv-005',
    customerId: 'Customer #567',
    messages: [
      {
        id: 'msg-011',
        role: 'customer',
        content: 'The app keeps crashing when I upload files',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
      },
    ],
    status: 'open',
    createdAt: new Date(Date.now() - 5 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000),
  },
]

// Utility function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

// Chat Widget Component
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      role: 'agent',
      content: 'Hello! How can we help you today?',
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [conversationId] = useState(() => uuidv4())
  const [showEscalation, setShowEscalation] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!inputValue.trim()) return

    // Add customer message immediately (optimistic update)
    const customerMessage: Message = {
      id: uuidv4(),
      role: 'customer',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, customerMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: AGENT_ID,
          user_id: `user-${conversationId}`,
          session_id: conversationId,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const agentResponse = data.response as AgentResponse

        const agentMessage: Message = {
          id: uuidv4(),
          role: 'agent',
          content: agentResponse.result?.response || 'I apologize, but I could not process your request.',
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, agentMessage])

        // Check if human support is needed
        if (agentResponse.result?.needs_human_support) {
          setShowEscalation(true)
        }
      } else {
        // Error fallback
        const errorMessage: Message = {
          id: uuidv4(),
          role: 'agent',
          content:
            'Sorry, I encountered an issue. Please try again or contact our support team.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'agent',
        content:
          'Sorry, I encountered a network error. Please try again in a moment.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickQuestion = (question: string) => {
    setInputValue(question)
    // Trigger send after setting input
    setTimeout(() => {
      const form = document.getElementById('chat-form') as HTMLFormElement
      if (form) form.dispatchEvent(new Event('submit', { bubbles: true }))
    }, 0)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Widget Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center justify-center"
          size="icon"
        >
          <MessageSquare className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col h-96 w-96 animate-in fade-in slide-in-from-bottom-4">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 rounded-full p-2">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Customer Support</h3>
                <p className="text-xs text-blue-100">We typically reply in minutes</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-blue-500"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-3">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'customer' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs rounded-lg px-4 py-2 text-sm ${
                    msg.role === 'customer'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.role === 'customer'
                        ? 'text-blue-100'
                        : 'text-gray-500'
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 border border-gray-200 rounded-lg rounded-bl-none px-4 py-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick questions - show only when no messages besides welcome */}
            {messages.length === 1 && !isLoading && (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-gray-500 font-medium">Quick questions:</p>
                {[
                  'How do I reset my password?',
                  "What's your pricing?",
                  'How do I contact support?',
                  'Can I export my data?',
                ].map((q) => (
                  <Button
                    key={q}
                    variant="outline"
                    size="sm"
                    className="w-full text-xs justify-start text-left h-auto py-2"
                    onClick={() => handleQuickQuestion(q)}
                  >
                    {q}
                  </Button>
                ))}
              </div>
            )}

            {/* Escalation prompt */}
            {showEscalation && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
                <p className="text-xs font-medium text-amber-900 mb-2">
                  Would you like to connect with a human agent?
                </p>
                <Button
                  size="sm"
                  className="w-full bg-amber-600 hover:bg-amber-700 text-xs"
                  onClick={() => setShowEscalation(false)}
                >
                  Contact Agent
                </Button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form
            id="chat-form"
            onSubmit={handleSendMessage}
            className="border-t border-gray-200 p-3 bg-white flex gap-2"
          >
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..."
              disabled={isLoading}
              className="text-sm h-10"
            />
            <Button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              size="icon"
              className="bg-blue-600 hover:bg-blue-700 h-10 w-10"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}

// Admin Dashboard Component
function AdminDashboard() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [filteredConversations, setFilteredConversations] = useState(MOCK_CONVERSATIONS)

  useEffect(() => {
    let filtered = MOCK_CONVERSATIONS

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (conv) =>
          conv.customerId.toLowerCase().includes(query) ||
          conv.messages.some((msg) =>
            msg.content.toLowerCase().includes(query)
          )
      )
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((conv) => conv.status === statusFilter)
    }

    setFilteredConversations(filtered)
  }, [searchQuery, statusFilter])

  const handleDownloadTranscript = (conversation: Conversation) => {
    const transcript = conversation.messages
      .map(
        (msg) =>
          `[${msg.timestamp.toLocaleTimeString()}] ${msg.role.toUpperCase()}: ${msg.content}`
      )
      .join('\n')

    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(transcript)
    )
    element.setAttribute(
      'download',
      `transcript-${conversation.id}.txt`
    )
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-blue-600 rounded-lg p-2">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-bold text-lg">Support Hub</h1>
          </div>

          <nav className="space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-blue-600 bg-blue-50 hover:bg-blue-100"
            >
              <MessageSquare className="h-4 w-4" />
              Conversations
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-gray-600"
              disabled
            >
              <BarChart className="h-4 w-4" />
              Analytics
            </Button>
          </nav>

          <div className="border-t border-gray-200 mt-6 pt-6">
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-gray-600"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Conversations</h2>
            <p className="text-sm text-gray-600">
              Manage and review customer support conversations
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 bg-gray-50 border-b border-gray-200 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search conversations
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by customer name or message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10"
              />
            </div>
          </div>

          <div className="w-40">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Conversations</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Conversations Grid */}
        <div className="p-6">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">
                No conversations found
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredConversations.map((conversation) => (
                <Card
                  key={conversation.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedConversation(conversation)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {conversation.customerId}
                        </CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {formatTimeAgo(conversation.updatedAt)}
                        </CardDescription>
                      </div>
                      <Badge
                        variant={
                          conversation.status === 'open'
                            ? 'default'
                            : 'secondary'
                        }
                        className={
                          conversation.status === 'open'
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                            : 'bg-green-100 text-green-800 hover:bg-green-100'
                        }
                      >
                        {conversation.status === 'open' ? (
                          <AlertTriangle className="h-3 w-3 mr-1" />
                        ) : (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        )}
                        {conversation.status.charAt(0).toUpperCase() +
                          conversation.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {conversation.messages[0]?.content ||
                        'No messages'}
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                      <MessageSquare className="h-3 w-3" />
                      {conversation.messages.length} messages
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Transcript Modal */}
      {selectedConversation && (
        <Dialog
          open={!!selectedConversation}
          onOpenChange={() => setSelectedConversation(null)}
        >
          <DialogContent className="max-w-2xl max-h-96 overflow-auto">
            <DialogHeader>
              <DialogTitle>{selectedConversation.customerId}</DialogTitle>
              <DialogDescription>
                Conversation on{' '}
                {selectedConversation.createdAt.toLocaleDateString()}
              </DialogDescription>
            </DialogHeader>

            {/* Messages */}
            <div className="space-y-4 my-4">
              {selectedConversation.messages.map((msg) => (
                <div key={msg.id}>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs font-medium ${
                        msg.role === 'customer'
                          ? 'text-blue-600'
                          : 'text-green-600'
                      }`}
                    >
                      {msg.role.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500">
                      {msg.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                    {msg.content}
                  </p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleDownloadTranscript(selectedConversation)
                }
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download Transcript
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                Open Full View
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

// Router Component - Simple path detection
function Router() {
  const [currentPath, setCurrentPath] = useState('/')

  useEffect(() => {
    // Check current path
    const path = window.location.pathname
    setCurrentPath(path)

    // Handle navigation
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Navigation handler
  const navigate = (path: string) => {
    setCurrentPath(path)
    window.history.pushState({}, '', path)
  }

  if (currentPath === '/admin') {
    return (
      <div>
        <AdminDashboard />
        {/* Floating nav to go back to chat */}
        <div className="fixed top-6 left-6 z-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Back to Chat
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <ChatWidget />

      {/* Admin access button */}
      <div className="absolute top-6 right-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/admin')}
          className="gap-2"
        >
          <Settings className="h-4 w-4" />
          Admin Dashboard
        </Button>
      </div>

      {/* Welcome message */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">
          Customer Support Widget
        </h1>
        <p className="text-gray-300 text-lg max-w-md">
          Click the support button in the bottom right corner to start a
          conversation with our AI support agent. Try asking questions like
          &quot;How do I reset my password?&quot; or &quot;What's your
          pricing?&quot;
        </p>
      </div>
    </div>
  )
}

// BarChart icon fallback (lucide-react)
function BarChart(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <line x1="12" y1="2" x2="12" y2="22"></line>
      <path d="M17 8h4"></path>
      <path d="M3 12h4"></path>
      <path d="M17 16h4"></path>
    </svg>
  )
}

export default Router
